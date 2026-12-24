#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# Packed-package type check: `npm run check:packed-types`, after `npm run build`.
#
# Packs the package exactly as `npm publish` would, extracts the tarball into
# a scratch consumer's node_modules (no `npm install`, no network), and
# compiles a consumer that imports every `exports` entry with
# `skipLibCheck: false`. Fails when a shipped .d.ts imports a file the
# tarball lacks (#380: dist/errors.d.ts imported ./parser/dot.js, a generated
# .d.ts tsc does not copy), when GvExpectation degrades to `any`, or when an
# entry lacks one of the types its public members refer to (#407).
#
# Writes nothing in the repo: the tarball and the consumer live in a temp dir
# removed on exit.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
readonly REPO_DIR
readonly TSC="$REPO_DIR/node_modules/.bin/tsc"
readonly PKG_NAME="@knowvah/dot-engine"

# Code review: the precheck covers only dist/index.d.ts and dist/index.js, so
# a stale local dist can pass without matching the current source. Revisit if
# a local check:packed-types run is trusted without a fresh `npm run build`.
for built in dist/index.d.ts dist/index.js; do
  if [[ ! -f "$REPO_DIR/$built" ]]; then
    echo "packed-types-check: $built is missing; run \`npm run build\` first" >&2
    exit 1
  fi
done

WORK="$(mktemp -d)"
readonly WORK
trap 'rm -rf "$WORK"' EXIT

# --loglevel=error, not --silent: --silent also hides npm's error text, so a
# failed pack would exit with no message.
(cd "$REPO_DIR" && npm pack --loglevel=error --pack-destination "$WORK" >/dev/null)
tarballs=("$WORK"/*.tgz)
if [[ ${#tarballs[@]} -ne 1 || ! -f "${tarballs[0]}" ]]; then
  echo "packed-types-check: expected one tarball in $WORK" >&2
  exit 1
fi

readonly CONSUMER="$WORK/consumer"
readonly INSTALL_DIR="$CONSUMER/node_modules/$PKG_NAME"
mkdir -p "$INSTALL_DIR"
# npm tarballs put every file under package/.
tar -xzf "${tarballs[0]}" -C "$INSTALL_DIR" --strip-components=1

cat > "$CONSUMER/package.json" <<'JSON'
{ "name": "packed-types-consumer", "private": true, "type": "module" }
JSON

# types: [] keeps an ambient @types/node out, so a hidden Node-type
# dependency in the shipped .d.ts shows up as an error.
cat > "$CONSUMER/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "strict": true,
    "module": "nodenext",
    "target": "es2024",
    "lib": ["es2024", "dom"],
    "skipLibCheck": false,
    "noEmit": true,
    "types": []
  },
  "files": ["consumer.ts"]
}
JSON

cat > "$CONSUMER/consumer.ts" <<'TS'
// Code review: the consumer imports a hand-written list of `exports` entries
// (., ./api, ./render, ./topfish). Revisit if a new entry is added to package.json
// `exports`.
import { parse, type GvExpectation } from '@knowvah/dot-engine';
import * as api from '@knowvah/dot-engine/api';
import * as render from '@knowvah/dot-engine/render';
import type * as root from '@knowvah/dot-engine';
import type {
  DebugOptions, DotEngineErrorOptions, Expectation, LayoutEngine, RendererPlugin, SvgParserLike,
} from '@knowvah/dot-engine';
import type { AttrKind, Edge, GraphInfo, GraphKind, IdMap, Node } from '@knowvah/dot-engine/api';
import type {
  XdotFont, XdotImage, XdotLinearGrad, XdotPolyline, XdotRadialGrad, XdotRect, XdotText,
} from '@knowvah/dot-engine/render';

// #407: the root entry has all 19 types too; a missing one is TS2694 here.
// A type left as `any`, by an import that does not resolve inside the package,
// makes AnyNames its name, and the error on `noneIsAny` shows it.
type IsAny<T> = 0 extends 1 & T ? true : false;
interface Named {
  DebugOptions: [DebugOptions, root.DebugOptions];
  DotEngineErrorOptions: [DotEngineErrorOptions, root.DotEngineErrorOptions];
  Expectation: [Expectation, root.Expectation];
  LayoutEngine: [LayoutEngine, root.LayoutEngine];
  RendererPlugin: [RendererPlugin, root.RendererPlugin];
  SvgParserLike: [SvgParserLike, root.SvgParserLike];
  AttrKind: [AttrKind, root.AttrKind];
  Edge: [Edge, root.Edge];
  GraphInfo: [GraphInfo, root.GraphInfo];
  GraphKind: [GraphKind, root.GraphKind];
  IdMap: [IdMap, root.IdMap];
  Node: [Node, root.Node];
  XdotFont: [XdotFont, root.XdotFont];
  XdotImage: [XdotImage, root.XdotImage];
  XdotLinearGrad: [XdotLinearGrad, root.XdotLinearGrad];
  XdotPolyline: [XdotPolyline, root.XdotPolyline];
  XdotRadialGrad: [XdotRadialGrad, root.XdotRadialGrad];
  XdotRect: [XdotRect, root.XdotRect];
  XdotText: [XdotText, root.XdotText];
}
type AnyNames = {
  [K in keyof Named]: true extends IsAny<Named[K][0]> | IsAny<Named[K][1]> ? K : never;
}[keyof Named];
const noneIsAny: [AnyNames] extends [never] ? true : AnyNames = true;
import { createFisheye, type FisheyeView } from '@knowvah/dot-engine/topfish';

parse('graph{}');
const ok: GvExpectation = { type: 'literal', text: 'x', ignoreCase: false };
// @ts-expect-error GvExpectation must be peggy's union, not an unresolved any
const bad: GvExpectation = { type: 'not-a-kind' };
void ok;
void bad;
void api;
void render;
void noneIsAny;
const view: FisheyeView = createFisheye({ positions: new Float32Array(2), edges: new Uint32Array(0) })
  .focus(0, { width: 1, height: 1 });
void view;
TS

if ! (cd "$CONSUMER" && "$TSC" -p tsconfig.json); then
  echo "packed-types-check: FAILED: the packed $PKG_NAME does not compile for a" \
    "skipLibCheck: false consumer. TS2307 in a dist .d.ts: it imports a file" \
    "the tarball lacks (a generated .d.ts build:types must copy, #380)." \
    "TS2578 in consumer.ts: GvExpectation degraded to any. TS2305, TS2694 or" \
    "TS2724 in consumer.ts: an entry lacks a type it should export (#407). An" \
    "error on noneIsAny: the type it names degraded to any." >&2
  exit 1
fi
echo "packed-types-check: ok ($PKG_NAME compiles with skipLibCheck: false)"
