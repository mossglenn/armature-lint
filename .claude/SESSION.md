# Lint: where the work stands

The state file (`practice.md` § Sessions): what a session needs today. The log is `HISTORY.md`.

## Current Phase

**After L3, 2026-12-18; `main` at `bc4eb4f`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live.

## What's Next

1. **The migration's in-use check.** *Done 2026-12-16 (comment on `armature-practice` GitHub issue #2).*
2. → GitHub issue #13: a small interface for policy and triage, if the command line proves not enough.
3. **Moving the pin,** when Lint needs a newer route: read Armature's `docs/client-changes.md` since revision 2026-11-30 (the pin's), move `HUB_REVISION` only if Lint cannot run without the new route (`CLAUDE.md`, Build and test), and review the seed snapshot again (`CLAUDE.md`, What not to do).
4. *Done 2026-12-17 (PR #12).*
5. **The `ci/` branch prefix:** `ci/linter` was used for PR #12, a prefix `CLAUDE.md`'s Branches does not list. Add `ci/<topic>` there on Amos's word, in a `docs/` pull request.
6. → GitHub issue #16: turn on `noUncheckedIndexedAccess`.

## Active Decisions

- → GitHub issue #8: whether a rule should flag an objective practiced only in another module's activities.

## Blockers

None.

## Notes for Next Session

**First:** ready are GitHub issue #8, Amos's question, and #16 (What's Next 6); #16 is the recommended start, the flag tried on a branch and its hits counted before anything changes. What's Next 5 waits for his word. Check the `waiting` triggers, none met when last checked on 2026-12-18: GitHub issue #11 (ADR-0093's Status in `mossglenn/armature`), #14 (Armature's GitHub issue #291 closed), and #13 (a search of this repository's issues for a request for an interface).
