/**
 * `armature-lint`, the command line (`docs/plan.md` §9):
 *
 *   armature-lint run   [--hub URL] [--branch B | --ref C] [--event commit|push|merge]
 *                       [--base B | --base-ref C] [--policy FILE] [--json] [--verbose]
 *   armature-lint rules [--json]
 *   armature-lint watch [--hub URL] [--policy FILE]          (L2)
 *   armature-lint serve [--hub URL]                          (L2)
 *   armature-lint keep  --rule R --subject S [--fragment F] [--context M]
 *                       [--branch B] [--base B] [--dismiss REASON]   (L3)
 *   armature-lint requirements [--target B] [--from S] [--event E] [--json]   (L3)
 *   armature-lint requirement set --check C [--branch B] [--from-prefix P] --level L
 *                       [--locked] [--reporter AGENT] --policy FILE --rationale TEXT   (L3)
 *   armature-lint requirement revoke --check C [--branch B] [--from-prefix P] --rationale TEXT   (L3)
 *   armature-lint --version
 *
 * Every command that reaches a hub first asks it, by `GET /discover`, whether it serves the revision
 * Lint asks for (`HUB_REVISION`), and stops with exit status 2, saying whether to update the hub or
 * Lint, when it does not (`compat.ts`; GitHub issue #22). `--version` prints Lint's version and the
 * releases of Armature it works with.
 *
 * `run` reads the hub at one commit and prints what each rule flags; it exits
 * 0 when the conclusion is `pass`, 1 when it is `fail`, 2 when it could not
 * run. It posts nothing.
 *
 * `watch` follows a person's workspace hub and `serve` a remote hub, checking
 * each new branch head and posting the verdicts as check runs (`follow.ts`,
 * `modes.ts`, `report.ts`). Each prints one line per run posted and runs until
 * stopped: `watch` when its standard input closes, as the desktop program's
 * Tools list stops what it started, either on SIGINT or SIGTERM (`bin.ts`).
 * Either exits 2 at once when the hub is the other role or serves no feed.
 *
 * `keep` writes one hit as a `DesignFinding` (Open, or Dismissed with a
 * reason), as the caller (`keep.ts`): 0 written, 1 refused (no such hit, or a
 * finding already stands for it), 2 could not run. `requirements` prints what
 * the Lint requirements that apply to a merge ask, rule by rule, and
 * `requirement set` and `revoke` write one on `main` (`requirements.ts`); each
 * exits 0, or 2 when it could not.
 *
 * Environment, as the other Armature tools read it: `ARMATURE_HUB_URL`
 * (default http://localhost:3100; for `watch`, http://localhost:3101, the
 * workspace profile's port), `ARMATURE_USER` (sent as `Armature-User` under the
 * header resolver), `ARMATURE_TOKEN` (a bearer token under `oidc`; for
 * `serve`, the service's own, which the operator renews), and for `watch`
 * `ARMATURE_LOCAL_TOKEN` (the workspace hub's pairing key, which the Tools list
 * passes and a person otherwise pastes once).
 */
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { createClient, HubError, type ArmatureClient, type Discovery, type FetchLike } from '@armatureproject/client';
import pkg from '../package.json' with { type: 'json' };
import { checkHub, CompatibilityError, RANGE_TEXT, tooNew } from './compat.js';
import { lint } from './engine.js';
import { follow, type FollowOptions } from './follow.js';
import { keep, KeepError } from './keep.js';
import { formatResult } from './format.js';
import { loadSnapshot } from './load.js';
import { remoteMode, workspaceMode } from './modes.js';
import { EMPTY_POLICY, parsePolicy, PolicyError, type Policy } from './policy.js';
import { reportOn } from './report.js';
import { explain, formatExplanation, RequirementError, revokeRequirement, setRequirement } from './requirements.js';
import { RULES } from './rules/index.js';
import { EVENTS, type LintEvent } from './types.js';

/**
 * The revision Lint asks for: what remote instances serve today (Armature's
 * `REMOTE_REVISION`). Every route L1 reads is older, so any hub of that
 * revision or newer answers it.
 */
export const HUB_REVISION = '2026-11-20';

/**
 * The revision from which a workspace hub's feed tells a change to `checks.json`, which makes no commit, as
 * `requirement.changed` with `personal` (Armature's ADR-0070, note of 2026-11-25). Against a hub that serves it
 * `watch` needs no sweep after a quiet answer; against an older one it keeps sweeping. Read from `GET
 * /discover`'s `versions`, never sent: Lint still asks for `HUB_REVISION`, so it works against either.
 */
