/**
 * A result as text for a terminal. Hits are grouped by rule, in catalog order,
 * strongest action first within the result; never by author (ADR-0021). A
 * dismissed hit says which finding dismissed it, and whether the dismissal was
 * honored.
 */
import type { LintResult, ResolvedHit } from './types.js';

const MARK: Record<ResolvedHit['action'], string> = { require: 'REQUIRE', warn: 'warn   ', inform: 'inform ' };
const ORDER: ResolvedHit['action'][] = ['require', 'warn', 'inform'];

export function formatResult(result: LintResult, options: { verbose?: boolean } = {}): string {
  const lines: string[] = [];
  const where = result.branch ? `${result.branch} at ${result.commit}` : result.commit;
  lines.push(`armature-lint: ${where}, as a ${result.event}`);
  lines.push('');
  const sorted = [...result.hits].sort((a, b) => ORDER.indexOf(a.action) - ORDER.indexOf(b.action));
  let group = '';
  for (const hit of sorted) {
    // A rule's hits can differ in action once some are dismissed, so a group is a rule at one action.
    if (`${hit.action} ${hit.rule}` !== group) {
      if (group) lines.push('');
      group = `${hit.action} ${hit.rule}`;
      lines.push(`${MARK[hit.action]} ${hit.rule}`);
    }
    lines.push(`          ${hit.message}`);
    if (hit.dismissed) {
      lines.push(
        hit.dismissed.honored
          ? `          Dismissed by ${hit.dismissed.finding} (${hit.dismissed.policyAction} otherwise).`
          : `          Dismissed by ${hit.dismissed.finding}, not honored: the requirement is locked.`
      );
    }
    if (options.verbose) lines.push(`          ${[hit.subject, hit.fragmentId && `#${hit.fragmentId}`, hit.context && `in ${hit.context}`].filter(Boolean).join(' ')}`);
  }
  if (sorted.length) lines.push('');
  const skipped = result.rules.filter((r) => r.skipped && r.skipped !== 'off');
  for (const r of skipped) lines.push(`Not run: ${r.rule} (${r.skipped}).`);
  if (skipped.length) lines.push('');
  lines.push(`${result.conclusion === 'fail' ? 'FAIL' : 'pass'}: ${result.summary}.`);
  return lines.join('\n');
}
