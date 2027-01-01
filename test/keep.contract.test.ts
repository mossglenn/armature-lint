/**
 * `keep` against a real hub serving Armature's main seed, when
 * `ARMATURE_HUB_URL` names one; skipped otherwise. L3 through the real write
 * pipeline (docs/plan.md §7 rehearsed it by hand): a dismissal written as the
 * seed's designer, filled by the hub (`createdBy`, the commit), then honored by
 * a run that requires the rule, its one hit lowered and the others standing.
 *
 * It writes, on the branch `lint-keep-contract` made from `main`: one Dismissed
 * finding, the first time. A finding's commit makes the branch undeletable by
 * design, so the branch and the finding are reused: a later run's `keep` is
 * refused for the standing dismissal, naming it, which is the other half of
 * what `keep` promises. A local database grows by the branch once; CI's is
 * fresh each time and takes the first path.
 */
import { describe, expect, it } from 'vitest';
import { createClient } from '@armatureproject/client';
import { HUB_REVISION, main, type Io } from '../src/cli.js';
import { lint } from '../src/engine.js';
import { loadSnapshot } from '../src/load.js';
import { parsePolicy } from '../src/policy.js';

const hubUrl = process.env.ARMATURE_HUB_URL;
const DESIGNER = 'demo-designer@example.edu';
const BRANCH = 'lint-keep-contract';
const RULE = 'coverage.uncovered';
const SUBJECT = 'LearningObjective/describe-model-training';

describe.skipIf(!hubUrl)('keep against a hub', () => {
  const designer = createClient({ baseUrl: hubUrl ?? '', version: HUB_REVISION, user: DESIGNER });

  it('writes a dismissal as the caller, which a run then honors for that hit alone', { timeout: 60_000 }, async () => {
    if (!(await designer.branches.list()).data.some((b) => b.name === BRANCH)) await designer.branches.create(BRANCH);
    const me = (await designer.users.me()).data['@id'];

    const out: string[] = [];
    const err: string[] = [];
    const io: Io = { stdout: (t) => out.push(t), stderr: (t) => err.push(t), env: { ARMATURE_HUB_URL: hubUrl, ARMATURE_USER: DESIGNER } };
    const code = await main(['keep', '--rule', RULE, '--subject', SUBJECT, '--branch', BRANCH, '--dismiss', 'Taught in the workshop, assessed outside the course'], io);
    if (code === 0) {
      expect(out[0]).toMatch(new RegExp(`^Dismissed ${RULE} on ${SUBJECT} in Module/how-ai-works as DesignFinding/\\S+ \\(Dismissed\\), linted at ${BRANCH} at \\S+; commit \\S+\\.$`));
    } else {
      // A run before this one wrote it: the standing dismissal is named, and nothing more is written.
      expect(code).toBe(1);
      expect(err[0]).toMatch(new RegExp(`^Not kept: DesignFinding/\\S+ \\(Dismissed\\) already stands for this hit at ${BRANCH} at \\S+\\.$`));
    }

    const { policy } = parsePolicy({ rules: { [RULE]: 'require' } });
    const result = lint(await loadSnapshot(designer, { branch: BRANCH }), { event: 'merge', policy });
    const hits = result.hits.filter((h) => h.rule === RULE);
    const dismissed = hits.find((h) => h.subject === SUBJECT)!;
    expect(dismissed).toMatchObject({ action: 'inform', dismissed: { policyAction: 'require', honored: true } });
    // The seed's two other Uncovered objectives still fail the merge.
    expect(hits.filter((h) => h.action === 'require').map((h) => h.subject).sort()).toEqual([
      'LearningObjective/evaluate-appropriate-use',
      'LearningObjective/identify-ai-limitations',
    ]);
    expect(result.conclusion).toBe('fail');
    expect(result.dismissed).toEqual({ honored: 1, notHonored: 0 });

    // Under a locked requirement the same dismissal is shown and not honored.
    const locked = lint(await loadSnapshot(designer, { branch: BRANCH }), { event: 'merge', policy, honorDismissed: false });
    expect(locked.hits.find((h) => h.rule === RULE && h.subject === SUBJECT)).toMatchObject({ action: 'require', dismissed: { honored: false } });

    // What the hub wrote: the author it resolved, the commit linted, the module, the rule as an ExternalRef.
    const finding = (await designer.documents.get('DesignFinding', dismissed.dismissed!.finding.replace(/^DesignFinding\//, ''), { branch: BRANCH })).data;
    expect(finding).toMatchObject({
      status: 'Dismissed',
      createdBy: me,
      subject: [SUBJECT],
      regarding: 'Module/how-ai-works',
      externalRefs: [expect.objectContaining({ system: 'Other', identifier: `armature/lint:${RULE}` })],
    });
    expect(typeof finding.asOf).toBe('string');
  });
});
