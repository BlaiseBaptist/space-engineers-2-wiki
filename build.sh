#!/usr/bin/env bash
# Rebuild the wiki: generate the static site into build/next, then swap it in.
# The wiki is a template with no game data yet, so there is nothing to fetch or dump.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/opt/rustup/bin:/opt/homebrew/bin:$PATH"
# One build at a time: concurrent runs share build/next and would clobber each other.
mkdir -p build
if ! mkdir build/.lock 2>/dev/null; then
  pid="$(cat build/.lock/pid 2>/dev/null || true)"
  if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then echo "another build (pid $pid) is running" >&2; exit 1; fi
  rm -rf build/.lock && mkdir build/.lock
fi
echo $$ > build/.lock/pid
trap 'rm -rf build/.lock' EXIT
rm -rf build/next
# The static server (packages/wiki-serve, shared by every wiki); deploy.sh restarts it.
cargo build -q --release --manifest-path packages/wiki-serve/Cargo.toml
OUT=build/next node gen/gen.mjs
# atomic-ish swap so the live site never serves a half-built tree
rm -rf build/old; [[ -d build/site ]] && mv build/site build/old; mv build/next build/site; rm -rf build/old
echo "built Space Engineers 2 template at $(date)"
