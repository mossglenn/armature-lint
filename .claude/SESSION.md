# Lint: where the work stands

The state file (`practice.md` § Sessions): what a session needs today. The log is `HISTORY.md`.

## Current Phase

**After L3, 2026-12-23; `main` at `2e55d84`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`).

## What's Next

1. **The migration's in-use check.** *Done 2026-12-16 (comment on `armature-practice` GitHub issue #2).*
2. → GitHub issue #13: a small interface for policy and triage, if the command line proves not enough.
3. **Moving the pin,** when Lint needs a newer route: read Armature's `docs/client-changes.md` since revision 2026-11-30 (the pin's), move `HUB_REVISION` only if Lint cannot run without the new route (`CLAUDE.md`, Build and test), and review the seed snapshot again (`CLAUDE.md`, What not to do).
4. *Done 2026-12-17 (PR #12).*
5. **The `ci/` branch prefix:** `ci/linter` was used for PR #12, a prefix `CLAUDE.md`'s Branches does not list. Add `ci/<topic>` there on Amos's word, in a `docs/` pull request, and `'ci/?*'` to `scripts/session-start.sh`'s branch globs with it.
6. → GitHub issue #16: turn on `noUncheckedIndexedAccess`.
7. **The log into `.claude/history/`,** one file per session (`practice.md` § Sessions): a `docs/` pull request that repoints `CLAUDE.md`'s three mentions of `HISTORY.md`, and its `.claude/` map line, whose "skill's link" is now the personal link in `~/.claude/skills` (`tooling.md`, § Orca); the next close then adds the folder's `README.md` and `HISTORY.md`'s archive banner. Until then the close prepends to `HISTORY.md`.

## Active Decisions

- → GitHub issue #8: whether a rule should flag an objective practiced only in another module's activities.

## Blockers

None.

## Notes for Next Session

**First:** Amos sets armature-lint's Project Settings → Worktree hooks → Advanced → Command source to "orca.yaml only" and approves the setup script (`tooling.md`, § Orca), if not done since 2026-12-23. Ready are GitHub issue #16 (What's Next 6), the recommended start, the flag tried on a branch and its hits counted before anything changes; #8, Amos's question; and the release and Armature 0.4 issues, #17 to #27. What's Next 5 and 7 wait for his word. Check the `waiting` triggers, none met when last checked on 2026-12-23: GitHub issue #11 (ADR-0093's Status in `mossglenn/armature`), #14 (Armature's GitHub issue #291 closed), and #13 (a search of this repository's issues for a request for an interface). The worktree `orca-workspace-uupdate`'s branch, `docs/orca-worktree-setup`, is merged: its next session resets it onto `main`.
