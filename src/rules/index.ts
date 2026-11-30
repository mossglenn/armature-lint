/**
 * The catalog: the thirteen rules of the lint plan's §13. The three
 * prerequisite rules (`prereq.*`) read the hub's path read (Armature's
 * ADR-0074, revision 2026-11-30), as decided on 2026-11-22 so that Lint stays
 * a client that read is tested against; against an older hub they are not run.
 */
import type { Rule } from '../types.js';
import { bloomGap, triangleIncomplete, untargetedObjective } from './alignment.js';
import { overAssessed, regressed, uncovered } from './coverage.js';
import { assessedBeforePracticed } from './order.js';
import { assessedBeforeTaught, bloomDescends, cycle } from './prereq.js';
import { unreferenced } from './orphan.js';
import { agentUnattested, selfAttestedOnly } from './review.js';

export const RULES: readonly Rule[] = [
  uncovered,
  overAssessed,
  regressed,
  bloomGap,
  untargetedObjective,
  triangleIncomplete,
  assessedBeforePracticed,
  cycle,
  assessedBeforeTaught,
  bloomDescends,
  selfAttestedOnly,
  agentUnattested,
  unreferenced,
];

export const RULE_IDS = RULES.map((r) => r.id);

export function ruleById(id: string): Rule | undefined {
  return RULES.find((r) => r.id === id);
}
