import { describe, expect, it } from 'vitest';
import { lint } from '../../src/engine.js';
import { unreferenced } from '../../src/rules/orphan.js';
import { doc, snapshot } from '../fixtures.js';

const OBJ = 'LearningObjective/explain-bias';

describe('orphan.unreferenced', () => {
  it('flags an artifact nothing references', () => {
    expect(unreferenced.evaluate(snapshot({ documents: [doc(OBJ, { label: 'Explain bias' })] }))).toEqual([
      { subject: OBJ, message: 'Nothing in the design references "Explain bias" (LearningObjective).' },
    ]);
  });

  it('counts any reference field, a Set included', () => {
    expect(unreferenced.evaluate(snapshot({ documents: [doc(OBJ), doc('AssessmentItem/i1', { assesses: [OBJ] })] })).map((h) => h.subject)).toEqual(['AssessmentItem/i1']);
  });

  it('does not count commentary: a note, a finding, an attestation or a metric about it', () => {
    for (const about of [
      doc('DesignNote/n1', { subject: [OBJ] }),
      doc('DesignFinding/f1', { subject: [OBJ] }),
      doc('Attestation/a1', { subject: OBJ }),
      doc('LearningMetric/m1', { subject: OBJ }),
    ]) {
      expect(unreferenced.evaluate(snapshot({ documents: [doc(OBJ), about] })).map((h) => h.subject)).toEqual([OBJ]);
    }
  });

  it("counts a metric's dataset as used: derivedFrom is provenance, not commentary", () => {
    const documents = [doc('LearningDataset/pilot'), doc('LearningMetric/m1', { subject: OBJ, derivedFrom: 'LearningDataset/pilot' }), doc(OBJ)];
    expect(unreferenced.evaluate(snapshot({ documents })).map((h) => h.subject)).toEqual([OBJ]);
  });

  it('keeps its hit when the hit is kept, and a dismissal lowers it only where dismissals are honored', () => {
    const person = doc('User/designer', { externalId: 'designer@example.edu' });
    const kept = (status: 'Open' | 'Dismissed') =>
      doc('DesignFinding/f1', {
        subject: [OBJ],
        status,
        finding: 'Nothing in the design references it.',
        createdBy: 'User/designer',
        externalRefs: [{ system: 'Other', identifier: 'armature/lint:orphan.unreferenced' }],
        ...(status === 'Dismissed' ? { resolutionRationale: 'Kept for next term.' } : {}),
      });
    const at = (status: 'Open' | 'Dismissed', honorDismissed = true) =>
      lint(snapshot({ documents: [person, doc(OBJ), kept(status)] }), {
        event: 'merge',
        policy: { rules: { 'orphan.unreferenced': 'require' } },
        rules: [unreferenced],
        honorDismissed,
      }).counts;
    expect(at('Open')).toMatchObject({ require: 1 });
    expect(at('Dismissed')).toMatchObject({ require: 0, inform: 1 });
    expect(at('Dismissed', false)).toMatchObject({ require: 1 });
  });

  it('leaves out what nothing references by design: a course, notes, findings, metrics, and relationship documents', () => {
    const documents = [
      doc('Course/c1'),
      doc('DesignNote/n1', { subject: ['Course/c1'] }),
      doc('DesignFinding/f1', { subject: ['Course/c1'] }),
      doc('LearningMetric/m1', { subject: 'Course/c1' }),
      doc('ModuleObjective/mo1'),
      doc('Attestation/a1', { subject: 'Course/c1' }),
    ];
    expect(unreferenced.evaluate(snapshot({ documents }))).toEqual([]);
  });

  it('does not count a reference to itself', () => {
    expect(unreferenced.evaluate(snapshot({ documents: [doc('LearningObjective/o1', { generatedBy: 'LearningObjective/o1' })] }))).toHaveLength(1);
  });
});
