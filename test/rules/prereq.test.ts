import type { PathsReport } from '@armatureproject/client';
import { describe, expect, it } from 'vitest';
import { lint } from '../../src/engine.js';
import { assessedBeforeTaught, bloomDescends, cycle, directPairs } from '../../src/rules/prereq.js';
import { content, doc, snapshot } from '../fixtures.js';

/** The path read's answer for the given paths, as the hub gives it, nodes carrying a Bloom's level where named. */
function walked(paths: Array<{ nodes: string[]; cycle?: true }>, levels: Record<string, string> = {}): PathsReport {
  const nodes: PathsReport['nodes'] = {};
  for (const p of paths) {
    for (const id of p.nodes) {
      nodes[id] = { id, type: id.split('/')[0]!, ...(levels[id] ? { bloomsLevel: levels[id] } : {}) };
    }
  }
  return { from: [...new Set(paths.map((p) => p.nodes[0]!))], path: '(<PrerequisiteRecord.objective >prerequisite){1,10}', paths, nodes };
}

const A = 'LearningObjective/a';
const B = 'LearningObjective/b';
const C = 'LearningObjective/c';
const AB = 'PrerequisiteRecord/a-b';
const BC = 'PrerequisiteRecord/b-c';
const CA = 'PrerequisiteRecord/c-a';
const labelled = [doc(A, { label: 'Analyze bias' }), doc(B, { label: 'Build models' }), doc(C, { label: 'Classify data' })];

describe('the prerequisite walk', () => {
  it('gives each direct pair once, from the paths of one hop', () => {
    const s = snapshot({ prerequisites: walked([{ nodes: [A, AB, B] }, { nodes: [A, AB, B, BC, C] }, { nodes: [B, BC, C] }]) });
    expect(directPairs(s)).toEqual([
      { objective: A, record: AB, prerequisite: B },
      { objective: B, record: BC, prerequisite: C },
    ]);
  });

  it('leaves every prerequisite rule not run, saying why, when the hub gave no walk', () => {
    const result = lint(snapshot({ prerequisitesUnavailable: 'the hub has no path read' }), { event: 'merge' });
    for (const id of ['prereq.cycle', 'prereq.assessed-before-taught', 'prereq.bloom-descends']) {
      expect(result.rules.find((r) => r.rule === id)).toMatchObject({ ran: false, skipped: 'the hub has no path read' });
    }
  });
});

describe('prereq.cycle', () => {
  it('reports a cycle once, on its objective with the lowest id, in the order the prerequisites run', () => {
    const s = snapshot({
      documents: labelled,
      prerequisites: walked([
        { nodes: [B, BC, C, CA, A, AB, B], cycle: true },
        { nodes: [C, CA, A, AB, B, BC, C], cycle: true },
        { nodes: [A, AB, B, BC, C, CA, A], cycle: true },
      ]),
    });
    const hits = cycle.evaluate(s);
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ subject: A });
    expect(hits[0]!.message).toBe('"Analyze bias" needs "Build models", which needs "Classify data", which needs "Analyze bias": a prerequisite cycle, so none of them can be taught first.');
  });

  it('reports the cycle a path from outside it reached, not the way in', () => {
    const D = 'LearningObjective/d';
    const hits = cycle.evaluate(snapshot({ prerequisites: walked([{ nodes: [D, 'PrerequisiteRecord/d-b', B, BC, C, 'PrerequisiteRecord/c-b', B], cycle: true }]) }));
    expect(hits).toHaveLength(1);
    expect(hits[0]!.subject).toBe(B);
    expect(hits[0]!.related).toEqual([BC, C, 'PrerequisiteRecord/c-b']);
  });

  it('is quiet where no path came back', () => {
    expect(cycle.evaluate(snapshot({ prerequisites: walked([{ nodes: [A, AB, B] }, { nodes: [A, AB, B, BC, C] }]) }))).toEqual([]);
  });
});

