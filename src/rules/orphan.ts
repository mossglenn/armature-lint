/**
 * `orphan.unreferenced`: an artifact the design does not use, nothing but
 * commentary referencing it. Computed over the snapshot in one pass, from
 * every reference field of every document, rather than one impact read per
 * record.
 *
 * It is not the impact read's question. The impact read answers what a change
 * would touch, and a note about a record is touched; this rule asks whether
 * the design uses the record, and a record that is only written about is not
 * used. So a reference from a record that is *about* something (a
 * `DesignNote`, a `DesignFinding`, an `Attestation`, a `LearningMetric`'s
 * `subject`) does not count (decided 2026-12-01, docs/plan.md §2, decision
 * 16). A metric's `derivedFrom` still counts: its dataset is provenance the
 * metric rests on, not a remark about it. Counting it made the rule erase its own hit: `keep` writes a finding
 * whose `subject` is the orphan, so keeping or dismissing the hit made the
 * orphan referenced, and a dismissal passed even a locked requirement.
 *
 * Some artifacts are referenced by nothing by design, and are left out: a
 * `Course` is the root; a `DesignNote`, a `DesignFinding` and a
 * `LearningMetric` point at what they are about and are pointed at by nothing.
 * Relationship documents (junctions, attestations) are never referenced either,
 * and are not artifacts.
 */
import { categoryOf, indexOf, labelOf } from '../graph.js';
import type { Doc, Hit, Rule } from '../types.js';

export const UNREFERENCED_BY_DESIGN = new Set(['Course', 'DesignNote', 'DesignFinding', 'LearningMetric']);

/** Records about another record: every reference they hold is commentary, not use. */
export const COMMENTARY = new Set(['DesignNote', 'DesignFinding', 'Attestation']);

/** Whether a reference is commentary: any of a note's, a finding's or an attestation's, and a metric's `subject`. */
const isCommentary = (from: Doc | undefined, field: string): boolean =>
  COMMENTARY.has(from?.['@type'] ?? '') || (from?.['@type'] === 'LearningMetric' && field === 'subject');

export const unreferenced: Rule = {
  id: 'orphan.unreferenced',
  scope: 'graph',
  summary: 'An artifact the design does not use: an objective no one declares, an item placed nowhere, an activity in no module; notes, findings, attestations and metrics about it do not count.',
  defaults: { commit: 'off', push: 'inform', merge: 'inform' },
  evaluate(snapshot) {
    const { referrers, byId } = indexOf(snapshot);
    const hits: Hit[] = [];
    for (const doc of snapshot.documents) {
      const type = doc['@type'];
      if (categoryOf(type) !== 'artifact' || UNREFERENCED_BY_DESIGN.has(type)) continue;
      const others = (referrers.get(doc['@id']) ?? []).filter((r) => r.from !== doc['@id'] && !isCommentary(byId.get(r.from), r.field));
      if (others.length) continue;
      hits.push({ subject: doc['@id'], message: `Nothing in the design references ${labelOf(snapshot, doc['@id'])} (${type}).` });
    }
    return hits;
  },
};
