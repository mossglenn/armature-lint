# Lint: where the work stands

The state file (`practice.md` § Sessions): what a session needs today. The log is `HISTORY.md`.

## Current Phase

**After L3, 2026-12-16; `main` at `20d87d7`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7, and `check-sync.sh armature-lint` reports `ok`; the migration's in-use check is left (What's Next 1).

## What's Next

1. **The migration's in-use check** (GitHub issue #2 in `armature-practice`). First confirm both import flags for this checkout are still `true` in `~/.claude.json` (set 2026-12-16; the session that set them may have written the file again), and that `practice.md` and `hub-client.md` are in the session's instructions. Then answer from them: how a pull request merges, which database and ports the real-hub tests use and why `CI=true`, what stays out of a public repo's issues. If it passes: a comment on GitHub issue #2 naming PR #7 here and `armature-practice` PR #6, and that Armature's `SESSION.md` item 51 says "its PRs #2 to #5" where L1 was PR #1; then tick the first box if MCP and A4L are done, else say Lint is. Expires when the comment is posted.
2. **A small interface for policy and triage,** only if the command line proves not enough (Armature's `docs/lint-plan.md` §15).
3. **Moving the pin,** when Lint needs a newer route: read Armature's `docs/client-changes.md` since revision 2026-11-30 (the pin's), move `HUB_REVISION` only if Lint cannot run without the new route (`CLAUDE.md`, Build and test), and review the seed snapshot again (`CLAUDE.md`, What not to do).
4. → GitHub issue #9: a linter in the `check` job.

## Active Decisions

- → GitHub issue #8: whether a rule should flag an objective practiced only in another module's activities.

## Blockers

None.

## Notes for Next Session

**First:** the in-use check (What's Next 1).

- Armature's `SESSION.md` item 55 may give Lint a project's lists of level and kind names (ADR-0080 Q9, ADR-0082 Q7, questions for Amos there). Until they are decided there, nothing to do here.
- Rules about wording ("always" in a wrong option, say) are a candidate for Lint, which knows whether a text is an option, a question or an objective: Armature's `docs/lint-plan.md` §13, note of 2026-12-13 (Armature's PR #252). Not planned.
- Armature's `SESSION.md` item 51 still holds Lint's state; it becomes a pointer to this file at Armature's step of the migration.
