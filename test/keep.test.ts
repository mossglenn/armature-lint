/**
 * `armature-lint keep` against a hub that remembers (`hub.ts`): the hit is
 * found again at the head, the finding is written as the caller against that
 * commit, and a dismissal then quiets the hit for `run`.
 */
import { describe, expect, it } from 'vitest';
import { main, type Io } from '../src/cli.js';
import { doc } from './fixtures.js';
import { fakeHub, MOD, OBJ } from './hub.js';

const DESIGNER = 'User/designer';

function setup() {
  const hub = fakeHub({ role: 'remote', me: DESIGNER });
  hub.state.documents.push(doc(DESIGNER, { externalId: 'demo-designer@example.edu', displayName: 'Designer' }));
  const out: string[] = [];
  const err: string[] = [];
  const io: Io = { stdout: (t) => out.push(t), stderr: (t) => err.push(t), env: { ARMATURE_HUB_URL: 'http://hub.test', ARMATURE_USER: 'demo-designer@example.edu' }, fetch: hub.fetch };
  return { hub, io, out, err };
}

describe('armature-lint keep', () => {
  it('writes the hit as an Open finding against the commit it linted', async () => {
    const { hub, io, out } = setup();
    expect(await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ], io)).toBe(0);
    expect(hub.state.writes).toHaveLength(1);
    const write = hub.state.writes[0]!;
    expect(write).toMatchObject({ branch: 'main', ifMatch: 'c-main-1', message: 'Keep Lint\'s coverage.uncovered on "Explain bias" in "Ethics"' });
    expect(write.documents).toEqual([
      {
        '@type': 'DesignFinding',
        label: 'Lint coverage.uncovered: "Explain bias"',
        finding: expect.stringMatching(/^"explain-bias" is Uncovered in "ethics": no delivered item assesses it/),
        subject: [OBJ],
        regarding: MOD,
        status: 'Open',
        asOf: 'c-main-1',
        externalRefs: [{ '@type': 'ExternalRef', system: 'Other', identifier: 'armature/lint:coverage.uncovered' }],
      },
    ]);
    expect(out[0]).toBe(`Kept coverage.uncovered on ${OBJ} in ${MOD} as DesignFinding/k1 (Open), linted at main at c-main-1; commit c-main-w1.`);
  });

  it('writes a dismissal with its reason, after which run lowers the hit and passes', async () => {
    const { hub, io, out } = setup();
    const policy = JSON.stringify({ rules: { 'coverage.uncovered': 'require' } });
    const withPolicy: Io = { ...io, readFile: async () => policy };
    expect(await main(['run', '--policy', 'p.json'], withPolicy)).toBe(1);
    expect(await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ, '--context', MOD, '--dismiss', ' Assessed by the capstone. '], io)).toBe(0);
    expect(hub.state.writes[0]!.documents[0]).toMatchObject({ status: 'Dismissed', resolutionRationale: 'Assessed by the capstone.' });
    out.length = 0;
    expect(await main(['run', '--policy', 'p.json'], withPolicy)).toBe(0);
    expect(out[0]).toContain('Dismissed by DesignFinding/k1 (require otherwise).');
    expect(out[0]).toMatch(/pass: 1 for information, 1 of them dismissed\.$/);
  });

  it('refuses a second finding for the same hit while the first stands, and says which', async () => {
    const { hub, io, err } = setup();
    await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ], io);
    expect(await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ, '--dismiss', 'No.'], io)).toBe(1);
    expect(err.at(-1)).toBe('Not kept: DesignFinding/k1 (Open) already stands for this hit at main at c-main-w1.');
    // Once Addressed, the hit coming back may be kept again.
    hub.state.documents.find((d) => d['@id'] === 'DesignFinding/k1')!.status = 'Addressed';
    expect(await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ], io)).toBe(0);
  });

  it('refuses a hit that is not there, naming where the rule does flag the subject', async () => {
    const { hub, io, err } = setup();
    expect(await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ, '--context', 'Module/other'], io)).toBe(1);
    expect(err[0]).toBe(`Not kept: coverage.uncovered flags nothing on ${OBJ} in Module/other at main at c-main-1; it does in ${MOD}.`);
    expect(await main(['keep', '--rule', 'coverage.over-assessed', '--subject', OBJ], io)).toBe(1);
    expect(err[1]).toBe(`Not kept: coverage.over-assessed flags nothing on ${OBJ} at main at c-main-1.`);
    expect(hub.state.writes).toEqual([]);
  });

  it('says what is wrong with the request, and writes nothing, when it cannot run', async () => {
    const { hub, io, err } = setup();
    expect(await main(['keep', '--subject', OBJ], io)).toBe(2);
    expect(err.at(-1)).toMatch(/^keep needs --rule and --subject/);
    expect(await main(['keep', '--rule', 'structure.spof', '--subject', OBJ], io)).toBe(2);
    expect(err.at(-1)).toBe('There is no rule "structure.spof"; armature-lint rules lists them.');
    expect(await main(['keep', '--rule', 'coverage.regressed', '--subject', OBJ], io)).toBe(2);
    expect(err.at(-1)).toBe('coverage.regressed compares with a merge target; name it with --base.');
    expect(await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ, '--dismiss', '  '], io)).toBe(2);
    expect(err.at(-1)).toMatch(/^A dismissal needs its reason/);
    expect(hub.state.writes).toEqual([]);
  });

  it('writes nothing when the branch moves between the read and the write', async () => {
    const { hub, io, err } = setup();
    const fetch = hub.fetch;
    // A commit lands on main after Lint read it, before its write.
    const racing: Io = {
      ...io,
      fetch: async (input, init) => {
        if (init?.method === 'POST' && String(input).includes('/documents')) hub.commit('main', 'c-main-2');
        return fetch(input as string, init);
      },
    };
    expect(await main(['keep', '--rule', 'coverage.uncovered', '--subject', OBJ], racing)).toBe(2);
    expect(err.at(-1)).toBe('The branch moved while Lint was reading it; nothing was written. Run the command again.');
    expect(hub.state.writes).toEqual([]);
  });
});
