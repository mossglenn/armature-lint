# Lint: where the work stands

The state file (`practice.md` § Sessions): what a session needs today. The log is `HISTORY.md`.

## Current Phase

**After L3, 2026-12-16; `main` at `a30be1e`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7: `check-sync.sh armature-lint` reports `ok`, and the migration's in-use check passed (comment on `armature-practice` GitHub issue #2, 2026-12-16).

## What's Next

1. **The migration's in-use check.** *Done 2026-12-16 (comment on `armature-practice` GitHub issue #2).*
2. **A small interface for policy and triage,** only if the command line proves not enough (Armature's `docs/lint-plan.md` §15).
3. **Moving the pin,** when Lint needs a newer route: read Armature's `docs/client-changes.md` since revision 2026-11-30 (the pin's), move `HUB_REVISION` only if Lint cannot run without the new route (`CLAUDE.md`, Build and test), and review the seed snapshot again (`CLAUDE.md`, What not to do).
4. → GitHub issue #9: a linter in the `check` job.

## Active Decisions

- → GitHub issue #8: whether a rule should flag an objective practiced only in another module's activities.

## Blockers

None.

## Notes for Next Session

**First:** GitHub issue #9, a linter in the `check` job (What's Next 4). Which linter is Amos's choice: start with the options and a recommendation.

- Armature's `SESSION.md` item 55 may give Lint a project's lists of level and kind names (ADR-0080 Q9, ADR-0082 Q7, questions for Amos there). Until they are decided there, nothing to do here.
- Rules about wording ("always" in a wrong option, say) are a candidate for Lint, which knows whether a text is an option, a question or an objective: Armature's `docs/lint-plan.md` §13, note of 2026-12-13 (Armature's PR #252). Not planned.
- Armature's `SESSION.md` item 51 still holds Lint's state; it becomes a pointer to this file at Armature's step of the migration.
