/**
 * `armature-lint requirements`, `requirement set` and `requirement revoke`
 * against a hub that remembers (`hub.ts`): what each Lint requirement on a
 * merge asks, rule by rule, with the gate's strictest; and writing one on
 * `main` as the caller, never on a workspace hub.
 */
import { describe, expect, it } from 'vitest';
import { main, type Io } from '../src/cli.js';
import { explain } from '../src/requirements.js';
import { createClient } from '@armatureproject/client';
import { HUB_REVISION } from '../src/cli.js';
import { fakeHub } from './hub.js';

function setup(role: 'remote' | 'workspace' = 'remote', files: Record<string, string> = {}) {
  const hub = fakeHub({ role, me: 'User/maintainer' });
  const out: string[] = [];
  const err: string[] = [];
  const io: Io = {
    stdout: (t) => out.push(t),
    stderr: (t) => err.push(t),
    env: { ARMATURE_HUB_URL: 'http://hub.test', ARMATURE_USER: 'maintainer@example.edu' },
    fetch: hub.fetch,
    readFile: async (p) => {
      if (!(p in files)) throw new Error(`ENOENT: ${p}`);
      return files[p]!;
    },
  };
  return { hub, io, out, err };
}

describe('armature-lint requirements', () => {
  it("gives each rule's action under each requirement that applies, and the strictest among the Required ones", async () => {
    const { hub } = setup();
    hub.requirement({ check: 'lint/team', params: { rules: { 'coverage.uncovered': { merge: 'require' }, 'orphan.unreferenced': 'warn' } } });
    hub.requirement({ check: 'lint/floor', branch: 'elsewhere', locked: true, params: { rules: { 'alignment.bloom-gap': 'require' } } });
    hub.requirement({ check: 'lint/advice', level: 'Advisory', params: { rules: { 'orphan.unreferenced': 'require' } } });
    hub.requirement({ check: 'lint/broken', params: { rules: { 'coverage.uncovered': 'loudly' } } });
    hub.requirement({ check: 'structure/spof' });
    const client = createClient({ baseUrl: 'http://hub.test', version: HUB_REVISION, fetch: hub.fetch });
    const e = await explain(client, { target: 'main', from: 'amos_unit-3', event: 'merge' });

    expect(e.requirements.map((r) => [r.check, r.level, r.locked, r.honorsDismissals, Boolean(r.invalid)])).toEqual([
      ['lint/team', 'Required', false, true, false],
      ['lint/floor', 'Required', true, false, false],
      ['lint/advice', 'Advisory', false, true, false],
      ['lint/broken', 'Required', false, true, true],
    ]);
    const byRule = Object.fromEntries(e.rules.map((r) => [r.rule, r]));
    expect(byRule['coverage.uncovered']).toMatchObject({ gate: 'require', setBy: ['lint/team'], actions: { 'lint/team': 'require', 'lint/floor': 'warn', 'lint/broken': 'error' } });
    expect(byRule['alignment.bloom-gap']).toMatchObject({ gate: 'require', setBy: ['lint/floor'] });
    // An Advisory requirement's require never refuses: the gate takes lint/team's warn.
    expect(byRule['orphan.unreferenced']).toMatchObject({ gate: 'warn', setBy: ['lint/team'], actions: { 'lint/advice': 'require' } });
    // Defaults where nobody says otherwise; off under every Required one is off.
    expect(byRule['coverage.over-assessed']).toMatchObject({ gate: 'inform', setBy: ['lint/team', 'lint/floor'] });
    expect(byRule['coverage.regressed']!.gate).toBe('warn');
  });

  it("on a workspace hub, lists the person's own requirements beside the remote's, telling two of one name apart", async () => {
    const { hub } = setup('workspace');
    hub.requirement({ check: 'lint/team' });
    hub.state.personal.push(
      { check: 'lint/team', level: 'Required', status: 'Active', params: { rules: { 'alignment.bloom-gap': 'require' } }, paramsHash: 'sha256:p' },
      { check: 'coqui/round', level: 'Required', status: 'Active', params: {}, paramsHash: 'sha256:q' }
    );
    const client = createClient({ baseUrl: 'http://hub.test', version: HUB_REVISION, fetch: hub.fetch });
    const e = await explain(client, { target: 'main', from: 'amos_unit-3', event: 'push' });
    expect(e.requirements.map((r) => [r.label, r.personal, r.id])).toEqual([
      ['lint/team', false, 'CheckRequirement/lint-team-main'],
      ['lint/team (personal)', true, undefined],
    ]);
    expect(e.rules.find((r) => r.rule === 'alignment.bloom-gap')).toMatchObject({ gate: 'require', setBy: ['lint/team (personal)'] });
  });

  it('prints a table, and says so when no Lint requirement applies', async () => {
    const { hub, io, out } = setup();
    expect(await main(['requirements'], io)).toBe(0);
    expect(out[0]).toBe('armature-lint requirements: merges into main, as a merge\n\nNo Lint requirement applies: runs here count toward nothing, and nothing is refused.');
    hub.requirement({ check: 'lint/team', params: { rules: { 'coverage.uncovered': 'require' } } });
    hub.requirement({ check: 'lint/floor', branch: 'elsewhere', locked: true });
    out.length = 0;
    expect(await main(['requirements', '--target', 'main', '--from', 'amos_unit-3'], io)).toBe(0);
    expect(out[0]).toContain('lint/team                Required  CheckRequirement/lint-team-main');
    expect(out[0]).toContain('lint/floor               Required, locked, dismissals not honored');
    expect(out[0]).toMatch(/coverage\.uncovered +require +warn +require \(lint\/team\)/);
  });
});

