#!/bin/bash
# release-tag.sh
# Says what a pushed tag releases, for .github/workflows/release.yml, and refuses a tag that does
# not match package.json (GitHub issue #21): the tag and the file name one version, so a release
# cannot carry a file whose `armature-lint --version` says another.
#
#   v<version>                  a release of package.json's version: prints "release"
#   v<version>-rehearsal.<n>    a rehearsal of it, published as a prerelease: prints "prerelease"
#
# Anything else, or a version other than package.json's, exits 1 with the reason on standard
# error, and the workflow stops before it builds or drafts anything.
#
# Usage:
#   bash scripts/release-tag.sh <tag> [package.json]   # what the tag releases
#   bash scripts/release-tag.sh --self-test            # every case against temporary files

set -euo pipefail

# package.json's "version", read with Node, which the workflow and every checkout have.
version_of() {
  node -e 'process.stdout.write(String(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).version ?? ""))' "$1"
}

kind_of() {
  local tag=${1-} file=${2-package.json} version
  version=$(version_of "$file") || { echo "release-tag.sh: cannot read the version in $file." >&2; return 1; }
  if [ -z "$version" ]; then echo "release-tag.sh: $file names no version." >&2; return 1; fi
  case "$tag" in
    "v$version") echo release ;;
    "v$version"-rehearsal.*)
      if [[ "${tag#"v$version"-rehearsal.}" =~ ^[1-9][0-9]*$ ]]; then echo prerelease
      else echo "release-tag.sh: $tag: a rehearsal is v$version-rehearsal.<n>, n a number from 1." >&2; return 1; fi ;;
    v*) echo "release-tag.sh: $tag does not match package.json's version, $version: tag v$version, or move package.json first." >&2; return 1 ;;
    *) echo "release-tag.sh: $tag is not a release tag (v<version>, or v<version>-rehearsal.<n>)." >&2; return 1 ;;
  esac
}

self_test() {
  local tmp failures=0
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' RETURN
  printf '{"name":"x","version":"0.1.0"}' > "$tmp/package.json"
  printf '{"name":"x"}' > "$tmp/none.json"
  expect() { # expect <want: release|prerelease|refused> <tag> [file]
    local want=$1 tag=$2 file=${3-$tmp/package.json} got
    if got=$(kind_of "$tag" "$file" 2>/dev/null); then :; else got=refused; fi
    if [ "$got" = "$want" ]; then echo "ok   $tag -> $got"; else echo "FAIL $tag -> $got, wanted $want"; failures=$((failures + 1)); fi
  }
  expect release v0.1.0
  expect prerelease v0.1.0-rehearsal.1
  expect prerelease v0.1.0-rehearsal.12
  expect refused v0.1.0-rehearsal.0
  expect refused v0.1.0-rehearsal.
  expect refused v0.1.0-rehearsal.x
  expect refused v0.1.0-beta.1
  expect refused v0.2.0
  expect refused v0.1
  expect refused 0.1.0
  expect refused lint-0.1.0
  expect refused v0.1.0 "$tmp/none.json"
  expect refused v0.1.0 "$tmp/missing.json"
  # The control: the real package.json's own version is accepted, so the cases above are not
  # refusing everything.
  expect release "v$(version_of "$(dirname "$0")/../package.json")" "$(dirname "$0")/../package.json"
  if [ "$failures" -gt 0 ]; then echo "release-tag.sh --self-test: $failures failed." >&2; return 1; fi
  echo "release-tag.sh --self-test: every case passed."
}

if [ "${1-}" = "--self-test" ]; then self_test; exit; fi
if [ $# -lt 1 ]; then echo "Usage: bash scripts/release-tag.sh <tag> [package.json] | --self-test" >&2; exit 2; fi
kind_of "$@"