describe('prereq.bloom-descends', () => {
  it("flags a direct prerequisite above the Bloom's level of what needs it, on the record", () => {
    const hits = bloomDescends.evaluate(snapshot({ documents: labelled, prerequisites: walked([{ nodes: [A, AB, B] }], { [A]: 'Apply', [B]: 'Evaluate' }) }));
    expect(hits).toEqual([
      { subject: AB, related: [A, B], message: `"Analyze bias" (Apply) needs "Build models" (Evaluate), a higher Bloom's level than its own.` },
    ]);
  });

  it('is quiet for a prerequisite at or below the level, and where either level is unset', () => {
    expect(bloomDescends.evaluate(snapshot({ prerequisites: walked([{ nodes: [A, AB, B] }], { [A]: 'Apply', [B]: 'Apply' }) }))).toEqual([]);
    expect(bloomDescends.evaluate(snapshot({ prerequisites: walked([{ nodes: [A, AB, B] }], { [A]: 'Evaluate', [B]: 'Remember' }) }))).toEqual([]);
    expect(bloomDescends.evaluate(snapshot({ prerequisites: walked([{ nodes: [A, AB, B] }], { [B]: 'Create' }) }))).toEqual([]);
  });

  it('compares direct pairs only, not along the closure', () => {
    const s = snapshot({ prerequisites: walked([{ nodes: [A, AB, B] }, { nodes: [A, AB, B, BC, C] }, { nodes: [B, BC, C] }], { [A]: 'Apply', [B]: 'Apply', [C]: 'Create' }) });
    expect(bloomDescends.evaluate(s).map((h) => h.subject)).toEqual([BC]);
  });
});

describe('prereq.assessed-before-taught', () => {
  const COURSE = 'Course/intro';
  const M1 = 'Module/m1';
  const M2 = 'Module/m2';
  const M3 = 'Module/m3';
  const ITEM = 'AssessmentItem/a-check';

  /** A assessed in `assessedIn`, its prerequisite B taught where `teach` places it. */
  function course(assessedIn: string, teach: Record<string, boolean>, sequences: Record<string, number | undefined> = { [M1]: 1, [M2]: 2, [M3]: 3 }) {
    const modules = [M1, M2, M3].map((m) => doc(m, { label: m.split('/')[1], course: COURSE, ...(sequences[m] !== undefined ? { sequence: sequences[m] } : {}) }));
    return snapshot({
      documents: [
        ...labelled,
        ...modules,
        doc(ITEM, { assesses: [A] }),
        doc('Assessment/quiz', { module: assessedIn }),
        doc('ItemInstance/placed', { implements: ITEM, assessment: 'Assessment/quiz' }),
      ],
      content: Object.fromEntries([M1, M2, M3].map((m) => [m, content(m, teach[m] ? [{ id: `LearningActivity/teach-b-${m.split('/')[1]}`, targets: [B] }] : [])])),
      prerequisites: walked([{ nodes: [A, AB, B] }]),
    });
  }

  it('flags an objective assessed before any module of the course teaches its prerequisite, naming the later one', () => {
    const hits = assessedBeforeTaught.evaluate(course(M1, { [M3]: true }));
    expect(hits).toEqual([
      {
        subject: AB,
        context: M1,
        related: [A, B, M3],
        message: '"Analyze bias" is assessed in "m1", but its prerequisite "Build models" is first taught in "m3", later in the course.',
      },
    ]);
  });

  it('says so when no module teaches the prerequisite at all', () => {
    const [hit] = assessedBeforeTaught.evaluate(course(M2, {}));
    expect(hit!.message).toBe('"Analyze bias" is assessed in "m2", but its prerequisite "Build models" is taught in no module of the course at or before it.');
  });

  it('is quiet when the prerequisite is taught in the same module or an earlier one, a lesson included', () => {
    expect(assessedBeforeTaught.evaluate(course(M2, { [M2]: true }))).toEqual([]);
    expect(assessedBeforeTaught.evaluate(course(M3, { [M1]: true }))).toEqual([]);
  });

  it('does not compare a module with no sequence, on either side', () => {
    expect(assessedBeforeTaught.evaluate(course(M2, {}, { [M1]: 1, [M3]: 3 }))).toEqual([]);
    expect(assessedBeforeTaught.evaluate(course(M2, { [M1]: true }, { [M2]: 2, [M3]: 3 }))).toHaveLength(1);
  });

  it('does not count teaching in another course', () => {
    const s = course(M2, { [M1]: true });
    const m1 = s.documents.find((d) => d['@id'] === M1)!;
    m1.course = 'Course/other';
    expect(assessedBeforeTaught.evaluate(s)).toHaveLength(1);
  });
});
