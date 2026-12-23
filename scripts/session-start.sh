#!/bin/bash
# session-start.sh
# Lint's session-start check, run by Claude Code as a SessionStart hook (.claude/settings.json)
# before the session's first prompt. The check is armature-practice's
# scripts/session-preflight.sh, shared by the Armature repos (armature-practice GitHub issue #31):
# this passes it what is Lint's alone, its branch names, what a fresh worktree lacks until
# scripts/worktree-setup.sh has run, and that the real-hub tests' hub is shared, and reports the
# one thing the shared script cannot: that ~/Dev/armature-practice is missing, in which case
# CLAUDE.md's imports and the close load nothing and say nothing. Taken from Quiver's
# scripts/session-start.sh.
#
# It reads files only and never fails the session: whatever goes wrong, it exits 0.
#
# Usage:
#   bash scripts/session-start.sh              # the hook: JSON for Claude Code on stdout
#   bash scripts/session-start.sh --text       # the same findings as plain lines
#   bash scripts/session-start.sh --self-test  # the fallback and the arguments, against a temporary
#                                              # home and a stand-in for the shared script

set -uo pipefail

# Lint's own facts for the shared check, one argument per line, for a checkout.
lint_args() {
  local project=${1-}
  printf '%s\n' --project "$project"
  # CLAUDE.md, Branches and commits: l<n>/<topic> for a step of the plan, review/<topic> and
  # docs/<topic>. The close commits on main, which the shared check always allows.
  printf '%s\n' --branch 'l[0-9]*/?*' --branch 'review/?*' --branch 'docs/?*'
  printf '%s\n' --needs node_modules \
    "setup has not run in this worktree (no node_modules), so ESLint, the type-check and the tests cannot run: run bash scripts/worktree-setup.sh, or check Orca's Project Settings -> Worktree hooks"
  printf '%s\n' --needs dist/armature-lint.mjs \
    "setup's build did not finish (no dist/armature-lint.mjs), so the command line as README.md shows it does not run: run bash scripts/worktree-setup.sh again"
  printf '%s\n' --note \
    "the real-hub tests' database (armature_lint) and hubs (3198, and the workspace hub on 3197) are one for every worktree (CLAUDE.md, Build and test), and the tests write and reuse what they wrote: only one worktree runs them at a time, and lsof -iTCP:3198 -sTCP:LISTEN says whether a hub is already up"
}

# The hook's answer when the shared script is absent, which it cannot give itself: either
# armature-practice is not on this machine at all, or its checkout is older than the shared check.
missing_practice() {
  local mode=${1-} home=${2-} text line
  if [ -f "$home/Dev/armature-practice/claude/practice.md" ]; then
    line="- MISSING: ~/Dev/armature-practice has no scripts/session-preflight.sh, so its checkout is older than the shared start check and the rest of this check cannot run; the rules themselves load. Pull it: git -C ~/Dev/armature-practice pull"
  else
    line="- MISSING: ~/Dev/armature-practice is not on this machine, so practice.md, hub-client.md and the close load nothing and say nothing, and the rest of this check cannot run (CLAUDE.md, \"Where this repo's instructions live\"): clone it with gh repo clone mossglenn/armature-practice ~/Dev/armature-practice"
  fi
  text="Session-start check (scripts/session-start.sh, run by .claude/settings.json):
$line
Report each MISSING line in the start's report, before anything else: each is something this session would otherwise lack without knowing it."
  if [ "$mode" = --text ] || ! command -v python3 >/dev/null 2>&1; then
    printf '%s\n' "$text"
    return 0
  fi
  python3 -I -c 'import json, sys
print(json.dumps({"hookSpecificOutput": {"hookEventName": "SessionStart", "additionalContext": sys.argv[1]},
                  "systemMessage": "Session-start check: 1 missing; the session will report them."}))' "$text" \
    || printf '%s\n' "$text"
}

# Runs the check for a checkout and a home: the shared script with Lint's arguments, or the
# fallback when it is absent.
run() {
  local project=${1-} home=${2-} mode=${3-} shared line args=()
  shared="$home/Dev/armature-practice/scripts/session-preflight.sh"
  if [ ! -f "$shared" ]; then
    missing_practice "$mode" "$home"
    return 0
  fi
  while IFS= read -r line; do args+=("$line"); done < <(lint_args "$project")
  [ -z "$mode" ] || args+=("$mode")
  HOME="$home" bash "$shared" "${args[@]}" || true
}