export const PERSONAL_EVENTS_REVISION = '2026-11-25';

export interface Io {
  stdout: (text: string) => void;
  stderr: (text: string) => void;
  env: Record<string, string | undefined>;
  fetch?: FetchLike;
  readFile?: (path: string) => Promise<string>;
  /** Ends `watch` and `serve`; without one they run until the process ends. */
  signal?: AbortSignal;
  /** For tests: the loop's clock, its bounds and a number of rounds after which it returns. */
  follow?: Pick<FollowOptions, 'sleep' | 'settle' | 'wait' | 'backoff' | 'rounds'>;
}

const USAGE = `Usage:
  armature-lint run   [--hub URL] [--branch NAME | --ref COMMIT] [--event commit|push|merge]
                      [--base NAME | --base-ref COMMIT] [--policy FILE] [--json] [--verbose]
  armature-lint rules [--json]
  armature-lint watch [--hub URL] [--policy FILE]    follow a workspace hub, post a run per new head
  armature-lint serve [--hub URL]                    follow a remote hub as the agent its requirements name
  armature-lint keep  --rule ID --subject ID [--fragment ID] [--context ID] [--branch NAME]
                      [--base NAME] [--dismiss REASON]
                                                     write a hit as a DesignFinding: Open, or Dismissed
  armature-lint requirements [--target NAME] [--from NAME] [--event commit|push|merge] [--json]
                                                     what the Lint requirements on a merge ask, rule by rule
  armature-lint requirement set --check NAME [--branch NAME] [--from-prefix TEXT]
                      --level Required|Advisory [--locked] [--reporter agent:NAME] --policy FILE --rationale TEXT
  armature-lint requirement revoke --check NAME [--branch NAME] [--from-prefix TEXT] --rationale TEXT
  armature-lint --version                            Lint's version, and the Armature it works with

Environment: ARMATURE_HUB_URL (default http://localhost:3100; for watch, http://localhost:3101),
ARMATURE_USER, ARMATURE_TOKEN, and for watch ARMATURE_LOCAL_TOKEN.
Exit status of run: 0 pass, 1 fail, 2 could not run. watch and serve run until stopped (watch: when its
standard input closes); 2 if they cannot start. keep: 0 written, 1 refused, 2 could not run.
Against a hub that does not serve the API revision Lint asks for, every command exits 2 and says what to update.`;

export async function main(argv: string[], io: Io): Promise<number> {
  const [command, ...rest] = argv;
  try {
    if (command === 'run') return await run(rest, io);
    if (command === 'rules') return rules(rest, io);
    if (command === '--version' || command === 'version') {
      io.stdout(`armature-lint ${pkg.version}\nWorks with ${RANGE_TEXT} (API revision ${HUB_REVISION}).`);
      return 0;
    }
    if (command === 'watch' || command === 'serve') return await keepChecking(command, rest, io);
    if (command === 'keep') return await keepHit(rest, io);
    if (command === 'requirements') return await requirements(rest, io);
    if (command === 'requirement') return await requirement(rest, io);
    if (command === undefined || command === '--help' || command === '-h' || command === 'help') {
      io.stdout(USAGE);
      return command === undefined ? 2 : 0;
    }
    io.stderr(`Unknown command "${command}".\n\n${USAGE}`);
    return 2;
  } catch (err) {
    io.stderr(describe(err));
    return 2;
  }
}

async function run(args: string[], io: Io): Promise<number> {
  const { values } = parseArgs({
    args,
    strict: true,
    options: {
      hub: { type: 'string' },
      branch: { type: 'string' },
      ref: { type: 'string' },
      event: { type: 'string', default: 'commit' },
      base: { type: 'string' },
      'base-ref': { type: 'string' },
      policy: { type: 'string' },
      json: { type: 'boolean', default: false },
      verbose: { type: 'boolean', default: false },
    },
  });
  if (values.branch && values.ref) throw new UsageError('Name a branch or a commit, not both.');
  if (values.base && values['base-ref']) throw new UsageError('Name the base as a branch or a commit, not both.');
  if (!EVENTS.includes(values.event as LintEvent)) throw new UsageError(`--event is one of ${EVENTS.join(', ')}.`);
  const event = values.event as LintEvent;

  const policy = await readPolicy(values.policy, io);
  const { client } = await connect(values.hub ?? io.env.ARMATURE_HUB_URL ?? 'http://localhost:3100', io);
  const base = values.base ? { branch: values.base } : values['base-ref'] ? { ref: values['base-ref'] } : undefined;
  const snapshot = await loadSnapshot(client, {
    ...(values.ref ? { ref: values.ref } : { branch: values.branch ?? 'main' }),
    ...(base ? { base } : {}),
  });
  const result = lint(snapshot, { event, policy });
  io.stdout(values.json ? JSON.stringify(result, null, 2) : formatResult(result, { verbose: values.verbose }));
  return result.conclusion === 'fail' ? 1 : 0;
}