describe('armature-lint requirement set and revoke', () => {
  const policy = JSON.stringify({ rules: { 'coverage.uncovered': { merge: 'require' }, 'structure.spof': 'warn' } });

  it('writes a Lint requirement on main as the caller, naming the registered agent, and replaces it when written again', async () => {
    const { hub, io, out, err } = setup('remote', { 'team.json': policy });
    const args = ['requirement', 'set', '--check', 'lint/team', '--level', 'Required', '--policy', 'team.json', '--rationale', ' No objective reaches main unassessed '];
    expect(await main(args, io)).toBe(0);
    expect(hub.state.writes[0]).toMatchObject({ branch: 'main', message: 'Require lint/team of merges into main' });
    expect(hub.state.writes[0]!.documents).toEqual([
      {
        '@type': 'CheckRequirement',
        check: 'lint/team',
        reporter: 'User/lint-service',
        level: 'Required',
        locked: false,
        params: JSON.parse(policy),
        status: 'Active',
        rationale: 'No objective reaches main unassessed',
      },
    ]);
    // The policy's warnings are said; the params are written as given.
    expect(err).toEqual(['The policy names "structure.spof", which this version of Lint does not know; it is ignored.']);
    expect(out[0]).toBe('Wrote CheckRequirement/lint-team-main on main: lint/team, Required, merges into main; commit c-main-w1.');
    expect(await main([...args.slice(0, 5), 'Advisory', ...args.slice(6)], io)).toBe(0);
    expect(hub.state.requirements.map((r) => [r['@id'], r.level])).toEqual([['CheckRequirement/lint-team-main', 'Advisory']]);
  });

  it('writes a locked one, a branch and a source prefix, under the message a reader of the log would want', async () => {
    const { hub, io } = setup('remote', { 'p.json': policy });
    const args = ['requirement', 'set', '--check', 'lint/coqui', '--branch', 'unit-3', '--from-prefix', 'coqui-', '--level', 'Advisory'];
    expect(await main([...args, '--policy', 'p.json', '--rationale', 'Review rounds', '--reporter', 'User/other-lint'], io)).toBe(0);
    expect(hub.state.writes[0]!.message).toBe('Advise lint/coqui of merges into unit-3 from coqui-…');
    expect(hub.state.writes[0]!.documents[0]).toMatchObject({ branch: 'unit-3', fromPrefix: 'coqui-', reporter: 'User/other-lint' });
    expect(await main(['requirement', 'set', '--check', 'lint/floor', '--level', 'Required', '--locked', '--policy', 'p.json', '--rationale', 'Floor'], io)).toBe(0);
    expect(hub.state.writes[1]).toMatchObject({ message: 'Require lint/floor of merges into every branch', documents: [{ locked: true }] });
  });

  it('warns when another target already shares its check and policy, since one run would answer both', async () => {
    const same = JSON.stringify({ rules: { 'coverage.uncovered': { merge: 'require' }, 'orphan.unreferenced': 'warn' } });
    const reordered = JSON.stringify({ rules: { 'orphan.unreferenced': 'warn', 'coverage.uncovered': { merge: 'require' } } });
    const quiet = JSON.stringify({ rules: { 'coverage.uncovered': { merge: 'require' }, 'coverage.regressed': 'off' } });
    const { io, err } = setup('remote', { 'same.json': same, 'again.json': reordered, 'quiet.json': quiet });
    const set = (check: string, file: string, ...more: string[]) =>
      main(['requirement', 'set', '--check', check, ...more, '--level', 'Required', '--policy', file, '--rationale', 'Gate'], io);
    expect(await set('lint/team', 'same.json')).toBe(0);
    expect(err).toEqual([]);
    // The same policy, its keys in another order, for another target.
    expect(await set('lint/team', 'again.json', '--branch', 'release')).toBe(0);
    expect(err).toHaveLength(1);
    expect(err[0]).toMatch(/^CheckRequirement\/lint-team-main also runs lint\/team with the same policy, for merges into main: .*coverage\.regressed .*lint\/team\/release/);
    // With coverage.regressed off, the shared run judges nothing by its target: nothing to say.
    expect(await set('lint/other', 'quiet.json')).toBe(0);
    expect(await set('lint/other', 'quiet.json', '--branch', 'release')).toBe(0);
    expect(err).toHaveLength(1);
  });

  it('revokes one by its check, branch and prefix with a reason, keeping it on the record', async () => {
    const { hub, io, out, err } = setup();
    hub.requirement({ check: 'lint/team', params: { rules: {} }, rationale: 'Before' });
    hub.requirement({ check: 'lint/team', branch: 'unit-3' });
    expect(await main(['requirement', 'revoke', '--check', 'lint/team', '--rationale', 'Moved to lint/floor'], io)).toBe(0);
    expect(hub.state.writes[0]).toMatchObject({ message: 'Revoke lint/team for merges into main' });
    expect(hub.state.writes[0]!.documents[0]).toMatchObject({ '@type': 'CheckRequirement', check: 'lint/team', status: 'Revoked', rationale: 'Moved to lint/floor', params: { rules: {} } });
    expect(hub.state.writes[0]!.documents[0]).not.toHaveProperty('@id');
    expect(out[0]).toBe('Revoked CheckRequirement/lint-team-main; commit c-main-w1.');
    expect(hub.state.requirements.find((r) => r['@id'] === 'CheckRequirement/lint-team-unit-3')!.status).toBe('Active');
    expect(await main(['requirement', 'revoke', '--check', 'lint/team', '--rationale', 'Again'], io)).toBe(2);
    expect(err.at(-1)).toBe('CheckRequirement/lint-team-main (lint/team for merges into main) is already revoked.');
    expect(await main(['requirement', 'revoke', '--check', 'lint/team', '--branch', 'nowhere', '--rationale', 'x'], io)).toBe(2);
    expect(err.at(-1)).toBe('No requirement lint/team for merges into nowhere is on main.');
  });

  it('refuses another plugin’s check, a policy Lint cannot read, an unregistered agent, a missing reason, and a workspace hub', async () => {
    const files = { 'p.json': policy, 'bad.json': '{"rules":{"coverage.uncovered":"loudly"}}', 'not.json': 'nope' };
    const { hub, io, err } = setup('remote', files);
    const set = (...more: string[]) => main(['requirement', 'set', '--level', 'Required', '--rationale', 'r', ...more], io);
    expect(await set('--check', 'structure/spof', '--policy', 'p.json')).toBe(2);
    expect(err.at(-1)).toMatch(/^"structure\/spof" is not a Lint check/);
    expect(await set('--check', 'lint/team', '--policy', 'bad.json')).toBe(2);
    expect(err.at(-1)).toMatch(/^The policy is not valid: rules\.coverage\.uncovered/);
    expect(await set('--check', 'lint/team', '--policy', 'not.json')).toBe(2);
    expect(err.at(-1)).toBe('not.json is not JSON.');
    expect(await set('--check', 'lint/team', '--policy', 'p.json', '--reporter', 'agent:nobody')).toBe(2);
    expect(err.at(-1)).toMatch(/^No agent agent:nobody is registered on this hub/);
    expect(await set('--check', 'lint/team', '--policy', 'p.json', '--reporter', 'someone@example.edu')).toBe(2);
    expect(err.at(-1)).toMatch(/^The reporter is an agent/);
    expect(await main(['requirement', 'set', '--check', 'lint/team', '--level', 'Required', '--policy', 'p.json'], io)).toBe(2);
    expect(err.at(-1)).toMatch(/needs --rationale/);
    expect(await main(['requirement', 'set', '--check', 'lint/team', '--level', 'Sometimes', '--policy', 'p.json', '--rationale', 'r'], io)).toBe(2);
    expect(err.at(-1)).toMatch(/needs --level Required or --level Advisory/);
    expect(hub.state.writes).toEqual([]);

    const ws = setup('workspace', files);
    expect(await main(['requirement', 'set', '--check', 'lint/personal', '--level', 'Required', '--policy', 'p.json', '--rationale', 'r'], ws.io)).toBe(2);
    expect(ws.err.at(-1)).toMatch(/^This is a workspace hub\. Your own requirements are set in the desktop program's Settings/);
    expect(ws.hub.state.writes).toEqual([]);
  });
});
