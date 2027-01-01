/**
 * Lint's requirements on a hub (L3): what they ask, and writing them.
 *
 * **No layering into one run** (decided 2026-11-30, Amos; docs/plan.md §2).
 * The hub's merge gate judges each applicable requirement by itself, by a run
 * under that requirement's own `paramsHash` (ADR-0070 decision 6), so a run is
 * made from its own requirement's `params` over the rules' defaults and from
 * nothing else: a verdict that also depended on another requirement's
 * `params` would outlive a change to them under an unchanged hash. A locked
 * floor is enforced because it has a run of its own; a branch cannot loosen
 * it. What remains of the plan's `effective()` is this read: for a merge (or a
 * push), every Lint requirement that applies, each rule's action under each,
 * and the strictest among the Required ones, which is what the gate will hold
 * a hit to.
 *
 * **Writing** is `requirement set` and `requirement revoke`, with the person's
 * own credential: a `CheckRequirement` on `main` through the document routes,
 * which the hub authorizes by ADR-0070 decision 5's table (a maintainer of the
 * target, an administrator for `locked`). Its identifier is a Hash over
 * `check`, `branch` and `fromPrefix`, so writing the same three again replaces
 * it; a requirement is never deleted, only revoked with a reason. Lint writes
 * only Lint's checks (`lint` or `lint/…`), checks the `params` are a Lint
 * policy before sending them, and never writes `checks.json`: a person's
 * requirements are the desktop program's to write, so that a tool on loopback
 * cannot relax its owner's gate (ADR-0070 decision 8).
 */
import { HubError, type ArmatureClient, type RequirementsResult } from '@armatureproject/client';
import { actionFor, parsePolicy } from './policy.js';
import { isLintCheck } from './report.js';
import { regressed } from './rules/coverage.js';
import { RULES } from './rules/index.js';
import { ACTIONS, type Action, type LintEvent } from './types.js';

type Applicable = RequirementsResult['requirements'][number];
type Personal = NonNullable<RequirementsResult['personal']>[number];

export interface ApplicableRequirement {
  /** The record's id; absent for a personal requirement, which is a file. */
  id?: string;
  check: string;
  /** A short name for a column: the check, with its source prefix when two share a name. */
  label: string;
  level: 'Required' | 'Advisory';
  locked: boolean;
  personal: boolean;
  paramsHash: string;
  /** Whether a dismissal lowers a hit under it: not when locked. */
  honorsDismissals: boolean;
  /** Why its `params` are not a Lint policy, when they are not: the gate then reads an `error` run. */
  invalid?: string;
}

export interface RuleUnderRequirements {
  rule: string;
  /** The action under each requirement, by its label; `error` where its params are not a policy. */
  actions: Record<string, Action | 'error'>;
  /** The strictest action among the Required requirements, which the gate holds a hit to; `off` when none is Required. */
  gate: Action;
  /** The Required requirements that set it. */
  setBy: string[];
}

export interface Explanation {
  target: string;
  from?: string;
  event: LintEvent;
  requirements: ApplicableRequirement[];
  rules: RuleUnderRequirements[];
}

/** Every Lint requirement that applies to a merge into `target` (from `from`), and each rule's action under each. */
export async function explain(client: ArmatureClient, options: { target: string; from?: string; event: LintEvent }): Promise<Explanation> {
  const answer = (await client.checks.requirements({ target: options.target, ...(options.from ? { from: options.from } : {}) })).data;
  const listed: Array<{ r: Applicable | Personal; personal: boolean }> = [
    ...answer.requirements.map((r) => ({ r, personal: false })),
    ...(answer.personal ?? []).map((r) => ({ r, personal: true })),
  ].filter(({ r }) => isLintCheck(r.check) && r.status === 'Active');

  const names = listed.map(({ r }) => r.check);
  const requirements: ApplicableRequirement[] = listed.map(({ r, personal }) => {
    const locked = 'locked' in r && r.locked === true;
    const prefix = 'fromPrefix' in r ? r.fromPrefix : undefined;
    let invalid: string | undefined;
    try {
      parsePolicy(r.params);
    } catch (err) {
      invalid = err instanceof Error ? err.message : String(err);
    }
    return {
      ...('@id' in r && r['@id'] ? { id: r['@id'] } : {}),
      check: r.check,
      label: names.filter((n) => n === r.check).length > 1 ? `${r.check}${personal ? ' (personal)' : prefix ? ` from ${prefix}…` : ''}` : r.check,
      level: r.level,
      locked,
      personal,
      paramsHash: r.paramsHash,
      honorsDismissals: !locked,
      ...(invalid ? { invalid } : {}),
    };
  });

  const policies = listed.map(({ r }) => {
    try {
      return parsePolicy(r.params).policy;
    } catch {
      return undefined;
    }
  });
  const rules = RULES.map((rule) => {
    const actions: Record<string, Action | 'error'> = {};
    let gate: Action = 'off';
    let setBy: string[] = [];
    requirements.forEach((req, i) => {
      const policy = policies[i];
      const action = policy ? actionFor(policy, rule, options.event) : 'error';
      actions[req.label] = action;
      if (req.level !== 'Required' || action === 'error') return;
      const rank = ACTIONS.indexOf(action);
      if (rank > ACTIONS.indexOf(gate)) {
        gate = action;
        setBy = [req.label];
      } else if (rank === ACTIONS.indexOf(gate) && action !== 'off') setBy.push(req.label);
    });
    return { rule: rule.id, actions, gate, setBy };
  });
  return { target: answer.target, ...(answer.from ? { from: answer.from } : {}), event: options.event, requirements, rules };
}

