/**
 * Prerequisite rules, over the hub's path read (Armature's ADR-0074): one walk
 * from every objective, `(<PrerequisiteRecord.objective >prerequisite){1,10}`,
 * read with the snapshot (`load.ts`). Its paths of one hop are the direct
 * pairs (objective, record, prerequisite); a path the hub marks `cycle` ends
 * where it came back to a node already on it. Lint walks nothing itself
 * (decision 2 of 2026-11-22: Lint is a client the path read is tested against).
 *
 * Against a hub without the read, or one that refuses the walk as too large,
 * the snapshot has no `prerequisites` and these rules are not run, saying why
 * (decided 2026-11-30, docs/plan.md §2).
 *
 * The three report on the `PrerequisiteRecord` where a pair is the trouble,
 * since that record is the decision a person would revisit, and keep or
 * dismiss; a cycle, which no single record is, on its objective with the
 * lowest id (decided 2026-11-30).
 */
import { VALID_BloomsLevel } from '@armatureproject/types';
import { idsIn, indexOf, labelOf } from '../graph.js';
import type { Hit, Rule, Snapshot } from '../types.js';
import { placementsOf } from './alignment.js';

/** The walk `load.ts` asks the hub for, from every objective. */
export const PREREQUISITE_PATH = '(<PrerequisiteRecord.objective >prerequisite){1,10}';

interface Pair {
  objective: string;
  record: string;
  prerequisite: string;
}

/** The direct pairs, each record once, from the paths of one hop. */
export function directPairs(snapshot: Snapshot): Pair[] {
  const seen = new Map<string, Pair>();
  for (const p of snapshot.prerequisites?.paths ?? []) {
    const [objective, record, prerequisite] = p.nodes;
    if (!objective || !record || !prerequisite || seen.has(record)) continue;
    seen.set(record, { objective, record, prerequisite });
  }
  return [...seen.values()].sort((a, b) => (a.record < b.record ? -1 : a.record > b.record ? 1 : 0));
}

const isObjective = (id: string) => id.startsWith('LearningObjective/');

export const cycle: Rule = {
  id: 'prereq.cycle',
  scope: 'graph',
  summary: 'Objectives whose prerequisites lead back to themselves, so none of them can come first.',
  defaults: { commit: 'warn', push: 'warn', merge: 'warn' },
  needs: 'prerequisites',
  evaluate(snapshot) {
    const found = new Map<string, Hit>();
    for (const p of snapshot.prerequisites?.paths ?? []) {
      if (!p.cycle) continue;
      const last = p.nodes[p.nodes.length - 1]!;
      // The cycle is the stretch from the node's first visit to its return, the return left out.
      const loop = p.nodes.slice(p.nodes.indexOf(last), -1);
      const objectives = loop.filter(isObjective);
      if (!objectives.length) continue;
      const key = [...objectives].sort().join('\u0000');
      if (found.has(key)) continue;
      const first = [...objectives].sort()[0]!;
      const at = objectives.indexOf(first);
      const ordered = [...objectives.slice(at), ...objectives.slice(0, at)];
      const chain = [...ordered, first].map((id) => labelOf(snapshot, id));
      found.set(key, {
        subject: first,
        related: loop.filter((id) => id !== first),
        message:
          ordered.length === 1
            ? `${chain[0]} is its own prerequisite.`
            : `${chain[0]} needs ${chain.slice(1).join(', which needs ')}: a prerequisite cycle, so none of them can be taught first.`,
      });
    }
    return [...found.values()];
  },
};

const rank = (level: unknown): number => (typeof level === 'string' ? (VALID_BloomsLevel as readonly string[]).indexOf(level) : -1);

export const bloomDescends: Rule = {
  id: 'prereq.bloom-descends',
  scope: 'graph',
  summary: "A prerequisite at a higher Bloom's level than the objective that needs it.",
  defaults: { commit: 'off', push: 'inform', merge: 'inform' },
  needs: 'prerequisites',
  evaluate(snapshot) {
    const nodes = snapshot.prerequisites?.nodes ?? {};
    const hits: Hit[] = [];
    for (const { objective, record, prerequisite } of directPairs(snapshot)) {
      const own = nodes[objective]?.bloomsLevel;
      const needed = nodes[prerequisite]?.bloomsLevel;
      // A level left unset on either side is not compared.
      if (rank(own) < 0 || rank(needed) < 0 || rank(needed) <= rank(own)) continue;
      hits.push({
        subject: record,
        related: [objective, prerequisite],
        message: `${labelOf(snapshot, objective)} (${String(own)}) needs ${labelOf(snapshot, prerequisite)} (${String(needed)}), a higher Bloom's level than its own.`,
      });
    }
    return hits;
  },
};

export const assessedBeforeTaught: Rule = {
  id: 'prereq.assessed-before-taught',
  scope: 'graph',
  summary: 'An objective assessed in a module before any module of its course teaches its prerequisite.',
  defaults: { commit: 'off', push: 'inform', merge: 'inform' },
  needs: 'prerequisites',
  evaluate(snapshot) {
    const { byId, byType } = indexOf(snapshot);
    const sequence = (moduleId: string): number | undefined => {
      const s = byId.get(moduleId)?.sequence;
      return typeof s === 'number' ? s : undefined;
    };
    const courseOf = (moduleId: string) => byId.get(moduleId)?.course;

    // The modules each objective is assessed in: an item assessing it placed in one of the module's assessments.
    const assessedIn = new Map<string, Set<string>>();
    for (const placement of byType.get('ItemInstance') ?? []) {
      const item = byId.get(String(placement.implements));
      const module = byId.get(String(placement.assessment))?.module;
      if (!item || typeof module !== 'string') continue;
      for (const objective of idsIn(item.assesses)) {
        if (!assessedIn.has(objective)) assessedIn.set(objective, new Set());
        assessedIn.get(objective)!.add(module);
      }
    }
    // The modules each objective is taught in: an activity targeting it, placed directly or through a lesson.
    const taughtIn = new Map<string, Set<string>>();
    for (const [moduleId, content] of Object.entries(snapshot.content)) {
      for (const placed of placementsOf(content)) {
        for (const objective of placed.activity.targets) {
          if (!taughtIn.has(objective)) taughtIn.set(objective, new Set());
          taughtIn.get(objective)!.add(moduleId);
        }
      }
    }

    const hits: Hit[] = [];
    for (const { objective, record, prerequisite } of directPairs(snapshot)) {
      for (const module of [...(assessedIn.get(objective) ?? [])].sort()) {
        const at = sequence(module);
        if (at === undefined) continue; // A module with no place in its course's order is not compared.
        const course = courseOf(module);
        const teaching = [...(taughtIn.get(prerequisite) ?? [])].filter((m) => courseOf(m) === course && sequence(m) !== undefined);
        if (teaching.some((m) => sequence(m)! <= at)) continue;
        const later = teaching.sort((a, b) => sequence(a)! - sequence(b)!)[0];
        hits.push({
          subject: record,
          context: module,
          related: [objective, prerequisite, ...(later ? [later] : [])],
          message:
            `${labelOf(snapshot, objective)} is assessed in ${labelOf(snapshot, module)}, but its prerequisite ${labelOf(snapshot, prerequisite)} is ` +
            (later ? `first taught in ${labelOf(snapshot, later)}, later in the course.` : `taught in no module of the course at or before it.`),
        });
      }
    }
    return hits;
  },
};
