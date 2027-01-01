# armature-lint

Soft design rules for a learning design kept in an [Armature](https://github.com/mossglenn/armature) hub: objectives no item assesses, items below their objective's Bloom's level, formative checks placed before the teaching, AI-drafted records no person has reviewed. Lint reads the hub at one commit through `/api/v1` and says what each rule flags. It is a client of the hub like any other tool. It never touches the store and runs no code inside the hub.

**Status: 0.1.0**, [released](https://github.com/mossglenn/armature-lint/releases/tag/v0.1.0) 2026-12-27, with L3 built (2026-11-30). The rule engine (`@armatureproject/lint`, thirteen rules, three of them over the hub's path read); a command line that runs it once against any hub and ref (L1, 2026-11-22); `watch` beside a desktop hub and `serve` beside a remote, posting check runs that a push or a merge can require (Armature's ADR-0070; L2, 2026-11-25); and keeping a hit as a finding, dismissing one with a reason, and writing and reading requirements from the command line (L3). The plan, with Lint's design and every decision and its reason, is [docs/plan.md](docs/plan.md); what is left to do is this repository's [issues](https://github.com/mossglenn/armature-lint/issues). The hub's side of checks (the event feed, check runs, requirements and the merge gate) is Armature's [docs/lint-plan.md](https://github.com/mossglenn/armature/blob/main/docs/lint-plan.md), Part A, and its ADR-0070.

## Which Armature it works with

**Armature 0.3.0 or later, before 0.4.0**, and Armature Desktop of the same numbers: until 1.0.0, the second number says which Armature and Armature Desktop work together (Armature's ADR-0094), and Armature 0.4.0 is a breaking release, after which a hub no longer serves the API revision this Lint asks for. `armature-lint --version` says the same.

Lint decides by the hub's API revision, not by these numbers. Every command that reaches a hub first asks which revisions it serves, and stops with exit status 2 when it does not serve the one Lint asks for, saying whether to update the hub (an instance, by its administrator, or Armature Desktop) or Lint.

## Installing

A release is one file, `armature-lint.mjs`, with nothing to install beside it. Each [release](https://github.com/mossglenn/armature-lint/releases) also carries `compose.yml`, which runs `serve` beside an instance, and `SHA256SUMS` (`sha256sum -c SHA256SUMS` in the folder you downloaded them to). Nothing is published to npm (`docs/plan.md` §2, decisions 21 and 22).

- **Beside Armature Desktop** (`watch`, below): put `armature-lint.mjs` in a folder that stays, such as `~/Applications/armature-lint/`, and on the program's Tools page add the command with the file's full path, `armature-node /Users/you/Applications/armature-lint/armature-lint.mjs watch`. `armature-node` is the program's own Node, so nothing else is needed, and the list has no `PATH`, so the path is spelled out. The program gives it the hub's address, you and the pairing key. To update, replace the file; the next time the program starts the tool, it runs the new one.
- **Beside an instance** (`serve`, below): on the instance's server, in a folder of its own, put `armature-lint.mjs` and `compose.yml` from the same release, and a `.env` with exactly one identity:

  ```sh
  ARMATURE_USER=agent:lint/service          # under the instance's header resolver
  # ARMATURE_TOKEN=<the service's token>    # under oidc instead, with no ARMATURE_USER: a token sent with
  #                                         # Armature-User is a relay, written as that person
  ```

  Register its agent and write a requirement first ("Beside a remote: `serve`"), then, once the instance is up, `docker compose up -d`. It runs the file in the official Node image, joins the instance's network `armature`, publishes no port and calls the hub as `http://hub:3100`, as Armature's `docs/deployment.md` sets out for a client on the same server. Its log is `docker compose logs lint`. To update, replace `armature-lint.mjs` and run `docker compose restart lint`, which mounts the new file: `up -d` alone sees no change to `compose.yml` and leaves the container running the old one.
- **Anywhere else**, for `run`, `keep` and the requirements: Node 22 or later, and `node armature-lint.mjs …`.

## Running it

Needs Node 22 or later and a hub to read. The examples run the released file; from a checkout, `pnpm run build` writes the same file as `dist/armature-lint.mjs` (Development, below).

```sh
node armature-lint.mjs run               # main on http://localhost:3100
node armature-lint.mjs run --branch amos_unit-3 --event merge --base main
node armature-lint.mjs rules             # the catalog with its defaults
node armature-lint.mjs --version         # Lint's version, and the Armature it works with
```

```
armature-lint: main at dstusmy2prvvqssqu0k70v9qqihyd0i, as a merge

warn    coverage.uncovered
          "Describe Model Training" is Uncovered in "How AI Systems Work": no delivered item assesses it, and none in review either.
...
pass: 8 warnings, 7 for information.
```

| Option | Meaning |
| --- | --- |
| `--hub URL` | The hub's origin; else `ARMATURE_HUB_URL`, else `http://localhost:3100` |
| `--branch NAME` / `--ref COMMIT` | What to lint; `main` by default |
| `--event commit\|push\|merge` | Which of each rule's actions applies; `commit` by default |
| `--base NAME` / `--base-ref COMMIT` | The merge target, for `coverage.regressed` |
| `--policy FILE` | A policy (below) |
| `--json` | The result as JSON, the shape a check run will carry |
| `--verbose` | Each hit's record id and module |

Identity, as the other Armature tools take it: `ARMATURE_USER` (sent as `Armature-User` under the header resolver) or `ARMATURE_TOKEN` (a bearer token under `oidc`).

Exit status: **0** pass, **1** fail (a hit the policy requires), **2** could not run, a hub Lint does not work with included.

## Checking as you work: `watch`

Beside a desktop (workspace) hub, `watch` follows the hub's event feed and posts a check run on each new head of each workspace, which the desktop program and other tools show on that commit:

```sh
ARMATURE_HUB_URL=http://localhost:3101 ARMATURE_USER=you@example.edu ARMATURE_LOCAL_TOKEN=<the pairing key> \
  node armature-lint.mjs watch [--policy FILE]
```

```
armature-lint watch: following http://localhost:3101, reporting as User/you.
lint: you_unit-3 at 42d722d9…, as a commit: pass, 8 for information
```

- **With no rules set up**, it posts `lint` as a commit, under `--policy` or the defaults.
- **With a personal requirement** naming a Lint check in the program's Settings (`checks.json` in the hub's folder), it posts that check as a push, so a push you gated on Lint goes through once it passes:

  ```json
  { "requirements": [
      { "check": "lint/personal", "level": "Required",
        "params": { "rules": { "alignment.bloom-gap": { "push": "require" } } } } ] }
  ```

  A change saved on the program's Settings page reaches `watch` at once, and one made by hand within about 10 seconds: the hub's event feed tells it (Armature 2026-11-25 and later). Against an older hub, which tells nothing since the file makes no commit, `watch` looks again whenever the feed has been quiet.
- **When the remote requires a Lint check** of merges from your workspace into its parent, it also posts a preview under that check's name, its summary beginning "Preview of the remote's …". The remote's own service decides; the preview tells you beforehand.

`watch` runs until its standard input closes (as the desktop program's Tools list stops it) or it gets SIGINT or SIGTERM; from a terminal, Ctrl-C. Started before you have made a workspace, it checks the first one as soon as it is made. On a desktop that holds nothing yet, not even `main`, it says so once and looks again every 2 seconds.

## Beside a remote: `serve`

On a remote hub, `serve` is the reporter a `CheckRequirement` names. It follows the feed and, for each branch a Lint requirement binds a merge from, checks the head as a merge under that requirement's `params` and posts the run the merge gate reads. A push arrives as several commits and is checked once, at its last.

```sh
ARMATURE_HUB_URL=http://hub:3100 ARMATURE_USER=agent:lint/service node armature-lint.mjs serve   # header resolver
ARMATURE_HUB_URL=https://api.example.edu ARMATURE_TOKEN=<the service's token> node armature-lint.mjs serve   # oidc
```

Setting it up, once, by an administrator or a maintainer of `main`:

1. **Register the agent** it reports as: `POST /api/v1/users` with `{ "message": "…", "user": { "displayName": "Lint", "externalId": "agent:lint/service" } }`. Under `oidc` the agent is `agent:<client id>` of the service's credential.
2. **Write the requirement** on `main`, naming that agent as `reporter` (below, "Requirements").

`serve` answers only requirements whose check is `lint` or under `lint/` and whose `reporter` is itself; a run by anyone else counts toward nothing. It reads them again when the feed says one changed, checks every head again after the hub restarts, and waits for a hub that goes away. Under `oidc` the token is static for now, renewed by the operator.

## Keeping a hit, and dismissing one

A hit is not part of the design record until a person keeps it. `keep` names the hit by its rule and record, as `run --verbose` prints them, lints the branch's head again to find it, and writes one `DesignFinding` as you:

```sh
node armature-lint.mjs keep --rule coverage.uncovered --subject LearningObjective/describe-model-training --branch amos_unit-3
node armature-lint.mjs keep --rule coverage.uncovered --subject LearningObjective/describe-model-training --branch amos_unit-3 \
  --dismiss "Assessed by the capstone project, outside the item bank."
```

The first writes an Open finding; the second a Dismissed one, with your reason. Add `--context Module/<id>` when the subject has hits in several modules, `--fragment <id>` for one part of an item, `--base <branch>` for `coverage.regressed`. The finding names the rule (an external reference `armature/lint:<rule>`), the record (`subject`), the module (`regarding`), the part, and the commit it was judged at (`asOf`). It is written against the commit Lint just read, so a branch that moves in between writes nothing; run it again. A hit that already has an Open or Dismissed finding is refused, and the finding named. Exit status: **0** written, **1** refused, **2** could not run.

**A dismissal lowers its hit to `inform`** wherever Lint runs (`run`, `watch`, `serve`), and the hit says which finding dismissed it. It counts only when a person wrote it, not an agent, and only for that rule, record, part and module: dismissing an objective's coverage in one module leaves it standing in another. **Under a locked requirement a dismissal is shown but not honored**: only an administrator passes a locked requirement, by an override at the merge.

## Requirements

What a merge requires is a `CheckRequirement` on `main`, written by a maintainer of the branch it binds (an administrator for a locked one). Lint writes its own with your credential:

```sh
node armature-lint.mjs requirement set --check lint/team --level Required --policy team.json \
  --rationale "No objective reaches main unassessed"
node armature-lint.mjs requirement set --check lint/floor --level Required --locked --policy floor.json --rationale "…"
node armature-lint.mjs requirement revoke --check lint/team --rationale "Replaced by lint/floor"
```

`--policy` is a policy file (below), checked before it is sent; `--reporter` is the agent whose runs count, `agent:lint/service` by default; `--branch` the merge target (`main` when absent) and `--from-prefix` the sources it binds (every source when absent). Writing the same check, branch and prefix again replaces the requirement; revoking keeps it on the record with your reason. Lint writes only checks named `lint` or `lint/…`, and only on a remote: your own requirements on the desktop are the program's Settings to write.

Each requirement is its own check run, and the gate needs every Required one to pass; Lint never folds one requirement's policy into another's. `requirements` shows what they add up to for a merge:

```sh
node armature-lint.mjs requirements --target main --from amos_unit-3
```

```
  lint/team                Required  CheckRequirement/2e51…
  lint/floor               Required, locked, dismissals not honored  CheckRequirement/c943…

Rule                               lint/team   lint/floor  Gate
coverage.uncovered                 require     warn        require (lint/team)
alignment.bloom-gap                warn        require     require (lint/floor)
...
```

The gate column is the strictest action among the Required requirements; Advisory ones never refuse. Against a desktop hub it lists your personal requirements beside the remote's, which gate a push (`--event push`); `--json` gives the same as data.

## Policy

Each rule has an action at each event: `off`, `inform`, `warn` or `require`. With no policy, the defaults apply, and no default is `require`. A policy changes them:

```json
{ "rules": {
    "alignment.bloom-gap": "require",
    "coverage.uncovered": { "merge": "require" },
    "orphan.unreferenced": "off" } }
```

One action applies at every event; an object names some events and keeps the defaults for the rest. The result fails when any hit resolves to `require`. The same object is what a requirement's `params` carry on a hub, so a policy written here moves there unchanged with `requirement set`.

## The rules

| Rule | Flags |
| --- | --- |
| `coverage.uncovered` | A declared objective no delivered item assesses |
| `coverage.over-assessed` | A declared objective with more items than the threshold allows |
| `coverage.regressed` | A declared objective whose verdict is lower than on the merge target |
| `alignment.bloom-gap` | An item below the Bloom's level of an objective it assesses |
| `alignment.untargeted-objective` | An objective no activity targets |
| `alignment.formative-missing` | A declared objective no activity in its module practices with an item (no formative use) |
| `order.assessed-before-practiced` | An item used formatively before any activity that targets its objective |
| `review.self-attested-only` | An item attested only by its own author |
| `review.agent-unattested` | A record an agent created with no current affirmation of the whole record by a person |
| `orphan.unreferenced` | An artifact the design does not use; notes, findings and attestations about it, and a metric's `subject`, do not count |
| `prereq.cycle` | Objectives whose prerequisites lead back to themselves |
| `prereq.assessed-before-taught` | An objective assessed in a module before any module of its course, at or before it, teaches its prerequisite |
| `prereq.bloom-descends` | A prerequisite at a higher Bloom's level than the objective that needs it |

The three `prereq.*` rules read the hub's path read (Armature's revision 2026-11-30, ADR-0074). Against an older hub they are listed as not run, with the reason, and the other rules run as before.

Lint reports records, never people: no rule or output groups hits by author (Armature's ADR-0021). A hit becomes part of the design record only when a person keeps it as a finding (`keep`).

## Development

Needs Node 22 or later and pnpm 10 (`corepack enable` gives it).

```sh
pnpm install
pnpm run build                                # → dist/armature-lint.mjs, the file a release carries
pnpm run lint                                 # ESLint over the repo's code; it reports, and rewrites nothing
pnpm run typecheck
pnpm test                                     # the rules, the engine, the command line, watch and serve against fake hubs
ARMATURE_HUB_URL=http://localhost:3198 pnpm test   # and against a real hub serving Armature's main seed
# with a workspace hub beside it as well, for watch's contract test:
ARMATURE_HUB_URL=http://localhost:3198 ARMATURE_WORKSPACE_HUB_URL=http://localhost:3197 ARMATURE_LOCAL_TOKEN=<its key> pnpm test
```

A hub over a fresh main seed, from an Armature checkout, on a database of its own so nothing else is disturbed:

```sh
export TERMINUS_DB=armature_lint
node scripts/load_schema.js --recreate && node scripts/seed_data.js
cd app && npm run build:hub && TERMINUS_DB=armature_lint PORT=3198 HOST=127.0.0.1 node dist/server.mjs
# a workspace hub beside it, holding no workspace yet; its folder is emptied whenever the database is recreated
ARMATURE_ROLE=workspace ARMATURE_REMOTE_URL=http://localhost:3198 ARMATURE_WORKSPACE_DIR=<an empty folder> \
  ARMATURE_LOCAL_TOKEN=<its key> ARMATURE_WORKSPACE_ACTIONS=routes PORT=3197 HOST=127.0.0.1 node dist/server.mjs
```

A check run makes no commit, but the contract tests write, as the seed's designer, and reuse what they wrote: the test of `serve` registers `agent:lint/contract` and a requirement for it, Advisory and bound to the branch `lint-contract` alone, and commits once to that branch (two commits a run); the test of `keep` dismisses one hit on the branch `lint-keep-contract`, once, and on later runs checks that a second `keep` is refused; the test of `watch` makes the workspace `lint-watch` and commits once to it locally, never pushed. The seed test reads at the seed's own last commit and is not disturbed. `@armatureproject/client` and `@armatureproject/types` are pinned to an Armature commit in `package.json`; CI's contract job seeds that commit's main seed.

In an Orca worktree, `orca.yaml` runs `scripts/worktree-setup.sh`, which installs and builds; the real-hub tests' database and hubs above are one for every worktree, so only one worktree runs them at a time. `bash scripts/worktree-setup.sh --self-test` and `bash scripts/session-start.sh --self-test` check the setup and the session's start check without reaching anything real.

A release is drafted by `.github/workflows/release.yml` when a tag `v<version>` is pushed from `main`, or `v<version>-rehearsal.<n>` for a rehearsal, drafted as a prerelease. `scripts/release-tag.sh` refuses a tag whose version is not `package.json`'s (`--self-test` runs its cases); the workflow runs the checks, builds the file, checks that its `--version` names the tag's version, and drafts the release with `armature-lint.mjs`, `serve/compose.yml` and `SHA256SUMS`, its notes saying which Armature it works with. A person reads the draft and publishes it.

## License

MIT