/** The explanation as text for a terminal. */
export function formatExplanation(e: Explanation): string {
  const lines = [`armature-lint requirements: ${e.event === 'push' ? 'pushes of' : 'merges into'} ${e.target}${e.from ? ` from ${e.from}` : ''}, as a ${e.event}`, ''];
  if (!e.requirements.length) {
    lines.push('No Lint requirement applies: runs here count toward nothing, and nothing is refused.');
    return lines.join('\n');
  }
  for (const r of e.requirements) {
    const traits = [r.level, r.locked && 'locked', r.personal && 'personal', !r.honorsDismissals && 'dismissals not honored'].filter(Boolean).join(', ');
    lines.push(`  ${r.label.padEnd(24)} ${traits}${r.id ? `  ${r.id}` : ''}`);
    if (r.invalid) lines.push(`  ${''.padEnd(24)} Its params are not a Lint policy, so its run is an error: ${r.invalid}`);
  }
  lines.push('');
  const width = Math.max(10, ...e.requirements.map((r) => r.label.length + 2));
  lines.push(`${'Rule'.padEnd(35)}${e.requirements.map((r) => r.label.padEnd(width)).join('')}Gate`);
  for (const rule of e.rules) {
    const gate = rule.gate === 'off' ? 'off' : `${rule.gate}${rule.setBy.length ? ` (${rule.setBy.join(', ')})` : ''}`;
    lines.push(`${rule.rule.padEnd(35)}${e.requirements.map((r) => String(rule.actions[r.label]).padEnd(width)).join('')}${gate}`);
  }
  lines.push('', 'Each requirement is its own run, and each Required one must pass; the gate column is the strictest of them. Advisory ones never refuse.');
  return lines.join('\n');
}

export interface SetOptions {
  check: string;
  /** The merge target; absent means main. */
  branch?: string;
  fromPrefix?: string;
  level: 'Required' | 'Advisory';
  locked: boolean;
  /** The policy, as written: what the requirement's `params` carry. */
  params: unknown;
  /** The agent whose runs count: its `externalId` (`agent:lint/service`) or `User/<id>`. */
  reporter: string;
  rationale: string;
}

export class RequirementError extends Error {}

/** Writes a Lint requirement on `main`; returns its id, the commit and the policy's warnings. */
export async function setRequirement(client: ArmatureClient, options: SetOptions): Promise<{ id: string; commit: string; warnings: string[] }> {
  if (!isLintCheck(options.check)) throw new RequirementError(`"${options.check}" is not a Lint check; Lint writes only checks named lint or lint/<name>.`);
  if (!options.rationale.trim()) throw new RequirementError('A requirement needs its reason: --rationale "<why this check must pass>".');
  if (options.params === null || options.params === undefined) throw new RequirementError('A requirement needs its params: --policy FILE.');
  const { policy, warnings } = parsePolicy(options.params);
  await refuseWorkspace(client);
  if (actionFor(policy, regressed, 'merge') !== 'off') warnings.push(...(await sharedRuns(client, options)));
  const reporter = await reporterId(client, options.reporter);
  const written = await client.documents.batch({
    branch: 'main',
    message: `${options.level === 'Required' ? 'Require' : 'Advise'} ${options.check} of merges ${options.locked ? 'into every branch' : `into ${options.branch ?? 'main'}`}${options.fromPrefix ? ` from ${options.fromPrefix}…` : ''}`,
    documents: [
      {
        '@type': 'CheckRequirement',
        check: options.check,
        ...(options.branch ? { branch: options.branch } : {}),
        ...(options.fromPrefix ? { fromPrefix: options.fromPrefix } : {}),
        reporter,
        level: options.level,
        locked: options.locked,
        params: options.params,
        status: 'Active',
        rationale: options.rationale.trim(),
      },
    ],
  });
  return { id: written.data.ids[0]!, commit: written.data.commit, warnings };
}