/**
 * `watch` and `serve`: say who and where, refuse a hub of the other role or one
 * without the feed, then follow it until the signal ends the loop.
 */
async function keepChecking(command: 'watch' | 'serve', args: string[], io: Io): Promise<number> {
  const { values } = parseArgs({
    args,
    strict: true,
    options: { hub: { type: 'string' }, ...(command === 'watch' ? { policy: { type: 'string' } } : {}) },
  });
  const policy = await readPolicy(values.policy as string | undefined, io);
  const hubUrl = (values.hub as string | undefined) ?? io.env.ARMATURE_HUB_URL ?? (command === 'watch' ? 'http://localhost:3101' : 'http://localhost:3100');
  // A held request for the feed lasts up to `wait` seconds, every call may take that and a margin. watch holds
  // for 10: a checks.json edited by hand wakes no request and is told (or, on an older hub, swept for) at the
  // next answer, so the wait bounds how long that takes. serve holds for the hub's most.
  const wait = io.follow?.wait ?? (command === 'watch' ? 10 : 30);
  const { client, discovery } = await connect(hubUrl, io, { timeout: (wait + 30) * 1000, ...(io.signal ? { signal: io.signal } : {}) });
  const role = command === 'watch' ? 'workspace' : 'remote';
  if (discovery.role !== role) {
    io.stderr(
      command === 'watch'
        ? `${hubUrl} is a remote hub; watch follows a workspace hub on this computer. Beside a remote, run armature-lint serve.`
        : `${hubUrl} is a workspace hub; serve follows a remote hub. On a person's computer, run armature-lint watch.`
    );
    return 2;
  }
  if (!discovery.capabilities['armature/checks']) {
    io.stderr(`${hubUrl} serves no event feed or check runs (armature/checks, Armature's revision 2026-11-15); update the hub.`);
    return 2;
  }
  // A workspace hub with no workspace yet holds no User to resolve the owner to (404 unknown_ref, as the feed is):
  // the identity is asked for again once the loop has something to follow, so a sweep can tell its own runs.
  let me = await whoAmI(client, io, { quietIfEmpty: true });
  let deferred = me === null;
  io.stdout(`armature-lint ${command}: following ${hubUrl}${me ? `, reporting as ${me}` : ''}.`);
  const ready = async () => {
    if (!deferred) return;
    me = await whoAmI(client, io, { quietIfEmpty: false });
    deferred = false;
    if (me) io.stdout(`armature-lint ${command}: reporting as ${me}.`);
  };
  // A personal requirement changes without a commit. A hub at PERSONAL_EVENTS_REVISION tells it, as
  // requirement.changed, which the loop answers with a sweep; an older one tells nothing, and watch sweeps after
  // every quiet answer instead.
  const sweepWhenIdle = command === 'watch' && !discovery.versions.includes(PERSONAL_EVENTS_REVISION);

  const mode = command === 'watch' ? workspaceMode(client, policy) : remoteMode(client, me ?? undefined);
  const signal = io.signal ?? new AbortController().signal;
  await follow(client, mode, {
    signal,
    wait,
    sweepWhenIdle,
    ready,
    ...(command === 'watch' ? { nothingYet: 'This computer holds no workspace yet; looking again every 2 s, and checking once one is made.' } : {}),
    warn: io.stderr,
    check: async (branch, commit) => {
      await reportOn(client, { branch, commit }, await mode.jobs(branch), { ...(me ? { me } : {}), log: io.stdout, warn: io.stderr });
    },
    ...io.follow,
  });
  return 0;
}

