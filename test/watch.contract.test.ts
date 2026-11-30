/**
 * `watch` against a real workspace hub, when `ARMATURE_WORKSPACE_HUB_URL` names
 * one (with `ARMATURE_LOCAL_TOKEN`, its pairing key); skipped otherwise. L2's
 * exit for the runner (Armature's lint plan §15 step 4): a commit on the
 * desktop shows a lint status within 5 s on the seed.
 *
 * CI starts the workspace hub with no workspace, beside the remote over the
 * main seed, so the test begins where the desktop program's Tools list does:
 * `watch` started as soon as the hub listens, before the person has made a
 * workspace. It waits quietly (one line, no failures), the test makes the
 * workspace, and its head gets a run; then a local commit gets one within 5 s.
 *
 * It writes, as the seed's designer: the workspace `lint-watch` (on the remote,
 * `demo-designer_lint-watch`, and cloned here) and one local commit a run.
 * Both are reused, so a local hub grows by a commit a run; the commits are
 * never pushed. A fresh workspace hub's folder wants a fresh remote with it:
 * the remote would refuse to make `demo-designer_lint-watch` a second time.
 */
import { describe, expect, it } from 'vitest';
import { createClient, type CheckRun } from '@armature/client';
import { HUB_REVISION, main } from '../src/cli.js';

const hubUrl = process.env.ARMATURE_WORKSPACE_HUB_URL;
const localToken = process.env.ARMATURE_LOCAL_TOKEN ?? '';
const OWNER = 'demo-designer@example.edu';
const NAME = 'lint-watch';

async function until<T>(what: string, probe: () => Promise<T | undefined>, ms: number): Promise<T> {
  const deadline = Date.now() + ms;
  for (;;) {
    const found = await probe();
    if (found !== undefined) return found;
    if (Date.now() > deadline) throw new Error(`Not within ${ms} ms: ${what}`);
    await new Promise((r) => setTimeout(r, 100));
  }
}

describe.skipIf(!hubUrl)('watch against a workspace hub', () => {
  const owner = createClient({ baseUrl: hubUrl ?? '', version: HUB_REVISION, user: OWNER, localToken });

  it('waits for a workspace, checks its head, and posts a run within 5 s of a local commit', { timeout: 90_000 }, async () => {
    const before = await owner.workspace.list().then((r) => r.data);
    const wasEmpty = before.length === 0;

    const controller = new AbortController();
    const out: string[] = [];
    const err: string[] = [];
    const watching = main(['watch'], {
      stdout: (t) => out.push(t),
      stderr: (t) => err.push(t),
      env: { ARMATURE_HUB_URL: hubUrl, ARMATURE_USER: OWNER, ARMATURE_LOCAL_TOKEN: localToken },
      signal: controller.signal,
    });
    try {
      if (wasEmpty) await until('watch says the hub holds nothing yet', async () => (err.length ? true : undefined), 10_000);
      const workspace = before.find((w) => w.branch.endsWith(`_${NAME}`)) ?? (await owner.workspace.create({ name: NAME })).data;
      const branch = workspace.branch;
      const me = (await owner.users.me()).data['@id'];
      const runAt = (commit: string) => async () =>
        (await owner.checks.runs({ commit, branch, check: 'lint' })).data.find((r: CheckRun) => r.reporter === me);

      // The sweep, once the hub holds the workspace, checks its head as cloned: after a 2 s look at most when it was empty.
      const head = (await owner.branches.list()).data.find((b) => b.name === branch)!.head.commit;
      await until('the sweep checks the head', runAt(head), 15_000);

      const written = await owner.documents.put('LearningNeed', 'lint-watch-need', {
        branch,
        message: 'A local commit for Lint to check',
        document: { label: 'Lint watch contract test', rationale: `Written at ${new Date().toISOString()}` } as never,
      });
      const started = Date.now();
      const run = await until('a run at the local commit', runAt(written.data.commit), 5_000);
      expect(Date.now() - started).toBeLessThan(5_000);
      // No personal Lint requirement: Lint installed with no rules still says what it sees (its plan §2, decision 4).
      expect(run).toMatchObject({ check: 'lint', branch, commit: written.data.commit, reporter: me });
      expect(run.paramsHash).toBeUndefined();
      expect(['pass', 'fail']).toContain(run.conclusion);
    } finally {
      controller.abort();
    }
    expect(await watching).toBe(0);
    expect(out[0]).toBe(`armature-lint watch: following ${hubUrl}${wasEmpty ? '' : `, reporting as ${(await owner.users.me()).data['@id']}`}.`);
    // Waiting for the workspace is said once and is no failure: nothing else on standard error.
    expect(err).toEqual(
      wasEmpty ? ['This computer holds no workspace yet; looking again every 2 s, and checking once one is made.', 'The hub holds something to follow now.'] : []
    );
  });
});
