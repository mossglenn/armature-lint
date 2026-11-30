/**
 * The engine: every rule in the catalog over one snapshot, under a policy, for
 * one event. Pure: no I/O, no clock, the same result for the same snapshot.
 *
 * Since L3 a hit with a standing dismissal (a Dismissed `DesignFinding` a
 * person wrote about it; `findings.ts`) counts as `inform`, unless the caller
 * says dismissals are not honored, as under a locked requirement. Either way
 * the hit names the finding, so a reader sees why it is quiet or that its
 * dismissal was set aside.
 */
import { dismissalOf } from './findings.js';
import { actionFor, EMPTY_POLICY, type Policy } from './policy.js';
import { RULES } from './rules/index.js';
import type { Counts, LintEvent, LintResult, ResolvedHit, Rule, RuleOutcome, Snapshot } from './types.js';

export interface LintOptions {
  event?: LintEvent;
  policy?: Policy;
  /** The rules to run; the whole catalog by default. Tests pass one. */
  rules?: readonly Rule[];
  /** Whether a standing dismissal lowers a hit to `inform`: yes by default, no under a locked requirement (docs/plan.md §2). */
  honorDismissed?: boolean;
}

export function lint(snapshot: Snapshot, options: LintOptions = {}): LintResult {
  const event = options.event ?? 'commit';
  const policy = options.policy ?? EMPTY_POLICY;
  const honor = options.honorDismissed ?? true;
  const outcomes: RuleOutcome[] = [];
  const hits: ResolvedHit[] = [];
  for (const rule of options.rules ?? RULES) {
    const action = actionFor(policy, rule, event);
    if (action === 'off') {
      outcomes.push({ rule: rule.id, action, ran: false, skipped: 'off', hits: 0 });
      continue;
    }
    if (rule.needs === 'base' && !snapshot.base) {
      outcomes.push({ rule: rule.id, action, ran: false, skipped: 'no merge target named (--base)', hits: 0 });
      continue;
    }
    if (rule.needs === 'prerequisites' && !snapshot.prerequisites) {
      outcomes.push({ rule: rule.id, action, ran: false, skipped: snapshot.prerequisitesUnavailable ?? 'the prerequisite walk was not read', hits: 0 });
      continue;
    }
    const found = rule.evaluate(snapshot);
    outcomes.push({ rule: rule.id, action, ran: true, hits: found.length });
    for (const hit of found) {
      const dismissal = dismissalOf(snapshot, rule.id, hit);
      if (!dismissal) {
        hits.push({ rule: rule.id, action, ...hit });
        continue;
      }
      hits.push({
        rule: rule.id,
        action: honor ? 'inform' : action,
        ...hit,
        dismissed: { finding: dismissal['@id'], policyAction: action, honored: honor },
      });
    }
  }
  const counts: Counts = { require: 0, warn: 0, inform: 0 };
  const dismissed = { honored: 0, notHonored: 0 };
  for (const hit of hits) {
    counts[hit.action]++;
    if (hit.dismissed) dismissed[hit.dismissed.honored ? 'honored' : 'notHonored']++;
  }
  const conclusion = counts.require ? 'fail' : 'pass';
  return {
    commit: snapshot.commit,
    ...(snapshot.branch ? { branch: snapshot.branch } : {}),
    event,
    conclusion,
    counts,
    dismissed,
    summary: summarize(counts, dismissed),
    rules: outcomes,
    hits,
  };
}

/**
 * "2 required, 5 warnings, 11 for information", or "Nothing flagged"; with
 * dismissals, "…, 2 dismissed" or "…, 2 dismissals not honored under a locked
 * requirement".
 */
export function summarize(counts: Counts, dismissed: LintResult['dismissed'] = { honored: 0, notHonored: 0 }): string {
  const parts = [
    counts.require && `${counts.require} required`,
    counts.warn && `${counts.warn} ${counts.warn === 1 ? 'warning' : 'warnings'}`,
    counts.inform && `${counts.inform} for information`,
  ].filter(Boolean);
  if (!parts.length) return 'Nothing flagged';
  if (dismissed.honored) parts.push(`${dismissed.honored} of them dismissed`);
  if (dismissed.notHonored) parts.push(`${dismissed.notHonored} ${dismissed.notHonored === 1 ? 'dismissal' : 'dismissals'} not honored under a locked requirement`);
  return parts.join(', ');
}