/**
 * Requirements that would share this one's runs while judging another target.
 * Two Active requirements with the same check and the same `params` have one
 * `paramsHash`, so one run at a head answers both; `coverage.regressed` in it
 * was judged against one target's coverage, and a merge into the other can
 * pass while regressing it. Said, not refused (decided 2026-12-01,
 * docs/plan.md §2, decision 19): a distinct check name gives each its own run.
 */
async function sharedRuns(client: ArmatureClient, options: SetOptions): Promise<string[]> {
  const records = (await client.documents.list('CheckRequirement', { branch: 'main', filter: { check: options.check, status: 'Active' } })).data;
  const target = (r: { branch?: string | null; locked?: boolean }) => (r.locked ? 'every branch' : (r.branch ?? 'main'));
  const mine = target(options);
  return records
    .filter((r) => target(r) !== mine && canonical(r.params) === canonical(options.params))
    .map(
      (r) =>
        `${r['@id']} also runs ${options.check} with the same policy, for merges into ${target(r)}: one run at a head answers both, so coverage.regressed is judged against one target only. Give this requirement its own check name (for example ${options.check === 'lint' ? 'lint' : options.check}/${(options.branch ?? 'main').replace(/[^A-Za-z0-9-]/g, '-')}) to judge each target by itself.`
    );
}

/** JSON with object keys sorted, so two policies written in different orders compare equal. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b))) : v
  );
}

/** Revokes the Lint requirement named by its check, branch and source prefix, with a reason; never deletes it. */
export async function revokeRequirement(
  client: ArmatureClient,
  options: { check: string; branch?: string; fromPrefix?: string; rationale: string }
): Promise<{ id: string; commit: string }> {
  if (!isLintCheck(options.check)) throw new RequirementError(`"${options.check}" is not a Lint check; Lint revokes only checks named lint or lint/<name>.`);
  if (!options.rationale.trim()) throw new RequirementError('A revocation needs its reason: --rationale "<why this check is no longer required>".');
  await refuseWorkspace(client);
  const records = (await client.documents.list('CheckRequirement', { branch: 'main', filter: { check: options.check } })).data;
  const found = records.find((r) => (r.branch ?? undefined) === options.branch && (r.fromPrefix ?? undefined) === options.fromPrefix);
  const which = `${options.check} for merges into ${options.branch ?? 'main'}${options.fromPrefix ? ` from ${options.fromPrefix}…` : ''}`;
  if (!found) throw new RequirementError(`No requirement ${which} is on main.`);
  if (found.status === 'Revoked') throw new RequirementError(`${found['@id']} (${which}) is already revoked.`);
  const { '@id': _id, ...rest } = found;
  const written = await client.documents.batch({
    branch: 'main',
    message: `Revoke ${which}`,
    documents: [{ ...rest, '@type': 'CheckRequirement', status: 'Revoked', rationale: options.rationale.trim() }],
  });
  return { id: written.data.ids[0] ?? found['@id'], commit: written.data.commit };
}

/** A workspace hub holds no requirement of its own: its `main` is the remote's mirror, and a person's are a file. */
async function refuseWorkspace(client: ArmatureClient): Promise<void> {
  if ((await client.discover()).data.role === 'workspace') {
    throw new RequirementError(
      "This is a workspace hub. Your own requirements are set in the desktop program's Settings, never by a tool; a requirement of merges on the remote is written there, with --hub naming it."
    );
  }
}

/** `User/<id>` as given, or the registered agent whose `externalId` it is. */
async function reporterId(client: ArmatureClient, reporter: string): Promise<string> {
  if (reporter.startsWith('User/')) return reporter;
  if (!reporter.startsWith('agent:')) throw new RequirementError(`The reporter is an agent: give its externalId (agent:<name>) or its User/<id>, not "${reporter}".`);
  let agents;
  try {
    agents = (await client.users.list({ kind: 'agent' })).data;
  } catch (err) {
    if (err instanceof HubError) throw new RequirementError(`The hub would not list its agents (${err.status} ${err.code}); give the reporter as User/<id>.`);
    throw err;
  }
  const agent = agents.find((u) => u.externalId === reporter);
  if (!agent) throw new RequirementError(`No agent ${reporter} is registered on this hub; an administrator registers it first (POST /api/v1/users, the README's "Beside a remote").`);
  return agent['@id'];
}
