/**
 * Alignment rules. The first two read the hub's alignment read, which ranks
 * Bloom's levels itself; the formative side is computed here, per module, from
 * the coverage read (which objectives the module declares), the module-content
 * read (formative uses in its activities) and the export (what each formative
 * item assesses), since no read gives it.
 *
 * The constructive alignment triangle (an activity, a placed item and a
 * formative use around each declared objective) is three rules, one per side,
 * each with its own action in a policy: `alignment.untargeted-objective`,
 * `coverage.uncovered` and `alignment.formative-missing`. Until 2026-12-01 one
 * rule, `alignment.triangle-incomplete`, named every missing side, and so
 * repeated the other two per module (docs/plan.md §2, decision 17).
 */
import { idsIn, indexOf, labelOf } from '../graph.js';
import type { Hit, Rule } from '../types.js';

/** The alignment read types its lists loosely; each entry is a summary with an id and a label. */
interface Summary {
  id: string;
  label?: string;
  bloomsLevel?: string;
}

const quoted = (s: Summary) => (s.label ? `"${s.label}"` : s.id);

export const bloomGap: Rule = {
  id: 'alignment.bloom-gap',
  scope: 'graph',
  summary: "An item whose Bloom's level is below the level of an objective it assesses.",
  defaults: { commit: 'inform', push: 'warn', merge: 'warn' },
  evaluate(snapshot) {
    return snapshot.alignment.itemsBelowObjective.map(({ item, objective, levelsBelow }) => {
      const i = item as Summary;
      const o = objective as Summary;
      return {
        subject: i.id,
        related: [o.id],
        message: `${quoted(i)} is at ${i.bloomsLevel}, ${levelsBelow === 1 ? 'one level' : `${levelsBelow} levels`} below ${quoted(o)} (${o.bloomsLevel}).`,
      } satisfies Hit;
    });
  },
};

export const untargetedObjective: Rule = {
  id: 'alignment.untargeted-objective',
  scope: 'graph',
  summary: 'An objective no learning activity targets.',
  defaults: { commit: 'inform', push: 'warn', merge: 'warn' },
  evaluate(snapshot) {
    return (snapshot.alignment.objectivesWithoutActivity as Summary[]).map((o) => ({
      subject: o.id,
      message: `No activity targets ${quoted(o)}.`,
    }));
  },
};

export const formativeMissing: Rule = {
  id: 'alignment.formative-missing',
  scope: 'graph',
  summary: 'A declared objective no activity in its module practices with an item: no formative use (ADR-0061).',
  defaults: { commit: 'off', push: 'inform', merge: 'inform' },
  evaluate(snapshot) {
    const { byId } = indexOf(snapshot);
    const hits: Hit[] = [];
    for (const module of snapshot.coverage.modules) {
      const content = snapshot.content[module.module.id];
      const usedFormatively = new Set<string>();
      for (const placed of content ? placementsOf(content) : []) {
        for (const use of placed.items) {
          for (const objective of idsIn(byId.get(use.item.id)?.assesses)) usedFormatively.add(objective);
        }
      }
      for (const declaration of module.objectives) {
        const objective = declaration.objective.id;
        if (usedFormatively.has(objective)) continue;
        hits.push({
          subject: objective,
          context: module.module.id,
          related: [declaration.id],
          message: `${labelOf(snapshot, objective)} in ${quoted(module.module)} has no formative use: no activity there uses an item that assesses it.`,
        });
      }
    }
    return hits;
  },
};

type Content = NonNullable<import('../types.js').Snapshot['content'][string]>;
type Placed = Extract<Content['content'][number], { kind: 'activity' }>;

/**
 * Every placement of an activity in the module, in teaching order: a
 * standalone activity at its place, a lesson's members at the lesson's.
 */
export function* placementsOf(content: Content): Generator<Omit<Placed, 'kind'>> {
  for (const entry of content.content) {
    if (entry.kind === 'activity') yield entry;
    else yield* entry.members;
  }
}
