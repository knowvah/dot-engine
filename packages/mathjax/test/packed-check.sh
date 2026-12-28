#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Packed-plugin check: `npm run check:packed-mathjax`, after `npm run build` and
# `npm run build:mathjax`.
#
# Packs dot-engine and the plugin as `npm publish` would, extracts both into a scratch
# consumer (no network), compiles it with `skipLibCheck: false`, and draws a formula with
# the bundle. The other tests run the plugin's source; only this one runs what is published.
# Writes nothing in the repo.
set -euo pipefail

PLUGIN_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REPO_DIR="$(cd "$PLUGIN_DIR/../.." && pwd)"
readonly PLUGIN_DIR REPO_DIR

for built in "$REPO_DIR"/dist/index.{js,d.ts} "$PLUGIN_DIR"/dist/index.{js,d.ts}; do
  if [[ ! -f "$built" ]]; then
    echo "packed-mathjax: $built is missing; run \`npm run build && npm run build:mathjax\`" >&2
    exit 1
  fi
done

WORK="$(mktemp -d)"
readonly WORK
trap 'rm -rf "$WORK"' EXIT

# install <package dir> <package name>
install() {
  local out="$WORK/pack/$2" target="$WORK/node_modules/$2"
  mkdir -p "$out" "$target"
  (cd "$1" && npm pack --ignore-scripts --loglevel=error --pack-destination "$out" >/dev/null)
  tar -xzf "$out"/*.tgz -C "$target" --strip-components=1
}
install "$REPO_DIR" @knowvah/dot-engine
install "$PLUGIN_DIR" @knowvah/dot-engine-mathjax

for shipped in LICENSE README.md THIRD-PARTY-NOTICES.md; do
  if [[ ! -f "$WORK/node_modules/@knowvah/dot-engine-mathjax/$shipped" ]]; then
    echo "packed-mathjax: FAILED: the tarball has no $shipped" >&2
    exit 1
  fi
done

echo '{ "name": "consumer", "private": true, "type": "module" }' > "$WORK/package.json"
cat > "$WORK/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "strict": true, "module": "nodenext", "target": "es2024", "lib": ["es2024", "dom"],
    "skipLibCheck": false, "types": [], "outDir": "out", "rootDir": "."
  },
  "files": ["consumer.ts"]
}
JSON
cat > "$WORK/consumer.ts" <<'TS'
import { renderSvg, setMathRenderer, type MathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

type IsAny<T> = 0 extends 1 & T ? true : false;
const typed: IsAny<ReturnType<typeof createMathRenderer>> = false;
const renderer: MathRenderer = createMathRenderer();
setMathRenderer(renderer);
const svg = renderSvg('digraph { a [labelformat=latex, label="\\Gamma"] }', 'dot');
if (typed || !svg.includes('<g transform="scale(0.014)">')) throw new Error(`no formula in ${svg}`);
TS

"$REPO_DIR/node_modules/.bin/tsc" -p "$WORK"
node "$WORK/out/consumer.js"
echo "packed-mathjax: ok (compiles with skipLibCheck: false, and draws)"
