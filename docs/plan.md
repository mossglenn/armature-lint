# Lint: plan

*Status: L1 built 2026-11-22, L2 2026-11-25, L3 2026-11-30, and the three prerequisite rules the same day over the hub's path read; not yet released. The whole design (why Lint lives outside the hub, the hub's checks, the gate, the local runner, the catalog, the build order) is Armature's [`docs/lint-plan.md`](https://github.com/mossglenn/armature/blob/main/docs/lint-plan.md), with ADR-0070 behind it. This file holds what is Lint's alone: the decisions taken in this repository, the choices made while building, and where each step stands.*

## 1. Where it stands

| Step | What | State |
| --- | --- | --- |
| **L1** | `@armature/lint` (the engine, ten rules), `armature-lint run` and `rules`, policy from a local file | Built 2026-11-22 |
| **L2** | `armature-lint watch` against a workspace hub; `armature-lint serve` against a remote, posting runs as the agent its requirements name (`agent:lint/service` by convention) | Built 2026-11-25; the program's Tools list that starts `watch` is Armature's step P1 |
| **L3** | `keep` (a hit as a `DesignFinding`), suppression by a Dismissed finding, `requirement set` and `revoke`, and `requirements`, the read that replaces layering (§2, decision 8) | Built 2026-11-30; a small interface for policy and triage waits until the command line proves not enough. After it the same day: `watch` waits quietly for a first workspace, and contract tests of `watch` and `keep` (§8) |
| **Prerequisites** | `prereq.cycle`, `prereq.assessed-before-taught`, `prereq.bloom-descends`, over the hub's path read (Armature's ADR-0074, revision 2026-11-30) | Built 2026-11-30 (§2, decisions 12 to 15) |

## 2. Decisions taken (Amos)

On 2026-11-22, for L1:

1. **This repository:** `mossglenn/armature-lint`, public, MIT, beside `armature-mcp`.
2. **Ten rules in L1, as planned.** `prereq.cycle`, `prereq.assessed-before-taught` and `prereq.bloom-descends` wait for the path read, so that Lint stays one of the clients the path read's ADR is tested against, rather than hand-coding traversals over the export and never needing it.
3. **"Rule" is kept** for what Lint's catalog holds, accepting the collision with Armature's naming vocabulary, which gives "rule" to the hub's invariants in what people read (its row "A rule", collision 19). A note on that row says Lint's rules are a check's, advisory, never the hub's.

On 2026-11-25, for L2:

4. **Lint installed with no rules set up still runs.** `watch` posts a run under the check name `lint`, as a `commit`, with `--policy` or the defaults, on every workspace head that no personal Lint requirement binds. The run counts toward nothing; it is the status a person sees on their commit.
5. **A static token for `serve` under `oidc`:** `ARMATURE_TOKEN`, renewed by the operator. The client credentials grant (the viewer's `viewerToken.ts`, with its rule that a secret travels only over `https`) comes when the service is first deployed on an instance under `oidc`.
6. **No `detailsUrl` pages yet.** A run carries its summary and counts; `armature-lint run --ref <commit>` reproduces its detail exactly, since a run is recomputable. Pages come when someone reads runs on a remote.
7. **A sweep, not a stored cursor.** On start, after `hub.started`, and when the hub cannot resume from a cursor, the loop checks every head again, skipping a head that already holds its own run under the same check and hash. No state file.

On 2026-11-30, for L3, each as recommended:

8. **Each requirement stands alone; no layering into one run.** The hub's merge gate judges every applicable Required requirement by itself, by a run under that requirement's own `paramsHash` (ADR-0070 decision 6). A run made from several requirements' `params` would depend on settings outside its hash, so a changed locked requirement would leave the branch requirement's old run satisfying the gate, and the sweep's rule of skipping a head already checked under the hash would no longer be safe. A locked floor is enforced anyway, by its own run; a branch cannot loosen it. What the plan called `effective()` (Armature's lint plan §12) is a read instead: `armature-lint requirements` lists, for a merge or a push, each Lint requirement that applies, each rule's action under each, and the strictest among the Required ones.
9. **A dismissal is not honored under a locked requirement.** A hit with a standing Dismissed finding counts as `inform` under an unlocked requirement, a personal one and a local run. Under a locked one the dismissal is shown and the hit keeps its action, since only an administrator passes a locked requirement, by an override at the merge (ADR-0070 decision 6); otherwise a branch owner could pass an administrator's floor by dismissing on their own branch. A dismissal counts only when a person wrote it, never an agent.
10. **A dismissal answers a hit by its rule, subject, part and module.** The finding's `ExternalRef` is `armature/lint:<rule>`, its `subject` holds the hit's subject, its `fragmentId` is the hit's, and its `regarding` is the hit's context (the module, for the coverage, triangle and order rules), so a dismissal in one module leaves the same objective's hit in another standing.
11. **`keep` names a hit by rule and record**, as `run --verbose` prints them, rather than walking the hits interactively: it scripts and tests plainly, and a triage interface can come later on the same pieces.

