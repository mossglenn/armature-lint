# Lint: the log

One entry per session, newest first, never trimmed (`practice.md` § Sessions). Read only when `SESSION.md` points here, or when no decision record or document says why something is as it is.

## 2027-01-01 (PR #39 unstuck and merged; PR #39)

**Where things stood at the close.** **0.1.0 released; 2026-12-31, `main` at `deec9e7`.** Lint 0.1.0 is published (the tag `v0.1.0` at `21ed446`; GitHub issue #17 and the milestone `lint 0.1.0` closed, Shipped in the project): one file, `armature-lint.mjs`, with `serve`'s `compose.yml` and `SHA256SUMS`, working with Armature 0.3.0 or later, before 0.4.0 (`docs/plan.md` §1; §2, decisions 21 and 22: no npm, `serve` as the released file in the official Node image). L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). `@armature/client` and `@armature/types` are pinned at Armature `79fa30b`, the tag `v0.3.0` (PR #29). Lint says which Armature it works with and stops at a hub it does not fit before every command (PR #30, `src/compat.ts`), and type-checks with `noUncheckedIndexedAccess` (PR #31). A tag `v<version>` drafts a release and a person publishes it (PR #32, `release.yml`), and the workflows' actions target Node.js 24, a rehearsal tag having tested `release.yml` on them (PR #38, GitHub issue #36). This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`). Lint 0.2.0 (GitHub issue #18), Lint on Armature 0.4, is in Now, blocked by Armature 0.4.0's release (Armature's GitHub issue #361).

### Done

- **PR #39 unstuck:** it conflicted with `main` in `.github/workflows/ci.yml` alone, the `contract` job's pin step, where PR #38 (`deec9e7`) had moved `actions/checkout` from `@v4` to `@v7` on the lines beside the one PR #39 renames to `@armatureproject/client`. Rebased onto `origin/main` in a detached scratch worktree, the conflict in its first commit resolved to keep both; `git range-diff` showed that commit changed only by `main`'s `@v7` lines and the other three identical. No conflict marker, `@armature/` or `checkout@v4` left under `.github/`.
- **Pushed** on Amos's word with `--force-with-lease=release/armatureproject-scope:0cac391`, the tip `0cac391` to `81b61e5`; the branch's own worktree had nothing uncommitted and was reset to it.
- **Merged** on Amos's "confirm and merge", after CI run 53210812126 passed `check` and `contract` on `81b61e5` and the pull request read `OPEN`, `MERGEABLE`, `CLEAN`: rebased onto `main` as `1246eba` to `9d08a67`, the branch deleted, GitHub issue #37 closed by the body's `Closes #37`.

### Session notes

- The hand-off's First named this conflict and its resolution exactly; the session carried it out.
- The branch was checked out in its own Orca worktree, so the rebase ran in a detached scratch worktree rather than on that branch's checkout, and the push went from there.
- The merge waited for `contract`, since that job reads the pin through the very line the resolution touched; `check` had passed first.
- After the merge, the worktree `Rename-the-Armature-packages-to-armatureproject-and-this-package-s-own-scope` and the local branch `release/armatureproject-scope` were both gone.

### Facts from 2027-01-01 worth keeping

- **`git merge-tree --write-tree --name-only origin/main <branch>`** names the files that would conflict, exiting 1, without touching any checkout.
- **`mergeable: MERGEABLE` with `mergeStateStatus: UNSTABLE`** is a pull request with no conflict whose checks are still running; it reads `CLEAN` once they pass.

### Decisions taken

- None new: the resolution was the one the hand-off of 2026-12-31 recorded.

### Moved from SESSION.md

- The First line for `release/armatureproject-scope` (PR #39, GitHub issue #37), done above.

## 2026-12-31 (the workflows' actions on Node.js 24; PR #38)

**Where things stood at the close.** **0.1.0 released; 2026-12-31, `main` at `deec9e7`.** Lint 0.1.0 is published (the tag `v0.1.0` at `21ed446`; GitHub issue #17 and the milestone `lint 0.1.0` closed, Shipped in the project): one file, `armature-lint.mjs`, with `serve`'s `compose.yml` and `SHA256SUMS`, working with Armature 0.3.0 or later, before 0.4.0 (`docs/plan.md` §1; §2, decisions 21 and 22: no npm, `serve` as the released file in the official Node image). L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). `@armature/client` and `@armature/types` are pinned at Armature `79fa30b`, the tag `v0.3.0` (PR #29). Lint says which Armature it works with and stops at a hub it does not fit before every command (PR #30, `src/compat.ts`), and type-checks with `noUncheckedIndexedAccess` (PR #31). A tag `v<version>` drafts a release and a person publishes it (PR #32, `release.yml`), and the workflows' actions target Node.js 24, a rehearsal tag having tested `release.yml` on them (PR #38, GitHub issue #36). This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`). Lint 0.2.0 (GitHub issue #18), Lint on Armature 0.4, is in Now, blocked by Armature 0.4.0's release (Armature's GitHub issue #361).

### Done

- **PR #38** (`deec9e7`, closing GitHub issue #36): every action in `ci.yml` and `release.yml` moved to a release whose `action.yml` declares `node24`: `actions/checkout` v7 (four uses), `actions/setup-node` v7 (three), `actions/upload-artifact` v7, `actions/download-artifact` v8, and `pnpm/action-setup` v6.1.1 (three), still pinned by commit, `73e46992e05b19abd31f2f3c20e0e7370d762115`, identical to the tag. Twelve lines; no document names the actions, and neither workflow's header changed.
- **Checked on the pull request:** CI run 53076048220, `check` and `contract` passing with no annotation on either job (the same call returns the earlier runs' one warning); pnpm 10.28.0 ran.
- **Rehearsed:** the tag `v0.1.0-rehearsal.1`, annotated, on the branch's head `dec0971`, ran the new `release.yml` (run 53076312451): no annotation on `build` or `release` (the same call returns `v0.1.0`'s), a draft prerelease "Lint 0.1.0, rehearsal 1" with `armature-lint.mjs`, `compose.yml` and `SHA256SUMS`, and download-artifact v8's digest matching. The draft and the tag were deleted; Lint 0.1.0 is the only release. The results are in PR #38's description.
- **Filed:** GitHub issue #40 (actionlint and zizmor in CI's `check`) and #41 (keep the workflows' actions current, such as Dependabot's `github-actions` updates).

### Session notes

- GitHub issue #36 named four actions; the `v0.1.0` run's warning is per job, and the `release` job's own named `actions/download-artifact@v4`, which the issue, filed from the `build` job's, had missed.
- The breaking changes between v4 and each new major were read from the release notes, and none touches these workflows: checkout v6 keeps persisted credentials in a separate file (`release.yml` persists none) and v7 refuses fork pull requests under `pull_request_target` and `workflow_run` (unused); setup-node v6 caches by itself for npm only (`cache: pnpm` is explicit); download-artifact v5 changed a download by ID (Lint's is by name) and v8 fails on a hash mismatch.
- Amos chose to rehearse before merging rather than leave `release.yml`'s artifact actions untested until 0.2.0: a tag runs the workflow of the commit it names, so a tag on the branch tested the new file before `main` had it.
- The hand-off's "First" was found mostly done: the `Release-Lint-0.1.0` worktree and `docs/release-0.1.0` were gone. The local branches `release/v0.1.0` (its commit in `main`, rebased: `git cherry` marks it `-`) and `mossglenn/new-session` (at `000e606`, contained in `main`) were left for Amos's word.

### Facts from 2026-12-31 worth keeping

- **pnpm/action-setup v6 starts from pnpm 11** (11.28.10 in v6.1.1) and switches to `packageManager`'s version (`Switching pnpm from v11.28.10 to v10.28.0`), logging a `[WARN]` about pnpm v11's `PNPM_HOME/bin` layout that is harmless. `pnpm/setup`, which its README offers as the successor, needs pnpm 11 or later, so it does not fit while Lint is on pnpm 10.
- **An annotated tag's hash is not a commit's:** `gh api repos/<r>/git/ref/tags/<t>` returns the tag object when its type is `tag`; `gh api repos/<r>/git/tags/<sha>` gives the commit a `uses:` pin names. `gh api repos/<r>/compare/<tag>...<sha>` answering `identical` proves the pin's `# v…` comment.
- **The runtime warnings are check-run annotations:** `gh api repos/mossglenn/armature-lint/check-runs/<job id>/annotations`, one per job, listing only the actions that job ran.
- **`gh release delete <tag> --cleanup-tag --yes`** removed the tag on GitHub and, run in a checkout, the local tag too.

### Decisions taken

- **Rehearse `release.yml` on the branch before merging** (Amos's "(a)", 2026-12-31): in PR #38's description.
- **`pnpm/action-setup`, not `pnpm/setup`,** while Lint is on pnpm 10: in PR #38's description.
- **The branch `ci/actions-node-24`,** following PR #12's `ci/linter` (What's Next 5).

### Moved from SESSION.md

- **Two notes that expired at this close** ("Until the next session's close"), already removed by the same day's other close (`release/armatureproject-scope`, the entry below): Armature Desktop's remote on this Mac was `http://localhost:3100`, Armature's own instance on `armature`, so a workspace made there for a Lint check wrote to `armature`; and the `watch` Desktop started on 2026-12-27 held the pairing key retired that day until stopped and started on the Tools page or the hub restarted (Armature's GitHub issue #411). Neither was checked again; the 2026-12-27 entry has them.

## 2026-12-31 (Armature's packages renamed `@armatureproject/…`, and Lint's; PR #39)

**Where things stood at the close.** **0.1.0 released, 2026-12-27; `main` at `deec9e7`.** Lint 0.1.0 is published (the tag `v0.1.0` at `21ed446`; GitHub issue #17 and the milestone `lint 0.1.0` closed, Shipped in the project): one file, `armature-lint.mjs`, with `serve`'s `compose.yml` and `SHA256SUMS`, working with Armature 0.3.0 or later, before 0.4.0 (`docs/plan.md` §1; §2, decisions 21 and 22: no npm, `serve` as the released file in the official Node image). L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). `@armature/client` and `@armature/types` are pinned at Armature `79fa30b`, the tag `v0.3.0` (PR #29). Lint says which Armature it works with and stops at a hub it does not fit before every command (PR #30, `src/compat.ts`), and type-checks with `noUncheckedIndexedAccess` (PR #31). A tag `v<version>` drafts a release and a person publishes it (PR #32, `release.yml`), and the workflows' actions target Node.js 24 (PR #38, GitHub issue #36). This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`). Lint 0.2.0 (GitHub issue #18), Lint on Armature 0.4, is in Now, blocked by Armature 0.4.0's release (Armature's GitHub issue #361).

### Done

- **GitHub issue #37, in PR #39 (open, CI passed twice; not merged at the close).** Four commits on `release/armatureproject-scope`: `673e250` moves the pin from `79fa30b` (the tag `v0.3.0`) to `97ed1a5` under `@armatureproject/client` and `@armatureproject/types`, with the lockfile, the imports of 21 files and CI's pin step, which reads the renamed key; `3be21ac` names this package `@armatureproject/lint`, with `scripts/worktree-setup.sh`'s name check and its self-test's fake packages; `fd4c980` names the new scope in `README.md`, `CLAUDE.md` and `docs/plan.md` §9, with a dated note under §2 decision 21; `0cac391` the dated note in §5 that the seed snapshot held at the new pin.
- **The seed's review at the new pin,** by CI's `contract` job: Armature checked out at `97ed1a5`, 131 of 131 tests passed with `CI=true`, the seed test's five among them, none skipped.

### Session notes

- The workspace was made for GitHub issue #37. Amos chose the pin `97ed1a5`, the commit the toolkit notice of 2026-12-31 names, over Armature's tip `973f63a` (the same packages; only CI and session commits after it), and CI's `contract` job as the seed's review in place of a local run.
- A find-and-replace on the scope would have met `FINDING_REF_PREFIX`, `armature/lint:` (`src/findings.ts`), the identifier on every finding on the hub, which dismissals are matched by: it is data, not the npm name, and stays.
- The new `@armatureproject/types` asks for zod 4.6.6 beside Lint's 4.3.6, and the lockfile gained the second version. A count of `ZodType` in the bundle misled (Zod 4 defines it twice itself); esbuild's metafile showed the bundle carries `zod@4.3.6` alone, since Lint imports none of the types' Zod schemas, and Lint at 4.6.6 was 234 KB larger. Lint's zod stays.
- The first check that Armature's seed had not changed looked under `app/scripts`, where it is not; the seed is `scripts/seed_data.js` at the repository's root, unchanged between the pins with `schema/schema.json` (a control over `61fd313..79fa30b` listed 16 files).
- `main` moved during the session: PR #38 (GitHub issue #36, from another worktree) merged as `deec9e7` and conflicts with PR #39 on adjacent lines of `ci.yml`. The rebase was asked about in the close and not yet answered, so the hand-off carries it.

### Facts from 2026-12-31 worth keeping

- Armature's seed is `scripts/seed_data.js` at its repository's root, not under `app/`; a pin move's check that the seed held reads that path and `schema/schema.json`.
- Which copies of a package a bundle carries is read from esbuild's metafile (`--metafile`, each input's `bytesInOutput`), not by counting a symbol.
- PR #39 was opened without the line `Closes #37` that `armature-practice`'s `issues.md` (The life of an issue, step 3) and the `github-issues` skill ask for, so its "Closes GitHub issue #37" closed nothing; the line was added at the close. The rule was already written; the slip was not reading it before the pull request.

### Decisions taken

- The pin at `97ed1a5` and the scope `@armatureproject`: `CLAUDE.md`'s pin line and `docs/plan.md` §2 decision 21's note of 2026-12-31, in PR #39.
- `armature/lint:<rule>` unchanged, and Lint's zod at 4.3.6: PR #39's description and commit `673e250`.

### Moved from SESSION.md

- The hand-off's line for the worktree `Release-Lint-0.1.0`: the worktree is gone (`git worktree list`, 2026-12-31).
- The standing note on Armature Desktop's remote on this Mac (`http://localhost:3100`, over the database `armature`) and the pairing key a running `watch` held: it expired at this close, with no home found. The pairing key's cause is Armature's GitHub issue #411.

## 2026-12-27 (Lint 0.1.0 released: the checks of watch and serve, the tag, the project; PRs #33 and #34)

**Where things stood at the close.** **0.1.0 released, 2026-12-27; `main` at `a01a251`.** Lint 0.1.0 is published (the tag `v0.1.0` at `21ed446`; GitHub issue #17 and the milestone `lint 0.1.0` closed, Shipped in the project): one file, `armature-lint.mjs`, with `serve`'s `compose.yml` and `SHA256SUMS`, working with Armature 0.3.0 or later, before 0.4.0 (`docs/plan.md` §1; §2, decisions 21 and 22: no npm, `serve` as the released file in the official Node image). L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). `@armature/client` and `@armature/types` are pinned at Armature `79fa30b`, the tag `v0.3.0` (PR #29). Lint says which Armature it works with and stops at a hub it does not fit before every command (PR #30, `src/compat.ts`), and type-checks with `noUncheckedIndexedAccess` (PR #31). A tag `v<version>` drafts a release and a person publishes it (PR #32, `release.yml`). This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`). Lint 0.2.0 (GitHub issue #18), Lint on Armature 0.4, is in Now, blocked by Armature 0.4.0's release (Armature's GitHub issue #361).

### Done

- **GitHub issue #17, Lint 0.1.0, released.** The checks below used the files of the draft `v0.1.0-rehearsal.1` (built from `bb21a48`; `main` had only the session close since), downloaded and checked against `SHA256SUMS` (a copy altered on purpose failed: the check compares). Then the tag `v0.1.0`, annotated, at `21ed446`; `release.yml` run 52209152434 drafted it; the draft's `SHA256SUMS` were identical to the rehearsal's, its `armature-lint.mjs` byte for byte the file tested, and its notes named the Armature range and linked the README at `v0.1.0`. Amos published it (2026-12-28 02:25 UTC, Latest); the public download, without signing in, is the same file. The rehearsal's draft and its tag were then deleted. GitHub issue #17 closed with a comment linking the release; the milestone closed.
- **`serve` beside an instance,** from the release's `compose.yml` and file in a folder of their own, with a `.env` of `ARMATURE_HUB_URL=http://lint-hub:3100` and `ARMATURE_USER=agent:lint/service`: beside a second hub from the released image `ghcr.io/mossglenn/armature-hub:0.3.0` over `armature_lint`. The agent registered by `POST /users`; an Advisory requirement `lint/rehearsal`, bound by `--from-prefix` to the branch `lint-serve-rehearsal`, written with Lint's `requirement set` (policy `{ "rules": {} }`). The start-up sweep checked the branch's head; a new commit got its run in about 3 s, posted by the agent under the requirement's `paramsHash`; `docker compose restart lint` restarted it; a stop took under a second, exit code 0. The requirement revoked with `requirement revoke`, both containers removed.
- **`watch` from Armature Desktop 0.3.0's Tools list:** the file installed at `~/Applications/armature-lint/armature-lint.mjs`; Amos added `armature-node …/armature-lint.mjs watch`; Desktop started it (21:13, as a child of its hub process), and it accepted the hub and reported as `User/demo-designer`. No run on a commit was seen (Decisions taken).
- **PR #33** (`21ed446`): the README's sentence on `watch` with no workspace. It says so only when the desktop hub holds no `main` (`src/follow.ts`); a desktop that once held a workspace keeps `main` and `watch` says nothing.
- **PR #34** (`a01a251`): the README's status line says 0.1.0 is released; `docs/plan.md` §1 has a row for the release.
- **The project:** GitHub issue #8 moved to `lint 0.2.0` under GitHub issue #18 (its parent removed first, then set); Lint 0.1.0 Shipped; Lint 0.2.0 in Now; *Ready*'s filter `"lint 0.1.0"` → `"lint 0.2.0"`; `order-releases.py --apply`; `check-project.py` reports nothing.
- **Filed:** GitHub issue #35 (say so when `ARMATURE_HUB_URL` ends in `/api/v1`), #36 (the workflows' actions off Node.js 20), and Armature's GitHub issue #411 (give the tools the app starts a new pairing key; `waiting`, a second tool started from the Tools list).

### Session notes

- Armature Desktop 0.3.0 had been released since the last close (`desktop-v0.3.0`), which let GitHub issue #17's two checks run; Armature's GitHub issue #360, its block, closed 2026-12-25.
- Desktop's remote turned out to be `http://localhost:3100`, Armature's own instance on `armature` (switched from 3330 at 20:24 that day, its log says), so making a workspace for the `watch` check would have written there. Amos accepted the check as Desktop's start rather than point Desktop at a test hub for a few minutes.
- Testing the rehearsal and comparing checksums after tagging meant the published bytes were the ones tested, and a failure before the tag would have cost no version number.
- Claude said a new pairing key reaches the tools Desktop starts by itself, and corrected it after Amos pressed **New pairing key**: the same process, never restarted; the guide sets the key only at a tool's start.
- Amos pasted the pairing key into the conversation; it was used only in commands, and Amos replaced it the same evening.

### Facts from 2026-12-27 worth keeping

- **Desktop logs what a started tool writes** in `~/Library/Logs/com.mossglenn.armature/armature-<date>.log`, each line under the tool's name (`Lint: …`); the app's own Diagnostics page shows the same (`docs/desktop-program.md`). A started tool's environment is readable from `ps eww <pid>` (`ARMATURE_USER`, `ARMATURE_HUB_URL`; the key is there too).
- **A second hub beside an instance,** for a client's check that must stay off `armature`: `docker run` the released hub image on the network `armature-store` with `TERMINUS_URL=http://terminusdb:6363`, `TERMINUS_DB=<db>`, `ARMATURE_IDENTITY=header`, `ARMATURE_TRUST_NETWORK=1` and `ARMATURE_ALLOWED_HOSTS=<its name>` (the hub answers only listed host names), then `docker network connect --alias <its name> armature`; published on loopback for the setup. Armature's `docker/docker-compose.yml` is where each setting comes from.
- **`ARMATURE_HUB_URL` is the hub's root;** Lint adds `/api/v1` (GitHub issue #35).
- **Left in `armature_lint` by the `serve` check:** the agent `agent:lint/service`, the revoked requirement `lint/rehearsal`, the branch `lint-serve-rehearsal` and the LearningNeed `lint-serve-rehearsal-need` on it. None is read by the contract tests or the seed test; recreating the database clears them.
- The `waiting` triggers, checked: ADR-0093 is `schema/docs/adr/0093-design-decision.md` in `mossglenn/armature`, not `docs/adr/`.

### Decisions taken

- **GitHub issue #8 to `lint 0.2.0`** (Amos, 2026-12-27): answered with GitHub issue #25, since Armature 0.4 has no module class (Armature's ADR-0077 and ADR-0080); adding a rule later breaks no 0.1.0 policy. In GitHub issue #8's comment; `docs/plan.md` §2 records the answer when it is given.
- **The `watch` check stands as Desktop's start** (Amos): the run on a commit is `watch.contract.test.ts`'s, against a real workspace hub in CI. In GitHub issue #17's comment.
- **`serve` checked beside a second hub over `armature_lint`,** not Armature's instance on `armature`, which this repo's tests stay off (Amos's yes to the plan).
- **Lint 0.2.0 into Now** (Amos): its rule decisions can be taken before Armature 0.4.0, and it should be ready the day that is out. In the project.
- **The tag `v0.1.0-rehearsal.1` deleted** (Amos): it named 0.1.0 at an older commit, and with its draft gone nothing explained it.

### Moved from SESSION.md

- What's Next 8 (→ GitHub issue #17) is done; its line is now the date and pull requests.
- The hand-off of 2026-12-26 (what was left for 0.1.0) is this entry's Done.

## 2026-12-26 (Lint 0.1.0's release work: the pin at 0.3.0, the compatibility check, `noUncheckedIndexedAccess`, the release workflow and its rehearsal; PRs #29 to #32)

**Where things stood at the close.** **Releasing 0.1.0, 2026-12-26; `main` at `bb21a48`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). `@armature/client` and `@armature/types` are pinned at Armature `79fa30b`, the tag `v0.3.0` (PR #29). Lint says which Armature it works with (0.3.0 or later, before 0.4.0) and stops at a hub it does not fit before every command (PR #30, `src/compat.ts`), and type-checks with `noUncheckedIndexedAccess` (PR #31). A tag `v<version>` drafts a release with the one file, `serve`'s compose file and their checksums, and a person publishes it (PR #32; §2, decisions 21 and 22: no npm, `serve` as the released file in the official Node image); it was rehearsed as `v0.1.0-rehearsal.1`, whose draft is unpublished, and `v0.1.0` is not yet tagged. This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`).

### Done

- **GitHub issue #23, the pin at Armature 0.3.0** (PR #29, `ffea1b3`): `79fa30b`, the tag `v0.3.0`; `docs/client-changes.md` read from 2026-11-30 through 2026-12-23, none of it changing what Lint sends (`serve` posts under its own credential, so the 2026-12-16 `onBehalfOf` does not touch it). The seed test expects 72 documents and one `InstanceRule` (`BranchesNeedOwners`, ADR-0090, read by no rule); the snapshot held (`docs/plan.md` §5, note of 2026-12-26). 118 of 118 against hubs built from 0.3.0; CI's `contract` passed at the pin. Boxes 1 and 2 ticked; #23 closed at the close, its Desktop step moved to #17.
- **#22, the compatibility check** (PR #30, `d0dbcdd`): `src/compat.ts` (`ARMATURE_RANGE`, `checkHub` before every command through `connect()`), `--version` from `package.json`, README's "Which Armature it works with", plan §3 and §8. 131 of 131 with real hubs; with the check removed, the six too-old and no-discovery tests failed (the too-new ones pass through `describe()`'s mapping of the hub's 400, as expected). The release-notes half moved to #21.
- **#16, `noUncheckedIndexedAccess`** (PR #31, `91ae883`): 0 errors; a planted `xs[0].length` gave TS2532.
- **#21, publishing** (PR #32, `bd621e8` and `bb21a48`): decisions 21 and 22 from a decision page; `.github/workflows/release.yml`, `scripts/release-tag.sh` (`--self-test`, 14 cases), `serve/compose.yml`, README's "Installing" (examples now run the released file), CI's `check` running the self-test and `docker compose config`, `CLAUDE.md`, plan §3 and §8. Rehearsed: the tag `v0.1.0-rehearsal.1` at `bb21a48`, run 52033786692, a draft prerelease with three files; downloaded outside any checkout, the checksums held, `--version` ran on Node 22 and in the pinned image, and the file is byte for byte a local build of `bb21a48`. Closed with a comment.
- **Armature's GitHub issue #404**, "Claim the `@armature` scope on npm", filed on Amos's note on decision 21.

### Session notes

- Amos accepted the recommended order (#23, #22, #16, #21, #8) and the prefix `release/<topic>`; #22 and #16 were stacked on the branch below them, each rebased `--onto origin/main` with a tree check after the lower one merged, and each pull request opened only then (`tooling.md`).
- #21's two choices went on a decision page ("Lint 0.1.0 publishing: 2 decisions"); both were taken as recommended, the npm one with a note to start claiming the scope.
- An automated security review of the first `release.yml` found two real faults, both fixed in PR #32's second commit: the job that could write ran what pnpm installs and an unpinned third-party action, and `echo "kind=$(…)"` hid the tag script's refusal from `bash -e`, so a tag of the wrong version would have been drafted as a release. The second was reproduced before it was fixed; the local simulation had not tried a refusal through the step, which is why it was missed.
- The rehearsal tag was pushed on Amos's word after the merge; its draft is left unpublished until `v0.1.0`.

### Facts from 2026-12-26 worth keeping

- A 0.3.0 hub asked for a revision older than its oldest answers 400 `unsupported_version` on every route, `/discover` too; asked for a newer one, reads go through under its own revision and only writes are refused. So before #22 a hub too old for Lint was linted silently (plan §3).
- Someone holds the `armature` scope on npm: the registry's `/-/org/armature/package` answers 200 `{}`, a made-up scope 404 "Scope not found" (plan §2, decision 21). npmjs.com's pages answer 403 to this machine, the control too.
- On Docker Desktop a running container loses a file replaced under its bind mount (the path reads as missing), and a restart or a new container mounts the new one; so `serve` is updated with `docker compose restart lint` (plan §3).
- esbuild's bundle is reproducible across machines: the file GitHub's runner built for the rehearsal equals this Mac's build of the same commit, so `SHA256SUMS` can be checked against a checkout of the tag.
- `pnpm/action-setup`'s `v4` tag is annotated and points at `b906aff`, which is `v4.3.0`; both workflows now pin it there.

### Decisions taken

- `docs/plan.md` §2, decision 21: no npm for 0.1.0; reopened when a second tool wants the engine as a library or someone asks for `npx`.
- §2, decision 22: `serve` beside an instance is the released file in the official Node image, by the compose file the release carries.
- §3, for saying which Armature Lint works with (PR #30) and for publishing (PR #32): a tag drafts and a person publishes; the notes take the range from `--version`; the compose file sets no identity; the write token is never beside code from outside; `restart` for an update.
- The branch prefix `release/<topic>`, by Amos on 2026-12-26: into `CLAUDE.md` with What's Next 5.

### Moved from SESSION.md

- What's Next 6 (#16) done; the hand-off's line on Orca's "orca.yaml only" setting, dropped as stale; the line on `orca-workspace-uupdate`'s reset, carried out by its own session's start.

## 2026-12-23 (Orca worktree setup and the start check; PR #28)

**Where things stood at the close.** **After L3, 2026-12-23; `main` at `2e55d84`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live. Since PR #28 a fresh Orca worktree installs and builds itself (`orca.yaml`, `scripts/worktree-setup.sh`), and every session's start runs the shared start check (`scripts/session-start.sh`).

### Done

- **Lint's part of `armature-practice` GitHub issue #31** (PR #28, merged as `56690e5` to `2e55d84`): `orca.yaml` and `scripts/worktree-setup.sh` (install with `--frozen-lockfile`, then build; refuses the primary checkout, a subdirectory, another repository's worktree and a missing `pnpm`); `scripts/session-start.sh`, a wrapper over `armature-practice/scripts/session-preflight.sh`, run by `.claude/settings.json` as a `SessionStart` hook; both `--self-test`s in CI's `check`; `CLAUDE.md`'s map and CI section, and a paragraph in README's Development.
- **The fresh-workspace run** (`orca worktree create --setup run` from `main` at `2e55d84`): the runner held the committed line, a `Setup` tab ran it (install 0.9 s, then the build), the `agent` and `shell` tabs came from `orca.yaml` and `shell` opened in the checkout; the start check reported nothing missing; ESLint, `tsc`, the tests (110 passed, 8 skipped for want of a hub) and `armature-lint rules` passed, and the tree stayed clean. `orca worktree rm --run-hooks` removed it; `git branch -d` from the primary checkout deleted its branch.
- **`armature-practice` GitHub issue #31:** a comment with the results, and Lint's box ticked; the issue stays open for `armature-a4l` and `armature-practice`.

### Session notes

- The start found no start check here (so none ran) and, run by hand, the shared one reported this worktree had no `node_modules`: no setup had ever run in it.
- Setup took armature-mcp's shape and the start check Quiver's, since Lint, like armature-mcp, ignores only `node_modules/` and `dist/` and shares one hub across worktrees.
- Each self-test was seen to fail with its guard broken. The first mutation (renaming the primary checkout's case) was too weak, since the primary checkout then fell to the "not a checkout" refusal and was still refused; letting it through as a worktree was caught.
- Amos's "confirm and merge" came before anything was built, and was taken as the word for the whole plan through the merge.
- The primary checkout's `main` was fast-forwarded at the merge, rather than left for the next session's start, since Orca reads `orca.yaml` from there and the panel offers "orca.yaml only" only once it has it.

### Facts from 2026-12-23 worth keeping

- Orca writes a workspace's generated setup runner to `.git/worktrees/<name>/orca/setup-runner.sh` in the primary checkout (seen here; not in `tooling.md`).
- Before the panel was touched, armature-lint's stored `hookSettings` read `mode: auto`, empty `scripts` and `setupAgentStartupPolicy: start-immediately`, and the committed setup ran, as in CoQui's and armature-ledger's runs (the comment on `armature-practice` GitHub issue #31).

### Decisions taken

- No hub, database or ports per worktree: the contract tests write and reuse named things, so ports alone would not separate two worktrees; the start check notes the shared hub in every worktree (`scripts/worktree-setup.sh`'s header).
- Setup refuses the primary checkout, where a person chooses when to install and build (the same header).
- The start check's branch globs are `l[0-9]*/?*`, `review/?*` and `docs/?*`; `ci/` waits for What's Next 5 (`scripts/session-start.sh`).

## 2026-12-18 (start only; no work taken up)

**Where things stood at the close.** **After L3, 2026-12-18; `main` at `bc4eb4f`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live.

### Session notes

- The start found a clean tree, no `.planning/` files, and CI green on `main` at `bc4eb4f` (run 50217270303).
- None of the `waiting` triggers had fired: ADR-0093's Status still reads Proposed (2026-12-14) (GitHub issue #11); Armature's GitHub issue #291 is open (#14); no issue here asks for an interface (#13).
- GitHub issue #16 was recommended as the start, ahead of #8, which needs Amos's decision; the session closed before either was taken up.

## 2026-12-17 (a linter in `check`; Lint's design taken in from Armature; PRs #12 and #15)

**Where things stood at the close.** **After L3, 2026-12-17; `main` at `69b07bd`.** L1, L2, L3 and the three prerequisite rules are built (2026-11-22 to 2026-11-30, PRs #1 to #5; `docs/plan.md` §1), and Amos's review of the plan's §3 and §5 is built (2026-12-01, PR #6; §2, decisions 16 to 19). Lint is not released. `@armature/client` and `@armature/types` are pinned at Armature `61fd313`. This repo is on the shared practice since PR #7, and `check` runs ESLint since PR #12 (§2, decision 20). Lint's design is here since PR #15 (`docs/plan.md` §4 and §9, taken in from Armature's lint plan §12 and §13); Armature tracks nothing of Lint's, and this repo's state, log and GitHub issues are where Lint's status and work live.

### Done

- **GitHub issue #9, a linter in `check`** (PR #12, `3565bf8`): `eslint.config.mjs` with typescript-eslint's `recommended` and four rules that read the types (`no-floating-promises`, `no-misused-promises`, `await-thenable`, `switch-exhaustiveness-check`); `pnpm run lint` first in `check`; ESLint 10.17.0, @eslint/js 10.0.1, typescript-eslint 8.72.1. A planted file with an un-awaited promise, a short switch and an unused variable was flagged three times, exit 1. CI passed on `main` (run 50214176059); closed.
- **GitHub issue #10, Lint's design taken in** (PR #15, `69b07bd`): Armature's lint plan §12 is `docs/plan.md` §9, its notes kept and its references adjusted; §13 joined to §4 (a "What it flags" column, the notes on the review rules, the wording-rules candidate without its bullet on Armature's own documents). `CLAUDE.md`: the design is here, Armature tracks nothing of Lint's, the rule to write into Armature's plan gone, and What not to do forbids sending Lint's status, plans or decisions to Armature. Nine code comments repointed to §9, §4 and §6. Closed.
- **Issues filed:** GitHub issues #13 (a small interface for policy and triage, `waiting`) and #14 (level and kind names, `waiting` on Armature's GitHub issue #291), from `SESSION.md`; #16 (`noUncheckedIndexedAccess`); Quiver's GitHub issue #40 (ESLint off 9.39.0); `armature-practice` GitHub issue #24 (`hub-client.md`'s clause on a tool's design).

### Session notes

- The start found GitHub issues #10 and #11, filed the evening before after Armature's PR #312. #11's trigger is not met: ADR-0093's Status still reads Proposed (2026-12-14).
- For #9 four setups were tried over the code in a scratch folder before Amos chose: `recommended` 3 hits (deliberate `_` names), the whole type-checked set 100, Biome 67, oxlint 1, the chosen set 0 (§2, decision 20 has the detail).
- For #10 Amos chose the layout from three (§9 for the shape, the catalog into §4; or §9 and §10; or a `docs/design.md`), and asked that this repo track its own history, status and issues and send nothing to Armature.
- `ci/linter` was used as a branch name, a prefix `CLAUDE.md` does not list (What's Next 5).

### Facts from 2026-12-17 worth keeping

- ESLint 9.39.0 is unsupported; 9.39.5 is the maintenance release and 10.17.0 the current one; typescript-eslint 8.72.1 supports 10. Home: `docs/plan.md` §3; Quiver's GitHub issue #40.
- The code writes `!` on 67 indexed reads while `tsconfig.json` lacks `noUncheckedIndexedAccess`. Home: GitHub issue #16.
- Armature's PR #312 merged at 00:16 UTC on 2026-12-18 (2026-12-17 here); Armature cuts each tool's plan to a stub once the tool's repository has taken its design in. Its `SESSION.md` item 55 now points to its GitHub issue #291. Home: GitHub issue #14.
- The constraint numbers in Armature's documents are the hub's invariants, listed in Armature's `docs/api.md` (constraint 11: a Dismissed finding has a `resolutionRationale`).

### Decisions taken

- The linter, option C: `docs/plan.md` §2, decision 20 (PR #12).
- ESLint 10 rather than Quiver's 9.39.0, a building choice open to overrule: `docs/plan.md` §3 (PR #12).
- The design's layout, §9 and §4: the plan's opening note and §9's header (PR #15).
- Nothing of Lint's goes to Armature but a need from the hub, as a GitHub issue there: `CLAUDE.md`, The repo and What not to do (PR #15).

### Moved from SESSION.md

- What's Next 4 (GitHub issue #9), now done.
- The notes on Armature's `SESSION.md` items 51 and 55 (PR #15): 55 is GitHub issue #14; 51 is Armature's own.
- The note on wording rules, whose home is `docs/plan.md` §4, and the pointer to GitHub issue #14, which the start's list of issues shows.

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
