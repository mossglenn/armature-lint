# armature-lint

Lint: soft design rules for a learning design kept in an Armature hub, such as objectives no item assesses, items below their objective's Bloom's level, and AI-drafted records no person has reviewed. It reads the hub at one commit through `/api/v1` and says what each rule flags, as a client of the hub like any other tool. The engine is `@armatureproject/lint`; the command line is `armature-lint` (`run`, `rules`, `watch`, `serve`, `keep`, `requirement set` and `revoke`, `requirements`). `README.md` says how each is used.

## Where this repo's instructions live

- **Shared rules** for every Armature repo: imported at the end of this section, from `armature-practice` (private).
- **Rules for a repo that uses a hub:** imported after them, `armature-practice/claude/modules/hub-client.md`.
- **Issues:** the `github-issues` skill, linked into `.claude/skills/` by `armature-practice/scripts/link-skill.sh`.
- **State and log:** `.claude/SESSION.md` and `.claude/HISTORY.md`, kept as the shared rules' Sessions section says; the close is `armature-practice/claude/update-session.md`.
- **Tooling facts** about this Mac, `git`, `gh`, auto mode and Claude Code: `armature-practice/claude/tooling.md`, read before scripting `git`, `gh` or shell work.
- **If `~/Dev/armature-practice` is missing** on this machine, the imports and the close load nothing and say nothing: say so before any work.
- **This repo's own facts:** the rest of this file. Where it disagrees with the shared rules, this file wins here and the disagreement goes to Amos.

@~/Dev/armature-practice/claude/practice.md
@~/Dev/armature-practice/claude/modules/hub-client.md

## The repo

- `mossglenn/armature-lint` on GitHub, public, MIT, created 2026-11-22, cloned at `~/Dev/armature-lint`.
- Lint's design is here, in `docs/plan.md`: §4 the rules and why their defaults are quiet, §9 Lint's shape, taken in from Armature's `docs/lint-plan.md` §12 and §13 on 2026-12-17 (GitHub issue #10). The hub's side of checks (the event feed, check runs, requirements, the gates) is Armature's: that plan's Part A, and ADR-0070 (Architecture Decision Record; checks, hooks and gates).
- Armature tracks nothing of Lint's (Armature's PR #312): this repo keeps its own state in `.claude/SESSION.md`, its log in `.claude/HISTORY.md`, and the work left to do in its GitHub issues.
- `docs/plan.md` holds Lint's design and what building decided: §1 the steps and when each was built, §2 the decisions taken by Amos (a new one is numbered on), §3 the choices made in building, open to overrule, §4 the rules, their defaults and the reasons, §5 the seed's results reviewed, §6 and §7 the rehearsals of L2 and L3, §8 verification, §9 Lint's shape. Code, tests and Armature's records cite these sections by number: never renumber them; a new section goes at the end.
- Read at the start: nothing else.

## Repository map

- `src/cli.ts`: the command line, its options, `HUB_REVISION`; `src/bin.ts` its entry; `src/compat.ts`: whether a hub serves `HUB_REVISION`, asked before every command, and `ARMATURE_RANGE`, the releases Lint says it works with. `src/load.ts`: every read of the hub, all at the export's commit.
- `src/engine.ts`, `src/policy.ts`, `src/graph.ts`, `src/format.ts`, `src/types.ts`, `src/index.ts`: the engine, the policy file (the shape of a requirement's `params`), the graph built from the export, the printed result, the types, the package's exports.
- `src/rules/`: the catalog, one file per family (`coverage`, `alignment`, `order`, `review`, `orphan`, `prereq`), each with its reasoning at the top.
- `src/follow.ts`, `src/modes.ts`, `src/report.ts`: L2's loop over the event feed, what `watch` and `serve` each check, and the runs they post.
- `src/findings.ts`, `src/keep.ts`, `src/requirements.ts`: L3's suppression by a dismissal, `keep`, and `requirement set`, `revoke` and `requirements`.
- `test/`: `fixtures.ts` (hand-built snapshots), `hub.ts` (a fake hub that remembers), the unit tests (`cli`, `engine`, `findings`, `follow`, `keep`, `requirements`) and `rules/`, one file per family; `seed.test.ts` and its reviewed snapshot in `__snapshots__/`, and the three `*.contract.test.ts`, which run only against a real hub (`docs/plan.md` §8).
- `docs/plan.md`: Lint's design and what building decided (The repo, above).
- `dist/`: the built `armature-lint.mjs`, ignored by git.
- `.github/`: `workflows/ci.yml` (CI), `workflows/release.yml` (a release, drafted on a `v<version>` tag) and the issue templates, copies of `armature-practice/templates/`. `SECURITY.md`: the same.
- `.claude/`: `SESSION.md`, `HISTORY.md`, `settings.json` (the `SessionStart` hook that runs `scripts/session-start.sh`), and the skill's link (Where this repo's instructions live).
- `orca.yaml`, `scripts/worktree-setup.sh`, `scripts/session-start.sh`: an Orca worktree's setup (install and build; no ports, database or archive step, and the script's header says why) and the session's start check, a wrapper over `armature-practice/scripts/session-preflight.sh`; each has a `--self-test`, run in CI's `check`.
- `serve/compose.yml`, `scripts/release-tag.sh`: what a release carries for `serve` beside an instance (the released file in the official Node image; `docs/plan.md` §2, decision 22), and the check that a tag names `package.json`'s version, with a `--self-test` run in CI's `check`. The facts behind them are `armature-practice/claude/tooling.md` § Orca.

