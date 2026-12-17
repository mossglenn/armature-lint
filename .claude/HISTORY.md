# Lint: the log

One entry per session, newest first, never trimmed (`practice.md` § Sessions). Read only when `SESSION.md` points here, or when no decision record or document says why something is as it is.

## 2026-12-16, late night (the migration's in-use check; no PRs)

**Where things stood at the close.** **After L3, 2026-12-16; `main` at `a30be1e`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7: `check-sync.sh armature-lint` reports `ok`, and the migration's in-use check passed (comment on `armature-practice` GitHub issue #2, 2026-12-16).

### Done

- **The migration's in-use check** (`armature-practice` GitHub issue #2): both import flags still `true` in `~/.claude.json`; `practice.md` and `hub-client.md` loaded; `check-sync.sh armature-lint` `ok`. Answered from them alone: how a pull request merges, the real-hub tests' database and ports and why `CI=true`, what stays out of a public repo's issues.
- **The dated comment on GitHub issue #2** in `armature-practice`, naming PR #7 here and `armature-practice` PR #6, with the correction to Armature's `SESSION.md` item 51 (L1 was PR #1). The first box stays open: it covers MCP and A4L too.

### Session notes

- The first session in this repo to start on the shared practice: no `.planning/`, `main` clean, CI green on `main` (the run for `a30be1e` passed during the session), GitHub issues #8 and #9 open, none `waiting`.
- The hand-off's First done as written; the comment posted on Amos's word.

### Moved from SESSION.md

- What's Next 1's detail (the in-use check), now done.

## 2026-12-16, night (Lint moved onto the shared practice; PR #7 here, armature-practice PR #6)

**Where things stood at the close.** **After L3, 2026-12-16; `main` at `20d87d7`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7, and `check-sync.sh armature-lint` reports `ok`; the migration's in-use check is left (What's Next 1).

### Done

- **This repo's step of the migration** (GitHub issue #2 in `armature-practice`, `claude/migration.md` §6 included). PR #7 (rebase, `8bb034a` to `20d87d7`): `CLAUDE.md` in the shape of `templates/CLAUDE.md`, importing `practice.md` and `hub-client.md`; `.claude/SESSION.md` and this file; `docs/plan.md` §1 retitled "The steps", what waits moved to `SESSION.md`; the issue templates and `SECURITY.md`; `.gitignore` gains `.planning/` and `.DS_Store`. CI passed on the pull request.
- **`armature-practice` PR #6** (`6f22ab9`, `ba530f3`): the statement table, `migration/armature-lint.md`, 68 rows, each checked forward, with the backward check's findings and the eleven decisions; and `claude/modules/hub-client.md`'s `HUB_REVISION` amended (D10).
- **On GitHub:** the label `waiting` created; private vulnerability reporting turned on; GitHub issues #8 (the decision-17 question) and #9 (a linter) filed here; three boxes added to GitHub issue #5 in `armature-practice` (D11's two gaps, the worktree fact), its "Done when" now "the documents".
- **The import flags** for this checkout set `true` in `~/.claude.json` (D8), a backup in the session's scratchpad. `check-sync.sh armature-lint` reports `ok` on all 23 lines.

### Session notes

- The session started from Armature's practice files, since this repo had no `CLAUDE.md`: no `.planning/`, `main` clean, CI green, no issues. Amos gave the migration's brief.
- The table was built and shown before any other file was written. Nine decisions, then two more from the backward check; Amos accepted every recommendation.
- A reader that had not seen the table found nothing of Lint's lost, and eight findings, each spot-checked: two wrong citations (`6c24151` given as Armature's; Armature's PRs #210 and #211 for L3), the `HUB_REVISION` conflict, two gaps in the shared rules, small omissions. Spot-checking found Armature's PR #252 (wording rules a candidate for Lint), missed by the first pass.
- No `.planning/` was written, though the work had several steps: `practice.md` was not loaded in this session, and its § Sessions was read only for the start.
- PR #7's body first cited the table's pull request by a guessed number; edited once PR #6 existed.

### Facts from 2026-12-16, night, worth keeping

- A pull request GitHub shows as closed may have landed: Armature's PR #211 is on `main` as `f8aae8e`, its merge call having failed after the commit was written (its comment). Home: `HISTORY.md` above, "Before this file".
- `gh pr merge --delete-branch` run from `armature-practice`'s main checkout also removed the worktree holding the branch and its local branch. Home: GitHub issue #5 in `armature-practice`, then `claude/tooling.md`.
- This running session may write `~/.claude.json` again and undo the flags; the next session checks them first (`SESSION.md`, What's Next 1).
- Armature's `SESSION.md` item 51 says "its PRs #2 to #5"; L1 was PR #1. Armature's to fix when the item becomes a pointer; named in GitHub issue #2's comment (What's Next 1).

### Decisions taken

- **D1 to D11** (Amos, all as recommended): `armature-practice`, `migration/armature-lint.md`, "For Amos: decided 2026-12-16" and "Raised by the backward check: decided 2026-12-16". D10 also in `CLAUDE.md`, Build and test, and `hub-client.md`, The pin.

### Moved from SESSION.md

- Active Decisions' decision-17 question, into GitHub issue #8.

## Before this file (2026-11-22 to 2026-12-01)

Lint's sessions so far ran from Armature, and Armature's `.claude/HISTORY.md` logs them; they are not copied here. Its entries:

- **2026-11-22, late:** step L1, the rule engine and the command line (PR #1 here; Armature's PR #203).
- **2026-11-25:** step L2, `watch` and `serve`; the event feed tells a change to `checks.json` (PRs #2 and #3 here; Armature's PRs #206 and #207).
- **2026-11-30, later:** step L3, `keep`, dismissals and requirements (PR #4 here; Armature's PR #211, which landed on `main` as `f8aae8e` though GitHub shows it closed).
- **2026-11-30, night:** the quiet wait, the contract tests of `watch` and `keep`, the path read (Armature's ADR-0074) and the prerequisite rules (PR #5 here; Armature's PR #212).
- **2026-12-01, evening:** Amos's review of the plan's §3 and §5, decisions 16 to 19 (PR #6 here; Armature's PR #215).
