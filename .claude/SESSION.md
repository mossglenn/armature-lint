# Lint: where the work stands

The state file (`practice.md` § Sessions): what a session needs today. The log is `HISTORY.md`.

## Current Phase

**0.1.0 released; 2026-12-31, `main` at `deec9e7`.** Lint 0.1.0 is published (the tag `v0.1.0` at `21ed446`; GitHub issue #17 and the milestone `lint 0.1.0` closed, Shipped in the project): one file, `armature-lint.mjs`, with `serve`'s `compose.yml` and `SHA256SUMS`, working with Armature 0.3.0 or later, before 0.4.0 (`docs/plan.md` §1; §2, decisions 21 and 22: no npm, `serve` as the released file in the official Node image). L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). `@armature/client` and `@armature/types` are pinned at Armature `79fa30b`, the tag `v0.3.0` (PR #29). Lint says which Armature it works with and stops at a hub it does not fit before every command (PR #30, `src/compat.ts`), and type-checks with `noUncheckedIndexedAccess` (PR #31). A tag `v<version>` drafts a release and a person publishes it (PR #32, `release.yml`), and the workflows' actions target Node.js 24, a rehearsal tag having tested `release.yml` on them (PR #38, GitHub issue #36). This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`). Lint 0.2.0 (GitHub issue #18), Lint on Armature 0.4, is in Now, blocked by Armature 0.4.0's release (Armature's GitHub issue #361).

## What's Next

1. **The migration's in-use check.** *Done 2026-12-16 (comment on `armature-practice` GitHub issue #2).*
2. → GitHub issue #13: a small interface for policy and triage, if the command line proves not enough.
3. **Moving the pin,** when Lint needs a newer route: read Armature's `docs/client-changes.md` since revision 2026-12-23 (Armature 0.3.0, the pin's; once PR #39 merges, since the toolkit notice of 2026-12-31, the pin `97ed1a5`), move `HUB_REVISION` only if Lint cannot run without the new route (`CLAUDE.md`, Build and test), and review the seed snapshot again (`CLAUDE.md`, What not to do).
4. *Done 2026-12-17 (PR #12).*
5. **The `ci/` and `release/` branch prefixes:** `ci/linter` was used for PR #12 and `release/<topic>` for PRs #29 to #32 and `release/v0.1.0` for PR #33 (Amos's word, 2026-12-26), then `ci/actions-node-24` for PR #38 and `release/armatureproject-scope` for PR #39, prefixes `CLAUDE.md`'s Branches does not list. Add `ci/<topic>` and `release/<topic>` there, in a `docs/` pull request, and `'ci/?*'` and `'release/?*'` to `scripts/session-start.sh`'s branch globs with it.
6. *Done 2026-12-26 (PR #31).*
7. **The log into `.claude/history/`,** one file per session (`practice.md` § Sessions): a `docs/` pull request that repoints `CLAUDE.md`'s three mentions of `HISTORY.md`, and its `.claude/` map line, whose "skill's link" is now the personal link in `~/.claude/skills` (`tooling.md`, § Orca); the next close then adds the folder's `README.md` and `HISTORY.md`'s archive banner. Until then the close prepends to `HISTORY.md`.
8. *Done 2026-12-27 (PRs #33 and #34; GitHub issue #17).*
9. → GitHub issue #18: Lint 0.2.0, Lint on Armature 0.4. Its rule decisions (GitHub issues #25 and #8) can be taken now; the reads and writes (GitHub issues #24, #26 and #27) follow Armature 0.4's changes.

## Active Decisions

- → GitHub issue #25, with #8: what each rule checks once any unit can declare an objective, and whether one flags an objective practiced only in another module's activities (#8 moved to `lint 0.2.0` on 2026-12-27, Amos's word).

## Blockers

None.

## Notes for Next Session

**First:**

- **`release/armatureproject-scope`** (worktree `Rename-the-Armature-packages-to-armatureproject-and-this-package-s-own-scope`, PR #39, GitHub issue #37): built, CI passed twice, and conflicting with `main` since PR #38 merged: `ci.yml`'s contract job, where PR #38 moved `actions/checkout` to `@v7` on the line above the pin step this branch renames the key in; the resolution keeps both. Rebase it onto `origin/main` and push with `--force-with-lease` on Amos's word, then confirm and merge. Its body ends in `Closes #37`, so the merge closes the issue. Then remove the worktree.
- Then GitHub issue #18. The local branches `release/v0.1.0` (its commit is in `main`, rebased) and `mossglenn/new-session` (at `000e606`, contained in `main`) go with `git branch -D` on Amos's word. What's Next 5 and 7 wait for Amos's word. The `waiting` triggers were checked on 2026-12-31, none met: GitHub issue #11 (ADR-0093 still Proposed), #14 (Armature's GitHub issue #291 open), #13 (no request for an interface).
