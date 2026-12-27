/**
 * The command line against a fake hub: a table of canned answers, each served
 * with the commit as its ETag, that records what it was asked, so a test
 * checks both what Lint prints and that every read named the export's commit.
 */
import { describe, expect, it } from 'vitest';
import { HUB_REVISION, main, type Io } from '../src/cli.js';
import { fitOf } from '../src/compat.js';
import { content, coverageOf, declaration, doc, moduleCoverage } from './fixtures.js';

const COMMIT = 'c0000000000000000000000000000042';
const OBJ = 'LearningObjective/explain-bias';
const MOD = 'Module/ethics';

interface Asked {
  path: string;
  query: Record<string, string>;
  headers: Record<string, string>;
}

function fakeHub(overrides: Record<string, unknown> = {}) {
  const asked: Asked[] = [];
  const routes: Record<string, unknown> = {
    '/api/v1/discover': discovery([HUB_REVISION]),
    '/api/v1/export': {
      '@context': {},
      armature: { ref: COMMIT, profile: 'full', slice: 'full', counts: { documents: 2, byType: {} }, unresolved: [] },
      schema: [],
      documents: [doc(MOD, { label: 'Ethics' }), doc(OBJ, { label: 'Explain bias' })],
    },
    '/api/v1/intelligence/coverage': coverageOf(moduleCoverage(MOD, [declaration(OBJ, 'Uncovered')])),
    '/api/v1/intelligence/alignment': { scope: {}, itemsBelowObjective: [], objectivesWithoutItemAtLevel: [], objectivesWithoutActivity: [], itemsWithoutObjective: [], unleveled: { objectives: [], items: [] } },
    '/api/v1/intelligence/module-content/ethics': content(MOD, []),
    ...overrides,
  };
  const fetch = async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
    asked.push({ path: url.pathname, query: Object.fromEntries(url.searchParams), headers: Object.fromEntries(new Headers(init?.headers).entries()) });
    const body = routes[url.pathname];
    const headers = { 'Content-Type': 'application/json', 'Armature-Version': HUB_REVISION };
    if (body instanceof Refusal) return new Response(JSON.stringify(body.body), { status: body.status, headers });
    if (body === undefined) return new Response(JSON.stringify({ error: 'not_found', message: `No route ${url.pathname}` }), { status: 404, headers });
    return new Response(JSON.stringify(body), { status: 200, headers: { ...headers, ETag: `"${COMMIT}"` } });
  };
  return { fetch, asked };
}

/** A route's answer that is not a 200. */
class Refusal {
  constructor(
    readonly status: number,
    readonly body: Record<string, unknown>
  ) {}
}

function discovery(versions: string[], extra: Record<string, unknown> = {}) {
  return { role: 'remote', versions, identity: { resolver: 'header', headers: {} }, capabilities: { 'armature/checks': { fallback: 'reject' } }, schema: { route: '/api/v1/schema' }, ...extra };
}

function io(fetch?: Io['fetch'], files: Record<string, string> = {}) {
  const out: string[] = [];
  const err: string[] = [];
  return {
    io: {
      stdout: (t: string) => out.push(t),
      stderr: (t: string) => err.push(t),
      env: { ARMATURE_HUB_URL: 'http://hub.test', ARMATURE_USER: 'designer@example.edu' },
      ...(fetch ? { fetch } : {}),
      readFile: async (p: string) => {
        if (!(p in files)) throw new Error(`ENOENT: ${p}`);
        return files[p]!;
      },
    } satisfies Io,
    out,
    err,
  };
}

