# Lint: where the work stands

The state file (`practice.md` § Sessions): what a session needs today. The log is `HISTORY.md`.

## Current Phase

**After L3, 2026-12-16; `main` at `3b0cb1a`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo moves onto the shared practice in this step: `CLAUDE.md`, these two files, the issue templates, `SECURITY.md` and the `waiting` label (GitHub issue #2 in `armature-practice`; its table is `migration/armature-lint.md` there).

## What's Next

1. **The migration's in-use check:** after this step's pull request merges, set this checkout's two import flags in `~/.claude.json` (decided 2026-12-16, D8 of the table), then a new session here answers the rules from its instructions. Then the comment and the box on GitHub issue #2 in `armature-practice`. Expires when the box is ticked.
2. **A small interface for policy and triage,** only if the command line proves not enough (Armature's `docs/lint-plan.md` §15).
3. **Moving the pin,** when Lint needs a newer route: read Armature's `docs/client-changes.md` since revision 2026-11-30 (the pin's), move `HUB_REVISION` only if Lint cannot run without the new route (`CLAUDE.md`, Build and test), and review the seed snapshot again (`CLAUDE.md`, What not to do).

## Active Decisions

- **Whether a rule should flag an objective declared in one module and practiced only by another module's activities.** Since decision 17 (`docs/plan.md` §2) no rule says it; raised in the review of 2026-12-01 and open.

## Blockers

None.

## Notes for Next Session

**First:** the in-use check (What's Next 1).

- Armature's `SESSION.md` item 55 may give Lint a project's lists of level and kind names (ADR-0080 Q9, ADR-0082 Q7, questions for Amos there). Until they are decided there, nothing to do here.
- Rules about wording ("always" in a wrong option, say) are a candidate for Lint, which knows whether a text is an option, a question or an objective: Armature's `docs/lint-plan.md` §13, note of 2026-12-13 (Armature's PR #252). Not planned.
- Armature's `SESSION.md` item 51 still holds Lint's state; it becomes a pointer to this file at Armature's step of the migration.
