#!/usr/bin/env bash
# One short command for the installers of os-spaces and DotNaos projects.
#
#   curl -fsSL https://os-spaces.github.io/install.sh | bash -s <repository> [ref] [-- arguments]
#   curl -fsSL https://os-spaces.github.io/install.sh | bash -s DotNaos/<repository> [ref] [-- arguments]
#
# This file holds no project and no code of any tool. With your own GitHub
# sign-in it asks the GitHub CLI for the file `get.sh` of that repository and
# runs it. What gets installed is decided by that file alone.
#
# <repository>   a repository of os-spaces, or `DotNaos/<repository>`
# [ref]          a branch, tag or commit; the default branch when left out
# [-- arguments] passed to get.sh unchanged
#
# get.sh receives INSTALL_REPOSITORY (owner/name), INSTALL_REF (the ref asked
# for) and INSTALL_COMMIT (the commit it resolved to).

set -euo pipefail

main() {
  local target="" ref="" owner repository default commit workdir
  local -a rest=()

  say() { printf 'install: %s\n' "$*" >&2; }
  fail() { say "$*"; exit 1; }
  usage() {
    say "usage: curl -fsSL https://os-spaces.github.io/install.sh | bash -s <repository> [ref] [-- arguments]"
    say "       <repository> is a repository of os-spaces, or DotNaos/<repository>"
    exit 2
  }

  while [ $# -gt 0 ]; do
    case "$1" in
      --) shift; rest=("$@"); break ;;
      -*) usage ;;
      *)
        if [ -z "$target" ]; then target="$1"
        elif [ -z "$ref" ]; then ref="$1"
        else usage
        fi
        shift
        ;;
    esac
  done
  [ -n "$target" ] || usage

  case "$target" in
    */*/*) fail "'$target' is not a repository: write <repository> or DotNaos/<repository>" ;;
    */*) owner="${target%%/*}"; repository="${target#*/}" ;;
    *) owner="os-spaces"; repository="$target" ;;
  esac

  # Only these two owners are served from here, so a typo cannot run someone else's code.
  case "$(printf '%s' "$owner" | tr '[:upper:]' '[:lower:]')" in
    os-spaces) owner="os-spaces" ;;
    dotnaos) owner="DotNaos" ;;
    *) fail "only repositories of os-spaces and DotNaos are installed from here, not of '$owner'" ;;
  esac
  [[ "$repository" =~ ^[A-Za-z0-9_][A-Za-z0-9._-]*$ ]] || fail "'$repository' is not a repository name"
  [[ -z "$ref" || "$ref" =~ ^[A-Za-z0-9_][A-Za-z0-9._/-]*$ ]] || fail "'$ref' is not a branch, tag or commit"

  command -v gh >/dev/null 2>&1 || fail "the GitHub CLI is needed and was not found: https://cli.github.com"
  gh auth status --hostname github.com >/dev/null 2>&1 || fail "the GitHub CLI is not signed in: run 'gh auth login' and try again"

  default="$(gh api "repos/$owner/$repository" --jq .default_branch 2>/dev/null)" \
    || fail "$owner/$repository was not found, or your GitHub sign-in may not read it"
  [ -n "$ref" ] || ref="$default"

  commit="$(gh api "repos/$owner/$repository/commits/$ref" --jq .sha 2>/dev/null)" \
    || fail "$owner/$repository has no branch, tag or commit '$ref'"
  [[ "$commit" =~ ^[0-9a-f]{40}$ ]] || fail "$owner/$repository gave no commit for '$ref'"

  workdir="$(mktemp -d "${TMPDIR:-/tmp}/os-spaces-install.XXXXXX")"
  # shellcheck disable=SC2064
  trap "rm -rf -- '$workdir'" EXIT

  gh api -H "Accept: application/vnd.github.raw" \
    "repos/$owner/$repository/contents/get.sh?ref=$commit" > "$workdir/get.sh" 2>/dev/null \
    || fail "$owner/$repository has no get.sh at '$ref', so there is nothing to install from here"
  [ -s "$workdir/get.sh" ] || fail "get.sh of $owner/$repository at '$ref' is empty"

  say "running get.sh of $owner/$repository at ${commit:0:12} ($ref)"
  # stdin is this script when it is piped in; get.sh gets the terminal, or nothing.
  if [ -r /dev/tty ] && [ -t 1 ]; then
    INSTALL_REPOSITORY="$owner/$repository" INSTALL_REF="$ref" INSTALL_COMMIT="$commit" \
      bash "$workdir/get.sh" ${rest[@]+"${rest[@]}"} < /dev/tty
  else
    INSTALL_REPOSITORY="$owner/$repository" INSTALL_REF="$ref" INSTALL_COMMIT="$commit" \
      bash "$workdir/get.sh" ${rest[@]+"${rest[@]}"} < /dev/null
  fi
}

# Nothing runs until the whole file has arrived.
main "$@"