On 2026-11-30, for the prerequisite rules, each as recommended, decided with Armature's ADR-0074 (the path read) on one decision page:

12. **Against a hub without the path read, the three rules are not run, and the result says so**, as `coverage.regressed` does without a base. Lint does not fall back to walking the export: decision 2 kept these rules for the read.
13. **`prereq.assessed-before-taught` takes direct prerequisites.** An objective is *assessed in* a module when an item assessing it is placed in one of the module's assessments; a prerequisite is *taught in* a module when an activity targeting it is placed there, directly or through a lesson. A hit when no module of the same course with a `sequence` at or before the assessing module's teaches the prerequisite; a module with no `sequence` is not compared.
14. **`prereq.bloom-descends` compares direct pairs**, both levels set, the prerequisite strictly higher; not along the closure.
15. **`prereq.cycle` reports one hit per cycle**, on its objective with the lowest id, the message naming the chain in order.

## 3. Choices made in building, open to overrule

In L1:

- **Every read at one commit.** The export is read first, at the branch or commit asked for; every later read names the commit the export was served from (`load.ts`).
- **The hub's derivations are reused, never recomputed.** Coverage verdicts and Bloom gaps come from the coverage and alignment reads, so Lint cannot disagree with the viewer about what "Uncovered" means. Only what no read gives is computed here: reverse references, a module's triangle, a formative use against teaching order.
- **`order.assessed-before-practiced` reads formative uses only.** An `Assessment` has no place in a module's teaching order (it names its module and nothing more), so a summative placement cannot come "before" an activity. The rule flags an item used formatively (ADR-0061) earlier than every activity in the module that targets its objective. When assessments join the module-content read (Armature's SESSION.md item 11, carried), the rule can follow them.
- **An attestation on one part counts as an attestation of the record**, in both review rules: they ask whether anyone else looked, not whether every part was affirmed.
- **`review.agent-unattested` needs a current affirmation:** an Affirmed attestation by a person that the attestations read calls `Stale` does not count, and the hit says it was affirmed only before the latest change. Without the read (a snapshot built by hand), the export's attestations stand.
- **`orphan.unreferenced` counts every reference field**, as the impact read does (a note's `subject` included), and leaves out what nothing references by design: `Course`, `DesignNote`, `DesignFinding`, `LearningMetric`. Relationship documents are not artifacts and are never checked.
- **`coverage.regressed` ranks OverAssessed with FullyAssessed**, so a move between them is no regression; a declaration the target lacks is not compared.
- **A triangle's summative side** is any item with a placement in the module's assessments, delivered or in review.
- **The policy file's shape is the future `params`:** `{ "rules": { "<id>": action | { "commit"?, "push"?, "merge"? } } }`, one parser for both. A rule id this Lint does not know is a warning, so a policy written for a newer Lint still runs; an unknown action or event is an error.
- **`HUB_REVISION` is 2026-11-20**, what remote instances serve (Armature's `REMOTE_REVISION`); every route L1 reads is older.
- **The export is read under the `full` profile,** since the review rules need to tell an agent from a person (`User.externalId` under `agent:`). Under `oidc` a caller who is not a maintainer gets the users its records name, which is all these rules use.

In L2 (`follow.ts`, `modes.ts`, `report.ts`; the reasons are at the top of each):

- **Two commands, one loop.** `watch` refuses a remote hub and `serve` a workspace hub, each naming the other command; both refuse a hub without `armature/checks`. A hub unreachable at start is exit 2, left to whatever started the process (the Tools list's backoff, a container's restart policy); once following, an unreachable hub is waited for, the delay doubling from 1 s to 30 s.
- **`serve` answers only the requirements that name it as `reporter`**, since a run by anyone else counts toward nothing (the hub's trust rule). It reads the `Active` `CheckRequirement`s on `main` whose check is `lint` or under `lint/`, and their `paramsHash` from `GET /checks/requirements` once per distinct target, again on `requirement.changed`.
- **Which branches `serve` checks:** every branch a requirement binds a merge from: into another branch than itself (any branch, when the requirement is `locked`), from a source its `fromPrefix` admits. `main` is never a source, since a merge from `main` is how a branch brings it in and no gate stops it. The event is `merge` and the requirement's target is the base for `coverage.regressed`. It does not wait for a merge request to be opened: a run already at the head is what lets the merge through at once.
- **One run per check name and hash at a commit.** Two requirements with the same check and params but different targets would differ only in `coverage.regressed`; the gate reads the newest run under the hash, so the first target's stands for both.
- **What `watch` posts on a workspace head:** each personal Lint requirement (from `checks.json`) as a `push` under its hash, or, with none, `lint` as a `commit` (decision 4); and a preview of each remote Lint requirement mirrored for the workspace's merge into its parent (`from` in its record), as a `merge` under the remote's check name and hash, its summary beginning "Preview of the remote's …", unless a personal requirement has the same name. `main` there is the remote's mirror and is never checked.
- **A push is checked once, at its last commit.** After an answer with events the loop waits 500 ms and drains what followed (up to ten answers) before checking, keeping the newest commit per branch.
- **`watch` holds the feed for 10 s, and against an older hub sweeps after every quiet answer.** A personal requirement lives in `checks.json`, which the program's Settings writes without a commit; the rehearsal found a push left `checks_pending` after the file changed, since the feed told nothing of it. Armature added the event the same day (its revision 2026-11-25; ADR-0070's note of that day): a workspace hub at that revision tells the change as `requirement.changed` with `personal`, which `watch` answers with a sweep like any requirement change, and the program's own save wakes it at once. Against such a hub `watch` no longer sweeps when the feed is quiet; against an older one it does, a head already checked under the current hash costing three reads on loopback. Which it is, `watch` reads from `GET /discover`'s `versions` (`PERSONAL_EVENTS_REVISION`), still asking for `HUB_REVISION`, so either hub answers it. It keeps the 10 s hold on both, since a file edited by hand wakes no request and is told, or swept for, at the next answer.
- **An `error` run only for what would fail the same way again.** A requirement whose `params` are not a Lint policy, or a read the hub refuses with a 4xx (a 403 for a branch this identity may not read), gets an `error` run saying so, which the gate reads as not satisfied. A hub down or failing (no answer, a 5xx) gets no run: the loop retries the same commit, since an `error` run would stand at that head as a failed check and the sweep would skip it. The same for the merge target's coverage: a target the hub does not hold leaves `coverage.regressed` not run, a failing read is retried rather than taken as nothing regressed. A commit the hub no longer holds is skipped.
- **A hub holding nothing yet is waited for, not retried** (2026-11-30, after L3). A workspace hub before its first workspace is cloned has no `main`, so its feed and `users/me` are 404 `unknown_ref`; the Tools list starts `watch` as soon as the hub listens, so this is the usual first state, seen 2026-11-26 as a warning line per retry and waits doubling to 30 s. `watch` now says once that the computer holds no workspace, looks again every 2 s without a line, and asks who it is once the hub holds something, so a sweep can tell its own runs from then on.
- **`watch` ends when its standard input closes** (unless that is a terminal), as the Tools list stops what it started; `serve` ignores its standard input, which a container gives as already closed. Both end on SIGINT and SIGTERM.
- **The seed test reads at the seed's last commit,** the newest on `main` whose message starts "Seed demo data:", since the contract test of `serve` writes to `main` and may run beside it.

In L3 (`findings.ts`, `keep.ts`, `requirements.ts`; the reasons are at the top of each):

- **Suppression is in the engine, from the export.** The export already carries every `DesignFinding` and the users its records name, so `run`, `watch` and `serve` all honor a dismissal with no new read. A dismissed hit names its finding, honored or not, in the printed result and the JSON.
- **A person's act is a finding whose `createdBy` is a registered `User` that is not an agent.** A finding with no author (written outside the API) does not count either. When several dismissals answer one hit, the first by id stands, so the answer does not depend on the export's order.
- **A run says how many hits a dismissal lowered**, `dismissed` in its `counts`, and how many a locked requirement set aside, `dismissalsNotHonored`, each only when not zero. Whether a requirement is locked is not in its `paramsHash`, so these are how a sweep tells a run made under the other setting: a requirement locked (or unlocked) with the same `params` gets a new run at the same head, which the gate reads as the newest.
- **`keep` lints the branch's head again with the one rule, and writes against that commit** (`If-Match`), so a finding is never about a state other than the one that showed the hit; a branch that moved is 412 and nothing is written. Without `--context` or `--fragment` it takes the subject's one hit and refuses when there are several, naming them. A hit with an Open or Dismissed finding is refused, naming it; an Addressed one does not stand in the way, since the hit came back.
- **What `keep` writes:** `finding` is the hit's message, `label` "Lint <rule>: <the subject's label>", `asOf` the commit linted, `status` Open or, with `--dismiss <reason>`, Dismissed with the reason as `resolutionRationale`. The commit message says Keep or Dismiss, the rule and the records by label.
- **`requirement set` writes only Lint's checks and only on a remote.** A check not named `lint` or `lint/…` is refused, the `params` are read as a policy before they are sent (unknown rules a warning, as for `--policy`), `--reporter` takes an agent's `externalId` (`agent:lint/service` by default) or `User/<id>`, and `--level` and `--rationale` are required, since every change to what a merge requires carries its reason. Against a workspace hub it refuses: a person's own requirements are the desktop program's Settings to write (ADR-0070 decision 8). The hub authorizes the write (403 `forbidden` for a person who may not).
- **`requirement revoke` names a requirement by check, branch and source prefix**, the three its key is made from, and writes it back whole with `status: Revoked` and the reason; it never deletes.
- **The gate column of `requirements` counts Required requirements only**, Advisory ones never refusing; a requirement whose `params` are not a policy shows `error` in its column, as its run would be.

For the prerequisite rules (`rules/prereq.ts`, `load.ts`; the reasons are at the top of each):

- **One walk per snapshot.** `load.ts` asks the hub once, at the snapshot's commit, for `from=LearningObjective&path=(<PrerequisiteRecord.objective >prerequisite){1,10}`: its one-hop paths are the direct pairs, its paths marked `cycle` the cycles, and its nodes carry each objective's Bloom's level. A 404 (a hub older than the read) or a 422 `path_too_large` leaves the three rules not run with the reason; any other failure fails the snapshot as every other read's does.
- **A pair's hit is on its `PrerequisiteRecord`**, the decision a person would revisit, keep or dismiss; `assessed-before-taught` adds the assessing module as its context, so one record's hits in two modules are kept or dismissed apart. A cycle is on its objective with the lowest id (decision 15), the records and other objectives in `related`.
- **A cycle reached from outside is reported as the cycle alone**, the stretch from the node's first visit to its return; the same cycle found from several starts is one hit.
- **`assessed-before-taught` names the later module when there is one**: "first taught in …, later in the course", else "taught in no module of the course at or before it".
- **Defaults as Armature's lint plan §13 gives them:** `prereq.cycle` warns at every event; the other two are off at a commit and inform at a push and a merge.

## 4. The rules

`armature-lint rules` prints them with their defaults; `src/rules/` holds one file per family, each with its reasoning at the top. Defaults are quiet by design (Armature's lint plan §13): no rule requires anything without a policy.

| Rule | Scope | commit | push | merge | Reads |
| --- | --- | --- | --- | --- | --- |
| `coverage.uncovered` | graph | inform | warn | warn | coverage |
| `coverage.over-assessed` | graph | inform | inform | inform | coverage |
| `coverage.regressed` | graph | off | warn | warn | coverage at the ref and at `--base` |
| `alignment.bloom-gap` | graph | inform | warn | warn | alignment |
| `alignment.untargeted-objective` | graph | inform | warn | warn | alignment |
| `alignment.triangle-incomplete` | graph | off | inform | inform | coverage, module content, export |
| `order.assessed-before-practiced` | graph | inform | warn | warn | module content, export |
| `review.self-attested-only` | document | off | inform | inform | export |
| `review.agent-unattested` | document | inform | warn | warn | export, attestations |
| `orphan.unreferenced` | graph | off | inform | inform | export |
| `prereq.cycle` | graph | warn | warn | warn | paths |
| `prereq.assessed-before-taught` | graph | off | inform | inform | paths, module content, export |
| `prereq.bloom-descends` | graph | off | inform | inform | paths |

## 5. The seed, reviewed (L1's exit)

The plan's exit for L1 asks for the seed's results reviewed so the defaults aren't noisy. `test/seed.test.ts` holds them as a snapshot, run in CI against Armature's main seed at the pinned commit. At a merge: **8 warnings, 7 for information, pass**; at a commit, 8 for information. *Held unchanged when the pin moved from `3018c27` to `61fd313` (2026-11-30), the seed being the same; the prerequisite rules then added the two lines below.* *With the prerequisite rules (2026-11-30), reviewed again: at a push and a merge, **8 warnings, 9 for information**, the two new lines `prereq.assessed-before-taught` on the record "Write Effective Prompts needs Evaluate AI-Generated Objectives", in Module 2 and Module 3, where the first is assessed and the second is taught nowhere. True of the seed, whose only activities are Module 1's (the same gap as `alignment.untargeted-objective`'s). No cycle, no prerequisite above its objective's level. At a commit, unchanged.*

- **`coverage.uncovered`, 3 warnings:** Describe Model Training (no item at all; the seed's draft item assesses nothing), Identify AI Limitations and Evaluate Appropriate AI Use (each with one item in review, which the hit says). The seed holds these to show the projected figure.
- **`alignment.untargeted-objective`, 5 warnings:** only Module 1 has activities in the seed; Modules 2 and 3 have none. True of the seed, and the loudest part of the result.
- **`alignment.triangle-incomplete`, 7 for information:** every declaration lacks a formative use (the seed's one formative use is of an item that assesses nothing), and the rule repeats the two above per module.
- **Quiet:** no item below its objective's level, nothing over-assessed, no orphan, no agent-created record, no self-attested item (the one attestation is the reviewer's, of the designer's item).

Two overlaps for Amos's review, left as they are: the triangle's "no activity" restates `untargeted-objective` per module, and its "no placed item" restates `coverage.uncovered`. The triangle is off at commit and informational elsewhere, so the overlap costs lines, not verdicts. Narrowing it to the formative side alone would remove the repetition and make it a different rule.

## 6. L2, rehearsed (its exit)

Armature's lint plan §15 gives L2 two exits: a commit on the desktop shows a lint status within 5 s on the seed, and the service survives a hub restart without missing a head. Both were rehearsed on 2026-11-25 against hubs built from Armature's `main` (revision 2026-11-21): a remote on port 3198 over a fresh main seed, and a workspace hub on port 3197 cloned from it, its action routes on, running the built `dist/armature-lint.mjs`.

- **`watch`, a local commit:** its run was on the workspace hub 535 ms after the write returned, the 500 ms settle included. Started again on the same head, the sweep posted nothing, the run already being there. Closing its standard input ended it in 9 ms, exit 0.
- **The push gate:** with `checks.json` requiring `coverage.uncovered` at a push, `lint/personal` failed (3 required) and the push was 422 `checks_failed`. With the file changed to `warn`, the push was 409 `checks_pending` at once (the choice in §3 that this found: before it, the push stayed pending until the next commit) and, 12 s later, 200 with `lint/personal` passing. Against a workspace hub at revision 2026-11-25, rehearsed later that day: no line and no run during 12 quiet seconds, and after a hand edit of the file a run under the new hash 8.5 s later (told at the feed's next answer) and the push 200; the program's own save, which wakes the feed at once, is held by Armature's `core.test.ts`.
- **`serve`, a commit on a bound branch:** its run, by the requirement's agent under the hub's hash, within 5 s, asserted by `test/serve.contract.test.ts` in CI as well. A restart of the hub is tested against the fake hub (`hub.started`, then a sweep that finds a head moved while the hub was down), since the contract test cannot restart the hub it is given.

## 7. L3, rehearsed

Against a hub built from Armature's `main` (`ffbd17f`, revision 2026-11-25) on port 3198 over a fresh main seed, as `demo-designer@example.edu`, on a branch `l3-rehearsal` from `main`:

- **`run`** with `coverage.uncovered` required at a merge: FAIL, 3 required.
- **`keep --dismiss`** on Describe Model Training wrote one `DesignFinding` as the designer (`createdBy` filled by the hub, `asOf` the commit linted, `regarding` the module, the `ExternalRef` kept); a second `keep` of the same hit was refused, naming it. **`run`** again: 2 required, the dismissed hit for information, naming its finding.
- **`requirement set`** wrote `lint/team` (Required) and `lint/floor` (Required, locked) on `main`; the reviewer, who holds no grant, was refused by the hub (403 `forbidden`). **`requirements --from l3-rehearsal`** showed both, `lint/floor`'s dismissals not honored, and the gate's strictest per rule. **`requirement revoke`** revoked both, kept on the record.
- With the hub's tests and the reviewed seed snapshot: 94 tests pass against it, the snapshot unchanged (the seed holds no Lint finding).

## 8. Verification

`pnpm test` runs a failing and a passing case for each rule over hand-built snapshots (`test/fixtures.ts`), the engine and the policy, and the command line against a fake hub that records what it was asked (every read after the export names the export's commit). With `ARMATURE_HUB_URL` set, `test/seed.test.ts` runs against a real hub as well: CI's `contract` job seeds Armature's main seed at the commit `package.json` pins and starts its hub, as `armature-mcp`'s CI does with the ICICLE seed.

Since L2, `test/follow.test.ts` drives `watch` and `serve` against a hub that remembers (`test/hub.ts`: branches, the feed and its cursor, runs, requirements, workspaces, personal requirements), with the feed's held request running a test's next step: which branches and check names, the settle, a restart, a lost cursor, a changed requirement, an unreachable hub and the doubling wait, a head already checked, a personal requirement changed without a commit, the local policy, the signal, each role refused. `test/serve.contract.test.ts` runs `serve` against the real hub; it registers `agent:lint/contract` and an Advisory requirement bound by `fromPrefix` to the branch `lint-contract` alone, reused on every run, so a local database grows by two commits a run and CI's is fresh. *Since 2026-11-30, after L3:* `test/watch.contract.test.ts` runs `watch` against a real workspace hub, which CI's contract job starts beside the remote holding no workspace, as the Tools list starts `watch`: it waits quietly, the test makes the workspace `lint-watch`, its head gets a run, and a local commit gets one within 5 s (L2's exit for the runner).

Since L3, `test/findings.test.ts` holds suppression on hand-built snapshots: the one hit a dismissal answers lowered and the other module's not, not honored when the caller says so, an agent's or an authorless finding not counted, Open and Addressed not counted, each part of the match (rule, `ExternalRef` system, subject, part, module) and the first by id. `test/keep.test.ts` and `test/requirements.test.ts` drive `keep`, `requirements`, `requirement set` and `revoke` against the hub that remembers, which now takes a batch write with `If-Match` (a commit landing between the read and the write is 412, nothing written); `test/follow.test.ts` has `serve` honoring a dismissal under an unlocked requirement, not under a locked one, and checking the head again when the lock changes with the same `params`. *Since 2026-11-30, after L3:* `test/keep.contract.test.ts` writes a dismissal through the real pipeline on the branch `lint-keep-contract` (the hub filling `createdBy` and the commit) and lints again: the hit lowered and the seed's two other Uncovered objectives still failing a merge that requires the rule, the dismissal set aside under a locked requirement. A finding's commit makes its branch undeletable, so the branch is reused, and a later run checks instead that a second `keep` is refused, naming the standing dismissal.

Since the prerequisite rules (2026-11-30): `test/rules/prereq.test.ts` holds a failing and a passing case for each over hand-built path-read answers (a cycle found from three starts reported once, one reached from outside reported without the way in, the closure left out of the Bloom comparison, an unsequenced module and another course left uncompared) and the three rules not run with the reason when the walk is absent; `test/cli.test.ts` checks that the walk is asked for at the export's commit, that an older hub's 404 is reported as not run, and that a cycle in the hub's answer warns. Against the real hub, the seed test's reviewed snapshot holds the two `assessed-before-taught` lines of §5.
