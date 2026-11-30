/**
 * Lint's hits and the `DesignFinding`s people keep about them (Armature's lint
 * plan §12). A hit becomes a design record only by a person's act: `keep`
 * writes a finding naming the rule in an `ExternalRef` (`system: Other`,
 * `identifier: armature/lint:<rule>`). A deliberate exception is the same
 * finding with `status: Dismissed` and its `resolutionRationale` (constraint
 * 11), and a hit with a standing dismissal is lowered to `inform`. Every
 * suppression then has an author, a reason and a place on the record. Pure: it
 * reads the snapshot's documents, which the export already carries.
 *
 * Which finding answers which hit, decided 2026-11-30 (Amos), docs/plan.md §2:
 *
 * - **The rule, the subject, the part and the module.** The finding names the
 *   rule in its `ExternalRef`, its `subject` holds the hit's subject, its
 *   `fragmentId` is the hit's (both absent, or equal), and its `regarding` is
 *   the hit's `context` (both absent, or equal), so a dismissal in one module
 *   leaves the same objective's hit in another standing.
 * - **A person's act only.** A finding counts when its `createdBy` names a
 *   registered person, never an agent, and never a record with no author: a
 *   dismissal is a judgment, and a tool's is not one Lint takes as a person's.
 * - **Not under a locked requirement.** A dismissal there is shown but the hit
 *   keeps its action, since only an administrator may pass a locked
 *   requirement, by an override at the merge (ADR-0070 decision 6). The caller
 *   says which applies (`honorDismissed` in the engine's options).
 */
import { asArray, idsIn, indexOf } from './graph.js';
import type { Doc, Hit, Snapshot } from './types.js';

/** The `ExternalRef` identifier that marks a finding as about a Lint rule's hit. */
export const FINDING_REF_PREFIX = 'armature/lint:';

/** The `ExternalRef` a kept finding carries for `rule`. */
export const findingRef = (rule: string) => ({ '@type': 'ExternalRef' as const, system: 'Other' as const, identifier: `${FINDING_REF_PREFIX}${rule}` });

/** The Lint rules a finding names in its external references. */
export function rulesNamedBy(finding: Doc): string[] {
  const rules: string[] = [];
  for (const ref of asArray(finding.externalRefs)) {
    if (!ref || typeof ref !== 'object') continue;
    const { system, identifier } = ref as { system?: unknown; identifier?: unknown };
    if (system === 'Other' && typeof identifier === 'string' && identifier.startsWith(FINDING_REF_PREFIX)) rules.push(identifier.slice(FINDING_REF_PREFIX.length));
  }
  return rules;
}

/** Whether a finding answers a hit of `rule`: the rule, the subject, the part and the module. */
export function answers(finding: Doc, rule: string, hit: Pick<Hit, 'subject' | 'fragmentId' | 'context'>): boolean {
  if (finding['@type'] !== 'DesignFinding' || !rulesNamedBy(finding).includes(rule)) return false;
  if (!idsIn(finding.subject).includes(hit.subject)) return false;
  if ((finding.fragmentId ?? undefined) !== hit.fragmentId) return false;
  return (finding.regarding ?? undefined) === hit.context;
}

/** Every finding about a hit of `rule`, whatever its status or author: what `keep` looks at before writing another. */
export function findingsAbout(snapshot: Snapshot, rule: string, hit: Pick<Hit, 'subject' | 'fragmentId' | 'context'>): Doc[] {
  return (indexOf(snapshot).byType.get('DesignFinding') ?? []).filter((f) => answers(f, rule, hit));
}

/** Whether a record's author is a registered person: a `User` in the snapshot whose `externalId` is not an agent's. */
export function byPerson(snapshot: Snapshot, record: Doc): boolean {
  if (typeof record.createdBy !== 'string') return false;
  const author = indexOf(snapshot).byId.get(record.createdBy);
  return author?.['@type'] === 'User' && typeof author.externalId === 'string' && !author.externalId.startsWith('agent:');
}

/** The standing dismissal of a hit of `rule`: a Dismissed finding a person wrote that answers it, or undefined. The first by id when several stand, so the answer does not depend on the export's order. */
export function dismissalOf(snapshot: Snapshot, rule: string, hit: Pick<Hit, 'subject' | 'fragmentId' | 'context'>): Doc | undefined {
  return findingsAbout(snapshot, rule, hit)
    .filter((f) => f.status === 'Dismissed' && byPerson(snapshot, f))
    .sort((a, b) => a['@id'].localeCompare(b['@id']))[0];
}