describe('armature-lint run', () => {
  it('reads the branch, pins every later read to the commit the export named, and prints the hits', async () => {
    const hub = fakeHub();
    const t = io(hub.fetch);
    expect(await main(['run', '--branch', 'amos_unit-3', '--event', 'merge'], t.io)).toBe(0);
    expect(hub.asked[0]).toMatchObject({ path: '/api/v1/discover' });
    expect(hub.asked[1]).toMatchObject({ path: '/api/v1/export', query: { branch: 'amos_unit-3', profile: 'full' } });
    for (const later of hub.asked.slice(2)) expect(later.query).toMatchObject({ ref: COMMIT });
    expect(hub.asked.every((a) => a.headers['armature-user'] === 'designer@example.edu' && a.headers['armature-version'] === HUB_REVISION)).toBe(true);
    const text = t.out.join('\n');
    expect(text).toContain(`armature-lint: amos_unit-3 at ${COMMIT}, as a merge`);
    expect(text).toContain('warn    coverage.uncovered');
    expect(text).toContain('"explain-bias" is Uncovered in "ethics"');
    expect(text).toContain('Not run: coverage.regressed (no merge target named (--base)).');
    expect(text).toMatch(/pass: .*1 warning/);
  });

  it('asks for the prerequisite walk at the same commit, and says why the rules did not run on a hub without it', async () => {
    const hub = fakeHub();
    const t = io(hub.fetch);
    expect(await main(['run', '--event', 'merge'], t.io)).toBe(0);
    expect(hub.asked.find((a) => a.path === '/api/v1/intelligence/paths')?.query).toEqual({
      from: 'LearningObjective',
      path: '(<PrerequisiteRecord.objective >prerequisite){1,10}',
      ref: COMMIT,
    });
    expect(t.out.join('\n')).toContain("Not run: prereq.cycle (the hub has no path read (Armature's revision 2026-11-30); update it to run the prerequisite rules)");
  });

  it('runs the prerequisite rules on the walk the hub gives', async () => {
    const record = 'PrerequisiteRecord/x';
    const pre = 'LearningObjective/causes';
    const walk = { from: [OBJ], path: '', paths: [{ nodes: [OBJ, record, pre, 'PrerequisiteRecord/y', OBJ], cycle: true }], nodes: {} };
    const t = io(fakeHub({ '/api/v1/intelligence/paths': walk }).fetch);
    expect(await main(['run', '--json'], t.io)).toBe(0);
    const result = JSON.parse(t.out[0]!);
    expect(result.hits.filter((h: { rule: string }) => h.rule === 'prereq.cycle')).toMatchObject([{ action: 'warn', subject: pre }]);
  });

  it('exits 1 when a policy makes a hit required', async () => {
    const t = io(fakeHub().fetch, { 'policy.json': JSON.stringify({ rules: { 'coverage.uncovered': 'require' } }) });
    expect(await main(['run', '--policy', 'policy.json'], t.io)).toBe(1);
    expect(t.out.join('\n')).toMatch(/FAIL: 1 required/);
  });

  it('prints the result as JSON', async () => {
    const t = io(fakeHub().fetch);
    expect(await main(['run', '--json'], t.io)).toBe(0);
    const result = JSON.parse(t.out[0]!);
    expect(result).toMatchObject({ commit: COMMIT, branch: 'main', event: 'commit', conclusion: 'pass', counts: { inform: 1 } });
  });

  it('reads the base for coverage.regressed', async () => {
    const hub = fakeHub();
    const t = io(hub.fetch);
    await main(['run', '--ref', COMMIT, '--base', 'main', '--event', 'push'], t.io);
    expect(hub.asked.filter((a) => a.path === '/api/v1/intelligence/coverage').map((a) => a.query)).toContainEqual({ branch: 'main' });
    expect(t.out.join('\n')).not.toContain('Not run: coverage.regressed');
  });

  it('exits 2, saying why, on a usage error, a bad policy, or a hub refusal', async () => {
    let t = io(fakeHub().fetch);
    expect(await main(['run', '--branch', 'a', '--ref', 'b'], t.io)).toBe(2);
    expect(t.err[0]).toContain('not both');

    t = io(fakeHub().fetch);
    expect(await main(['run', '--event', 'deliver'], t.io)).toBe(2);

    t = io(fakeHub().fetch, { 'p.json': '{"rules":{"coverage.uncovered":"error"}}' });
    expect(await main(['run', '--policy', 'p.json'], t.io)).toBe(2);
    expect(t.err[0]).toContain('The policy is not valid');

    t = io(fakeHub({ '/api/v1/export': undefined }).fetch);
    expect(await main(['run'], t.io)).toBe(2);
    expect(t.err[0]).toContain('The hub answered 404 not_found');
    expect(t.err[0]).not.toContain('discovery');

    t = io(fakeHub().fetch);
    expect(await main(['run', '--colour'], t.io)).toBe(2);
    expect(t.err[0]).toContain('Usage:');
  });
});

