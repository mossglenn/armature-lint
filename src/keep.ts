/**
 * `armature-lint keep`: a hit made a design record by a person's act (Armature's
 * lint plan §12). The hit is named by its rule and record, as `run --verbose`
 * prints them; `keep` lints the branch's head again with that rule alone,
 * refuses when the hit is not there, and writes one `DesignFinding` as whoever
 * the client's identity resolves to:
 *
 *   finding     the hit's message
 *   subject     the hit's subject; `regarding` its context (a module), `fragmentId` its part
 *   status      Open, or Dismissed with `--dismiss <reason>` as its resolutionRationale
 *   asOf        the commit linted
 *   externalRefs  { system: Other, identifier: armature/lint:<rule> }
 *
 * The write names the commit linted in `If-Match`, so a branch that moved in
 * between is 412 and nothing is written: the finding is never about a state
 * other than the one that showed the hit. A hit that already has an Open or a
 * Dismissed finding is refused, naming it; an Addressed one does not stand in
 * the way, since the hit came back after it was addressed.
 *
 * Decided 2026-11-30 (Amos), docs/plan.md §2: by rule and record, not an
 * interactive triage, so it scripts and tests plainly.
 */
import type { ArmatureClient, AtRef } from '@armature/client';
import { findingRef, findingsAbout } from './findings.js';
import { labelOf } from './graph.js';
import { loadSnapshot } from './load.js';
import { ruleById } from './rules/index.js';
import type { Hit } from './types.js';

export interface KeepOptions {
  rule: string;
  subject: string;
  fragmentId?: string;
  /** The module, for a hit that names one; needed only when the subject has hits in several. */
  context?: string;
  branch: string;
  /** The merge target, for `coverage.regressed`. */
  base?: AtRef;
  /** Write the finding Dismissed with this reason, so the hit is lowered from then on. */
  dismiss?: string;
}

export type KeepOutcome =
  | { kept: true; finding: string; commit: string; status: 'Open' | 'Dismissed'; hit: Hit; at: string }
  | { kept: false; reason: string };

/** A refusal that is the caller's to fix: an unknown rule, a hit named ambiguously. */
export class KeepError extends Error {}

export async function keep(client: ArmatureClient, options: KeepOptions): Promise<KeepOutcome> {
  const rule = ruleById(options.rule);
  if (!rule) throw new KeepError(`There is no rule "${options.rule}"; armature-lint rules lists them.`);
  if (rule.needs === 'base' && !options.base) throw new KeepError(`${rule.id} compares with a merge target; name it with --base.`);
  if (options.dismiss !== undefined && !options.dismiss.trim()) throw new KeepError('A dismissal needs its reason: --dismiss "<why this is not a problem>".');

  const snapshot = await loadSnapshot(client, { branch: options.branch, ...(options.base ? { base: options.base } : {}) });
  const where = `${options.branch} at ${snapshot.commit}`;
  const ofSubject = rule.evaluate(snapshot).filter((h) => h.subject === options.subject);
  const matching = ofSubject.filter(
    (h) => (options.fragmentId === undefined || h.fragmentId === options.fragmentId) && (options.context === undefined || h.context === options.context)
  );
  if (!matching.length) {
    const others = ofSubject.map(place).filter(Boolean);
    return {
      kept: false,
      reason: `${rule.id} flags nothing on ${options.subject}${describe(options)} at ${where}${others.length ? `; it does ${others.join(', ')}` : ''}.`,
    };
  }
  if (matching.length > 1) {
    throw new KeepError(`${rule.id} flags ${options.subject} more than once at ${where}: ${matching.map(place).join(', ')}. Name one with --context or --fragment.`);
  }
  const hit = matching[0]!;
  const standing = findingsAbout(snapshot, rule.id, hit).filter((f) => f.status !== 'Addressed');
  if (standing.length) {
    return { kept: false, reason: `${standing.map((f) => `${f['@id']} (${String(f.status)})`).join(', ')} already stands for this hit at ${where}.` };
  }

  const status = options.dismiss === undefined ? 'Open' : 'Dismissed';
  const written = await client.documents.batch({
    branch: options.branch,
    ifMatch: snapshot.commit,
    message: `${status === 'Open' ? 'Keep' : 'Dismiss'} Lint's ${rule.id} on ${labelOf(snapshot, hit.subject)}${hit.context ? ` in ${labelOf(snapshot, hit.context)}` : ''}`,
    documents: [
      {
        '@type': 'DesignFinding',
        label: `Lint ${rule.id}: ${labelOf(snapshot, hit.subject)}`,
        finding: hit.message,
        subject: [hit.subject],
        ...(hit.context ? { regarding: hit.context } : {}),
        ...(hit.fragmentId ? { fragmentId: hit.fragmentId } : {}),
        status,
        ...(options.dismiss !== undefined ? { resolutionRationale: options.dismiss.trim() } : {}),
        asOf: snapshot.commit,
        externalRefs: [findingRef(rule.id)],
      },
    ],
  });
  return { kept: true, finding: written.data.ids[0]!, commit: written.data.commit, status, hit, at: where };
}

/** " in Module/m", " #stem", or both: where a hit is, beside its subject. */
function place(hit: Hit): string {
  return [hit.context && `in ${hit.context}`, hit.fragmentId && `#${hit.fragmentId}`].filter(Boolean).join(' ');
}

function describe(options: KeepOptions): string {
  const named = place({ subject: options.subject, message: '', ...(options.context ? { context: options.context } : {}), ...(options.fragmentId ? { fragmentId: options.fragmentId } : {}) });
  return named ? ` ${named}` : '';
}
