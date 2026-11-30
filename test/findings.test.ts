import { describe, expect, it } from 'vitest';
import { lint } from '../src/engine.js';
import { findingRef, findingsAbout } from '../src/findings.js';
import { formatResult } from '../src/format.js';
import { parsePolicy } from '../src/policy.js';
import { uncovered } from '../src/rules/coverage.js';
import type { Doc } from '../src/types.js';
import { coverageOf, declaration, doc, moduleCoverage, snapshot } from './fixtures.js';

const person = doc('User/designer', { externalId: 'designer@example.edu', displayName: 'Designer' });
const agent = doc('User/drafter', { externalId: 'agent:drafter', displayName: 'Drafter' });

/** A finding about coverage.uncovered of objective `o` in module `m`, by the designer, dismissed unless said otherwise. */
const finding = (fields: Record<string, unknown> = {}): Doc =>
  doc('DesignFinding/f1', {
    label: 'Lint: coverage.uncovered',
    finding: 'o is Uncovered in m',
    subject: ['LearningObjective/o'],
    regarding: 'Module/m',
    status: 'Dismissed',
    resolutionRationale: 'Assessed by the capstone project, outside the item bank.',
    createdBy: person['@id'],
    externalRefs: [findingRef('coverage.uncovered')],
    ...fields,
  });

const graph = (...documents: Doc[]) =>
  snapshot({
    documents: [person, agent, ...documents],
    coverage: coverageOf(
      moduleCoverage('Module/m', [declaration('LearningObjective/o', 'Uncovered')]),
      moduleCoverage('Module/n', [declaration('LearningObjective/o', 'Uncovered')])
    ),
  });

const requireAtMerge = parsePolicy({ rules: { 'coverage.uncovered': { merge: 'require' } } }).policy;
const run = (s: ReturnType<typeof graph>, honorDismissed?: boolean) =>
  lint(s, { event: 'merge', policy: requireAtMerge, rules: [uncovered], ...(honorDismissed === undefined ? {} : { honorDismissed }) });

describe('a dismissed finding', () => {
  it('lowers the hit it answers to inform, and only that one: the other module still requires', () => {
    const result = run(graph(finding()));
    expect(result).toMatchObject({ conclusion: 'fail', counts: { require: 1, warn: 0, inform: 1 }, dismissed: { honored: 1, notHonored: 0 } });
    expect(result.hits.find((h) => h.context === 'Module/m')).toMatchObject({
      action: 'inform',
      dismissed: { finding: 'DesignFinding/f1', policyAction: 'require', honored: true },
    });
    expect(result.hits.find((h) => h.context === 'Module/n')).toMatchObject({ action: 'require' });
    expect(result.hits.find((h) => h.context === 'Module/n')?.dismissed).toBeUndefined();
    expect(result.summary).toBe('1 required, 1 for information, 1 of them dismissed');
  });

  it('is shown but not honored when the caller says so, as under a locked requirement', () => {
    const result = run(graph(finding()), false);
    expect(result).toMatchObject({ conclusion: 'fail', counts: { require: 2, inform: 0 }, dismissed: { honored: 0, notHonored: 1 } });
    expect(result.hits.find((h) => h.context === 'Module/m')?.dismissed).toEqual({ finding: 'DesignFinding/f1', policyAction: 'require', honored: false });
    expect(result.summary).toBe('2 required, 1 dismissal not honored under a locked requirement');
  });

  it("does not count when an agent wrote it, or when no one did", () => {
    expect(run(graph(finding({ createdBy: agent['@id'] }))).dismissed).toEqual({ honored: 0, notHonored: 0 });
    expect(run(graph(finding({ createdBy: undefined }))).dismissed).toEqual({ honored: 0, notHonored: 0 });
    // A createdBy naming no user the snapshot holds is not taken as a person.
    expect(run(graph(finding({ createdBy: 'User/gone' }))).dismissed).toEqual({ honored: 0, notHonored: 0 });
  });

  it('does not count while Open or Addressed', () => {
    expect(run(graph(finding({ status: 'Open', resolutionRationale: undefined }))).counts.require).toBe(2);
    expect(run(graph(finding({ status: 'Addressed' }))).counts.require).toBe(2);
  });

  it('must name the rule, the subject, the part and the module', () => {
    const quiet = (f: Doc) => run(graph(f)).dismissed.honored;
    expect(quiet(finding({ externalRefs: [findingRef('coverage.over-assessed')] }))).toBe(0);
    expect(quiet(finding({ externalRefs: [{ '@type': 'ExternalRef', system: 'QTI', identifier: 'armature/lint:coverage.uncovered' }] }))).toBe(0);
    expect(quiet(finding({ externalRefs: undefined }))).toBe(0);
    expect(quiet(finding({ subject: ['LearningObjective/other'] }))).toBe(0);
    expect(quiet(finding({ fragmentId: 'stem' }))).toBe(0);
    // Without a module, it answers no hit that has one.
    expect(quiet(finding({ regarding: undefined }))).toBe(0);
    // A finding with several subjects answers a hit about any of them.
    expect(quiet(finding({ subject: ['LearningObjective/other', 'LearningObjective/o'] }))).toBe(1);
    // Other references beside Lint's do not matter.
    expect(quiet(finding({ externalRefs: [{ '@type': 'ExternalRef', system: 'CASE', identifier: 'x' }, findingRef('coverage.uncovered')] }))).toBe(1);
  });

  it('is the first by id when several stand, whatever their order', () => {
    const a = finding({ '@id': 'DesignFinding/b' });
    const b = finding({ '@id': 'DesignFinding/a' });
    expect(run(graph(a, b)).hits.find((h) => h.dismissed)?.dismissed?.finding).toBe('DesignFinding/a');
    expect(run(graph(b, a)).hits.find((h) => h.dismissed)?.dismissed?.finding).toBe('DesignFinding/a');
  });

  it('is said on the hit when printed, honored or not', () => {
    expect(formatResult(run(graph(finding())))).toContain('Dismissed by DesignFinding/f1 (require otherwise).');
    expect(formatResult(run(graph(finding()), false))).toContain('Dismissed by DesignFinding/f1, not honored: the requirement is locked.');
  });
});

describe('findings about a hit', () => {
  it('are found whatever their status or author, for keep to look at', () => {
    const s = graph(finding({ status: 'Open', resolutionRationale: undefined, createdBy: agent['@id'] }));
    expect(findingsAbout(s, 'coverage.uncovered', { subject: 'LearningObjective/o', context: 'Module/m' }).map((f) => f['@id'])).toEqual(['DesignFinding/f1']);
    expect(findingsAbout(s, 'coverage.uncovered', { subject: 'LearningObjective/o', context: 'Module/n' })).toEqual([]);
  });
});