describe('a hub Lint does not fit (GitHub issue #22)', () => {
  // A hub too old serves reads to a newer client under its own revision (Armature's ADR-0059), so without the
  // check `run` would lint quietly; each command must stop at discovery, having read and written nothing else.
  const tooOld = () => fakeHub({ '/api/v1/discover': discovery(['2026-11-15', '2026-11-13'], { release: { product: 'Armature', version: '0.2.9' } }) });
  // A hub past a breaking release refuses the old revision on every route, discovery included (ADR-0084).
  const tooNew = () =>
    fakeHub({
      '/api/v1/discover': new Refusal(400, { error: 'unsupported_version', message: 'This hub does not serve revision 2026-11-20', requested: HUB_REVISION, supported: ['2027-03-01', '2027-02-10'] }),
    });
  const commands: string[][] = [
    ['run'],
    ['keep', '--rule', 'coverage.uncovered', '--subject', OBJ],
    ['requirements'],
    ['requirement', 'revoke', '--check', 'lint', '--rationale', 'r'],
  ];

  it('places a revision against the ones a hub serves', () => {
    expect(fitOf(['2026-12-23', '2026-11-20', '2026-10-07'], '2026-11-20')).toBe('fits');
    expect(fitOf(['2026-11-15', '2026-11-13'], '2026-11-20')).toBe('hub-too-old');
    expect(fitOf(['2027-03-01', '2027-02-10'], '2026-11-20')).toBe('hub-too-new');
    expect(fitOf([], '2026-11-20')).toBe('hub-too-old');
  });

  it.each(commands)('stops %s against a hub too old, reading nothing more, and says to update the hub', async (...argv) => {
    const hub = tooOld();
    const t = io(hub.fetch);
    expect(await main(argv, t.io)).toBe(2);
    expect(hub.asked.map((a) => a.path)).toEqual(['/api/v1/discover']);
    expect(t.err[0]).toContain('http://hub.test (Armature 0.2.9) serves Armature\'s API only up to revision 2026-11-15');
    expect(t.err[0]).toContain(`asks for revision ${HUB_REVISION}`);
    expect(t.err[0]).toContain('Armature 0.3.0 or later, before 0.4.0');
    expect(t.err[0]).toContain('update the instance');
  });

  it.each(commands)('stops %s against a hub too new, and says to update Lint', async (...argv) => {
    const hub = tooNew();
    const t = io(hub.fetch);
    expect(await main(argv, t.io)).toBe(2);
    expect(hub.asked.map((a) => a.path)).toEqual(['/api/v1/discover']);
    expect(t.err[0]).toContain(`no longer serves the API revision this Lint asks for (${HUB_REVISION}; the oldest it serves is 2027-02-10)`);
    expect(t.err[0]).toContain('update Lint');
  });

  it('stops watch and serve the same way, a workspace hub too old being Armature Desktop to update', async () => {
    let hub = fakeHub({ '/api/v1/discover': discovery(['2026-11-15'], { role: 'workspace' }) });
    let t = io(hub.fetch);
    expect(await main(['watch'], t.io)).toBe(2);
    expect(t.err[0]).toContain('update Armature Desktop');
    hub = tooNew();
    t = io(hub.fetch);
    expect(await main(['serve'], t.io)).toBe(2);
    expect(t.err[0]).toContain('update Lint');
    expect(hub.asked.map((a) => a.path)).toEqual(['/api/v1/discover']);
  });

  it('stops at a hub with no discovery route, older than any it works with', async () => {
    const t = io(fakeHub({ '/api/v1/discover': undefined }).fetch);
    expect(await main(['run'], t.io)).toBe(2);
    expect(t.err[0]).toContain('answers no discovery route');
  });

  it('says the same when a hub refuses the revision after the check, as one updated mid-run would', async () => {
    const hub = fakeHub({ '/api/v1/export': new Refusal(400, { error: 'unsupported_version', message: 'm', requested: HUB_REVISION, supported: ['2027-02-10'] }) });
    const t = io(hub.fetch);
    expect(await main(['run'], t.io)).toBe(2);
    expect(t.err[0]).toContain('The hub no longer serves the API revision this Lint asks for');
  });

  it('prints its version and the Armature it works with, asking no hub', async () => {
    const t = io();
    expect(await main(['--version'], t.io)).toBe(0);
    expect(t.out[0]).toMatch(/^armature-lint \d+\.\d+\.\d+\nWorks with Armature 0\.3\.0 or later, before 0\.4\.0, and Armature Desktop of the same numbers \(API revision 2026-11-20\)\.$/);
  });
});

describe('armature-lint rules', () => {
  it('lists the thirteen rules with their defaults', async () => {
    const t = io();
    expect(await main(['rules', '--json'], t.io)).toBe(0);
    const rules = JSON.parse(t.out[0]!);
    expect(rules).toHaveLength(13);
    expect(rules.find((r: { id: string }) => r.id === 'coverage.regressed')).toMatchObject({ needs: 'base', defaults: { commit: 'off', push: 'warn', merge: 'warn' } });
    expect(rules.find((r: { id: string }) => r.id === 'prereq.cycle')).toMatchObject({ needs: 'prerequisites', defaults: { commit: 'warn', push: 'warn', merge: 'warn' } });
  });
});