/** `keep`: one hit written as a finding, by the caller. */
async function keepHit(args: string[], io: Io): Promise<number> {
  const { values } = parseArgs({
    args,
    strict: true,
    options: {
      hub: { type: 'string' },
      rule: { type: 'string' },
      subject: { type: 'string' },
      fragment: { type: 'string' },
      context: { type: 'string' },
      branch: { type: 'string', default: 'main' },
      base: { type: 'string' },
      dismiss: { type: 'string' },
    },
  });
  if (!values.rule || !values.subject) throw new UsageError('keep needs --rule and --subject, as run --verbose prints them.');
  const { client } = await connect(values.hub ?? io.env.ARMATURE_HUB_URL ?? 'http://localhost:3100', io);
  const outcome = await keep(client, {
    rule: values.rule,
    subject: values.subject,
    branch: values.branch,
    ...(values.fragment ? { fragmentId: values.fragment } : {}),
    ...(values.context ? { context: values.context } : {}),
    ...(values.base ? { base: { branch: values.base } } : {}),
    ...(values.dismiss !== undefined ? { dismiss: values.dismiss } : {}),
  });
  if (!outcome.kept) {
    io.stderr(`Not kept: ${outcome.reason}`);
    return 1;
  }
  io.stdout(
    `${outcome.status === 'Open' ? 'Kept' : 'Dismissed'} ${values.rule} on ${outcome.hit.subject}${outcome.hit.context ? ` in ${outcome.hit.context}` : ''}` +
      ` as ${outcome.finding} (${outcome.status}), linted at ${outcome.at}; commit ${outcome.commit}.`
  );
  return 0;
}

/** `requirements`: every Lint requirement on a merge, and each rule's action under each. */
async function requirements(args: string[], io: Io): Promise<number> {
  const { values } = parseArgs({
    args,
    strict: true,
    options: {
      hub: { type: 'string' },
      target: { type: 'string', default: 'main' },
      from: { type: 'string' },
      event: { type: 'string', default: 'merge' },
      json: { type: 'boolean', default: false },
    },
  });
  if (!EVENTS.includes(values.event as LintEvent)) throw new UsageError(`--event is one of ${EVENTS.join(', ')}.`);
  const { client } = await connect(values.hub ?? io.env.ARMATURE_HUB_URL ?? 'http://localhost:3100', io);
  const explained = await explain(client, { target: values.target, event: values.event as LintEvent, ...(values.from ? { from: values.from } : {}) });
  io.stdout(values.json ? JSON.stringify(explained, null, 2) : formatExplanation(explained));
  return 0;
}

/** `requirement set` and `requirement revoke`: a Lint requirement on main, with the caller's own credential. */
async function requirement(args: string[], io: Io): Promise<number> {
  const [action, ...rest] = args;
  if (action !== 'set' && action !== 'revoke') throw new UsageError('requirement is followed by set or revoke.');
  const { values } = parseArgs({
    args: rest,
    strict: true,
    options: {
      hub: { type: 'string' },
      check: { type: 'string' },
      branch: { type: 'string' },
      'from-prefix': { type: 'string' },
      rationale: { type: 'string' },
      ...(action === 'set'
        ? {
            level: { type: 'string' },
            locked: { type: 'boolean', default: false },
            reporter: { type: 'string', default: 'agent:lint/service' },
            policy: { type: 'string' },
          }
        : {}),
    },
  });
  const check = values.check as string | undefined;
  const rationale = values.rationale as string | undefined;
  if (!check) throw new UsageError(`requirement ${action} needs --check.`);
  if (rationale === undefined) throw new UsageError(`requirement ${action} needs --rationale: every change to what a merge requires carries its reason.`);
  const { client } = await connect((values.hub as string | undefined) ?? io.env.ARMATURE_HUB_URL ?? 'http://localhost:3100', io);
  const branch = values.branch as string | undefined;
  const fromPrefix = values['from-prefix'] as string | undefined;
  const where = { ...(branch ? { branch } : {}), ...(fromPrefix ? { fromPrefix } : {}) };

  if (action === 'revoke') {
    const revoked = await revokeRequirement(client, { check, rationale, ...where });
    io.stdout(`Revoked ${revoked.id}; commit ${revoked.commit}.`);
    return 0;
  }
  const level = values.level as string | undefined;
  if (level !== 'Required' && level !== 'Advisory') throw new UsageError('requirement set needs --level Required or --level Advisory.');
  const policyPath = values.policy as string | undefined;
  if (!policyPath) throw new UsageError('requirement set needs --policy FILE, the policy its params carry.');
  const written = await setRequirement(client, {
    check,
    level,
    locked: values.locked as boolean,
    reporter: values.reporter as string,
    params: await readJson(policyPath, io),
    rationale,
    ...where,
  });
  for (const warning of written.warnings) io.stderr(warning);
  io.stdout(`Wrote ${written.id} on main: ${check}, ${level}, merges into ${values.locked ? 'every branch (locked)' : (branch ?? 'main')}${fromPrefix ? ` from ${fromPrefix}…` : ''}; commit ${written.commit}.`);
  return 0;
}

