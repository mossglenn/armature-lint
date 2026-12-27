# Lint: where the work stands

The state file (`practice.md` § Sessions): what a session needs today. The log is `HISTORY.md`.

## Current Phase

**Releasing 0.1.0, 2026-12-26; `main` at `bb21a48`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). `@armature/client` and `@armature/types` are pinned at Armature `79fa30b`, the tag `v0.3.0` (PR #29). Lint says which Armature it works with (0.3.0 or later, before 0.4.0) and stops at a hub it does not fit before every command (PR #30, `src/compat.ts`), and type-checks with `noUncheckedIndexedAccess` (PR #31). A tag `v<version>` drafts a release with the one file, `serve`'s compose file and their checksums, and a person publishes it (PR #32; §2, decisions 21 and 22: no npm, `serve` as the released file in the official Node image); it was rehearsed as `v0.1.0-rehearsal.1`, whose draft is unpublished, and `v0.1.0` is not yet tagged. This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`).

## What's Next

1. **The migration's in-use check.** *Done 2026-12-16 (comment on `armature-practice` GitHub issue #2).*
2. → GitHub issue #13: a small interface for policy and triage, if the command line proves not enough.
3. **Moving the pin,** when Lint needs a newer route: read Armature's `docs/client-changes.md` since revision 2026-12-23 (Armature 0.3.0, the pin's), move `HUB_REVISION` only if Lint cannot run without the new route (`CLAUDE.md`, Build and test), and review the seed snapshot again (`CLAUDE.md`, What not to do).
4. *Done 2026-12-17 (PR #12).*
5. **The `ci/` and `release/` branch prefixes:** `ci/linter` was used for PR #12 and `release/<topic>` for PRs #29 to #32 (Amos's word, 2026-12-26), prefixes `CLAUDE.md`'s Branches does not list. Add `ci/<topic>` and `release/<topic>` there, in a `docs/` pull request, and `'ci/?*'` and `'release/?*'` to `scripts/session-start.sh`'s branch globs with it.
6. *Done 2026-12-26 (PR #31).*
7. **The log into `.claude/history/`,** one file per session (`practice.md` § Sessions): a `docs/` pull request that repoints `CLAUDE.md`'s three mentions of `HISTORY.md`, and its `.claude/` map line, whose "skill's link" is now the personal link in `~/.claude/skills` (`tooling.md`, § Orca); the next close then adds the folder's `README.md` and `HISTORY.md`'s archive banner. Until then the close prepends to `HISTORY.md`.
8. → GitHub issue #17: release Lint 0.1.0.

## Active Decisions

- → GitHub issue #8: whether a rule should flag an objective practiced only in another module's activities.

## Blockers

None.

## Notes for Next Session

**First:** this worktree, `Release-Lint-0.1.0`, is on `release/publish`, merged as PR #32: its next session resets it onto `main`. What is left for 0.1.0 is GitHub issue #17's list: #8, Amos's question, answered or moved to `lint 0.2.0`; `watch` from Armature Desktop 0.3.0's Tools list and `serve` from the release's `compose.yml` beside an instance, once Desktop 0.3.0 is released (only `desktop-rehearsal-10`, a pre-release, on 2026-12-26: `gh release list -R mossglenn/armature`); then the tag `v0.1.0` at `main` on Amos's word (pushing a tag drafts the release, `release.yml`), Amos publishes the draft, and the draft of `v0.1.0-rehearsal.1` is deleted. What's Next 5 and 7 wait for his word. The `waiting` triggers were checked on 2026-12-26, none met: GitHub issue #11 (ADR-0093's Status in `mossglenn/armature`), #14 (Armature's GitHub issue #291 closed), and #13 (a search of this repository's issues for a request for an interface).