## Build and test

- pnpm 10.28.0; Node 22 or later (22 in CI); TypeScript 5.9.3, esbuild 0.25.12, Vitest 4.0.8, ESLint 10.17.0 with typescript-eslint 8.72.1. The linter is ESLint, configured in `eslint.config.mjs` (`docs/plan.md` §2, decision 20). No formatter is configured: never run Prettier or any other over the files. The build is not committed, so there is no drift check.
- `pnpm install`; `pnpm run build` writes `dist/armature-lint.mjs`; `pnpm run lint`; `pnpm run typecheck`; `pnpm test` runs everything that needs no hub.
- The pin: `@armatureproject/client` and `@armatureproject/types` at Armature `97ed1a5`, a commit after the tag `v0.3.1` (Armature 0.3.1) that carries the packages' rename from `@armature/…` (GitHub issue #37), its `docs/client-changes.md` read through revision 2026-12-23 and the toolkit notice of 2026-12-31. `HUB_REVISION`, `2026-11-20`, is the revision Lint asks for: what remote instances serve, older than every route L1 reads (its comment in `src/cli.ts`). A newer route Lint can run without is found when it is asked for and not counted: the path read by its 404, the prerequisite rules then "not run" (`docs/plan.md` §2, decision 12); `PERSONAL_EVENTS_REVISION`, `2026-11-25`, by `GET /discover`'s `versions`, never sent. So the pin moves without `HUB_REVISION`, which moves only when Lint comes to require a newer route (decided 2026-12-16; both constants in `src/cli.ts`).
- Real-hub tests: database `armature_lint`, the remote hub on port 3198, a workspace hub beside it on 3197 started with an empty folder; `README.md` § Development has the commands. Run them as `CI=true ARMATURE_HUB_URL=http://localhost:3198 ARMATURE_WORKSPACE_HUB_URL=http://localhost:3197 ARMATURE_LOCAL_TOKEN=<its key> pnpm test`.
- Empty the workspace hub's folder whenever `armature_lint` is recreated: `watch.contract.test.ts` makes the workspace `lint-watch` (remote branch `demo-designer_lint-watch`), and with the old folder kept, the remote refuses that branch a second time.
- The contract tests write and reuse what they wrote (`agent:lint/contract`, the branches `lint-contract` and `lint-keep-contract`, the workspace `lint-watch`), as `README.md` § Development lists; the seed test reads at the seed's own last commit, so it is not disturbed.
- To rehearse `watch` by hand, a workspace is made with `POST /workspace {name}` and the headers `Armature-User` and `Armature-Local-Token`; reads on a workspace hub need `Armature-User` too.

## CI

`.github/workflows/ci.yml`, its jobs described in its header: `check` (ESLint, typecheck, build, the tests that need no hub, the three scripts' `--self-test`, Docker's reading of `serve/compose.yml`) and `contract` (TerminusDB v12.0.7 as a service, Armature checked out at the pin with its main seed, a hub on 3100 and a workspace hub on 3101 over the database `armature`, every test with `CI=true`). Its runs on `main`: `gh run list --workflow ci.yml --branch main`. `.github/workflows/release.yml` runs on a pushed tag `v<version>` or `v<version>-rehearsal.<n>`, its steps in its header: it drafts a release, and a person publishes it. Pushing a tag is outward-facing: only on Amos's word.

## Branches and commits

- Branches: `l<n>/<topic>` for a step of the plan (`l3/findings-and-requirements`), `review/<topic>` for the changes a review decided (`review/plan-3-and-5`), `docs/<topic>` for documents and instructions.
- Commit scopes: none so far; `feat`, `fix`, `test`, `docs`, `chore` and `ci` are written without one. `docs` takes one scope only, `docs(.claude)`, the session close's commit.

## Documents that follow a change

- `README.md`: its status line when a step is built; the commands, options and exit statuses; the rules table; Development, when a test needs another hub or writes something new.
- `docs/plan.md`: §1 when a step is built, §2 a decision, §3 a building choice, §4 a rule or a default, §5 when the seed snapshot changes (reviewed again, with a dated note), §8 a new test, §9 when Lint's shape changes.
- `.github/workflows/ci.yml`'s header when a job changes, and `release.yml`'s when a release's steps or files do.

## Sessions

Nothing added.

## What not to do

- **Never regenerate the seed snapshot** (`test/__snapshots__/seed.test.ts.snap`); review it again when the pin moves: it is L1's reviewed exit (`docs/plan.md` §5).
- **Never run the real-hub tests without `CI=true`:** with it, a snapshot that does not match fails rather than being written (the comment in `ci.yml`), so the reviewed snapshot cannot be rewritten by a run.
- **No rule or output groups hits by author:** Lint reports records, never people (Armature's ADR-0021; `README.md`).
- **Never send Lint's status, plans or decisions to Armature:** not into its documents, its `SESSION.md` or a pull request there. Armature keeps only its own work (its PR #312, 2026-12-17), and a change here follows into this repo's documents alone. What Lint needs from the hub goes to Armature as a GitHub issue there, in the generic form a second client would share (`hub-client.md`, The boundary).