/** The `User` this client resolves to, or undefined (with a warning) when the hub will not say. */
/**
 * The caller's `User` id, or `undefined` when the hub would not say (every head is then checked again after a
 * restart). With `quietIfEmpty`, a hub that holds nothing yet (404 `unknown_ref`) gives `null` and no line: the
 * loop asks again once there is something to follow.
 */
async function whoAmI(client: ArmatureClient, io: Io, { quietIfEmpty }: { quietIfEmpty: boolean }): Promise<string | null | undefined> {
  try {
    return (await client.users.me()).data['@id'];
  } catch (err) {
    if (quietIfEmpty && err instanceof HubError && err.status === 404 && err.code === 'unknown_ref') return null;
    io.stderr(`The hub did not say who this is (${err instanceof HubError ? `${err.status} ${err.code}` : String(err)}); every head is checked again after a restart.`);
    return undefined;
  }
}

async function readJson(path: string, io: Io): Promise<unknown> {
  const text = await (io.readFile ?? ((p) => readFile(p, 'utf8')))(path);
  try {
    return JSON.parse(text);
  } catch {
    throw new PolicyError(`${path} is not JSON.`);
  }
}

async function readPolicy(path: string | undefined, io: Io): Promise<Policy> {
  if (!path) return EMPTY_POLICY;
  const parsed = parsePolicy(await readJson(path, io));
  for (const warning of parsed.warnings) io.stderr(warning);
  return parsed.policy;
}

/** A client for the hub at `baseUrl`, once its discovery says it serves `HUB_REVISION` (`compat.ts`). */
async function connect(baseUrl: string, io: Io, extra: { timeout?: number; signal?: AbortSignal } = {}): Promise<{ client: ArmatureClient; discovery: Discovery }> {
  const client = clientFor(baseUrl, io, extra);
  return { client, discovery: await checkHub(client, baseUrl, HUB_REVISION) };
}

function clientFor(baseUrl: string, io: Io, extra: { timeout?: number; signal?: AbortSignal } = {}): ArmatureClient {
  const token = io.env.ARMATURE_TOKEN;
  const localToken = io.env.ARMATURE_LOCAL_TOKEN;
  return createClient({
    baseUrl,
    version: HUB_REVISION,
    ...(io.env.ARMATURE_USER ? { user: io.env.ARMATURE_USER } : {}),
    ...(token ? { token } : {}),
    ...(localToken ? { localToken } : {}),
    ...(io.fetch ? { fetch: io.fetch } : {}),
    ...extra,
  });
}

function rules(args: string[], io: Io): number {
  const { values } = parseArgs({ args, strict: true, options: { json: { type: 'boolean', default: false } } });
  if (values.json) {
    io.stdout(JSON.stringify(RULES.map(({ id, scope, summary, defaults, needs }) => ({ id, scope, summary, defaults, ...(needs ? { needs } : {}) })), null, 2));
    return 0;
  }
  const lines = ['Rule                               commit   push     merge    What it flags'];
  for (const r of RULES) {
    lines.push(`${r.id.padEnd(35)}${r.defaults.commit.padEnd(9)}${r.defaults.push.padEnd(9)}${r.defaults.merge.padEnd(9)}${r.summary}`);
  }
  lines.push('', 'Defaults apply where a policy names no action. Actions: off, inform, warn, require.');
  io.stdout(lines.join('\n'));
  return 0;
}

class UsageError extends Error {}

function describe(err: unknown): string {
  if (err instanceof UsageError) return `${err.message}\n\n${USAGE}`;
  if (err instanceof PolicyError || err instanceof KeepError || err instanceof RequirementError || err instanceof CompatibilityError) return err.message;
  if (err instanceof HubError && err.status === 400 && err.code === 'unsupported_version') return tooNew('The hub', HUB_REVISION, err.details.supported);
  if (err instanceof HubError && err.status === 412) return 'The branch moved while Lint was reading it; nothing was written. Run the command again.';
  if (err instanceof HubError) return `The hub answered ${err.status} ${err.code}: ${err.message}`;
  if (err instanceof Error && 'code' in err && String(err.code).startsWith('ERR_PARSE_ARGS')) return `${err.message}\n\n${USAGE}`;
  if (err instanceof Error && /fetch failed|ECONNREFUSED/.test(`${err.message} ${String((err as { cause?: unknown }).cause ?? '')}`)) {
    return `Could not reach the hub: ${err.message}. Is a hub running, and is ARMATURE_HUB_URL (or --hub) its origin?`;
  }
  return err instanceof Error ? err.message : String(err);
}