self_test_fails=0
check() {
  local label=$1 got=$2 expected=$3
  if [ "$got" = "$expected" ]; then
    printf '  ok    %-34s %s\n' "$label" "$got"
  else
    printf '  FAIL  %-34s %s, expected %s\n' "$label" "$got" "$expected"
    self_test_fails=$((self_test_fails + 1))
  fi
}

self_test() {
  local tmp home project out
  echo "session-start.sh --self-test"
  tmp=$(mktemp -d)
  home="$tmp/home" project="$tmp/wt"
  mkdir -p "$home" "$project"

  echo "  armature-practice missing: said here, since the shared script cannot"
  out=$(run "$project" "$home" "")
  check "the hook's JSON, one missing" \
    "$(printf '%s' "$out" | python3 -I -c 'import json,sys; d=json.load(sys.stdin); print(d["systemMessage"].split(";")[0], "armature-practice is not on" in d["hookSpecificOutput"]["additionalContext"])')" \
    "Session-start check: 1 missing True"
  check "--text, the MISSING line" "$(run "$project" "$home" --text | grep -c '^- MISSING: ~/Dev/armature-practice is not on')" 1
  mkdir -p "$home/Dev/armature-practice/claude"
  printf 'practice\n' > "$home/Dev/armature-practice/claude/practice.md"
  check "present but behind: pull, not clone" "$(run "$project" "$home" --text | grep -c '^- MISSING: .*older than the shared start check.*pull$')" 1

  echo "  armature-practice present: the shared script gets Lint's arguments"
  mkdir -p "$home/Dev/armature-practice/scripts"
  # A stand-in that prints each argument on a line of its own, and HOME, so the case sees exactly
  # what the real one would be given.
  printf '#!/bin/bash\necho "HOME=$HOME"\nfor a in "$@"; do echo "arg:$a"; done\n' \
    > "$home/Dev/armature-practice/scripts/session-preflight.sh"
  out=$(run "$project" "$home" --text)
  check "the home passed on" "$(printf '%s\n' "$out" | grep -c "^HOME=$home\$")" 1
  check "the checkout" "$(printf '%s\n' "$out" | grep -A1 '^arg:--project$' | tail -n 1)" "arg:$project"
  check "three branch globs" "$(printf '%s\n' "$out" | grep -c '^arg:--branch$')" 3
  check "l<n>/ among them" "$(printf '%s\n' "$out" | grep -c '^arg:l\[0-9\]\*/?\*$')" 1
  check "two needs" "$(printf '%s\n' "$out" | grep -c '^arg:--needs$')" 2
  check "the build among them" "$(printf '%s\n' "$out" | grep -c '^arg:dist/armature-lint.mjs$')" 1
  check "the shared hub's note" "$(printf '%s\n' "$out" | grep -c '^arg:the real-hub tests.*only one worktree runs them')" 1
  check "--text passed on, last" "$(printf '%s\n' "$out" | tail -n 1)" "arg:--text"
  check "no mode, no extra argument" "$(run "$project" "$home" "" | grep -c '^arg:--text$')" 0

  echo "  the globs against this repository's branch names"
  local b glob matched
  for b in l3/findings-and-requirements review/plan-3-and-5 docs/orca-worktree-setup \
           mossglenn/oyster l/x lx/y docs/ ci/linter; do
    matched=no
    for glob in 'l[0-9]*/?*' 'review/?*' 'docs/?*'; do
      # shellcheck disable=SC2053  # the right side is a glob on purpose
      if [[ $b == $glob ]]; then matched=yes; fi
    done
    case "$b" in
      l3/*|review/*|docs/orca*) check "$b" "$matched" yes ;;
      *) check "$b" "$matched" no ;;
    esac
  done

  rm -rf "$tmp"
  if [ "$self_test_fails" -ne 0 ]; then
    echo "FAIL  $self_test_fails case(s) wrong"
    exit 1
  fi
  echo "PASS  every case"
}

if [ "${1-}" = "--self-test" ]; then
  self_test
  exit 0
fi

project=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
mode=""
[ "${1-}" != "--text" ] || mode=--text
run "$project" "$HOME" "$mode"
exit 0
