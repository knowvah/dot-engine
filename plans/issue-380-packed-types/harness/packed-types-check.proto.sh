#!/usr/bin/env bash
# SPDX-License-Identifier: EPL-2.0
# prototype: pack the built package, install it into a scratch consumer, compile
set -euo pipefail
ROOT=$(cd "$(dirname "$0")" && pwd); ROOT=${REPO:-$ROOT}
TSC="$ROOT/node_modules/.bin/tsc"
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
(cd "$ROOT" && npm pack --silent --pack-destination "$WORK" >/dev/null)
mkdir -p "$WORK/consumer/node_modules/@knowvah"
tar -xzf "$WORK"/*.tgz -C "$WORK/consumer/node_modules/@knowvah"
mv "$WORK/consumer/node_modules/@knowvah/package" "$WORK/consumer/node_modules/@knowvah/dot-engine"
cd "$WORK/consumer"
echo '{"type":"module","private":true}' > package.json
cat > tsconfig.json <<'J'
{"compilerOptions":{"strict":true,"module":"nodenext","target":"es2024","lib":["es2024","dom"],"skipLibCheck":false,"noEmit":true,"types":[]},"files":["consumer.ts"]}
J
cat > consumer.ts <<'TS'
import { parse, type GvExpectation } from '@knowvah/dot-engine';
import * as api from '@knowvah/dot-engine/api';
import * as render from '@knowvah/dot-engine/render';
parse('graph{}');
const ok: GvExpectation = { type: 'literal', text: 'x', ignoreCase: false };
// @ts-expect-error GvExpectation must be a real union, not an unresolved any
const bad: GvExpectation = { type: 'not-a-kind' };
void ok; void bad; void api; void render;
TS
"$TSC" -p tsconfig.json
echo "packed types: ok"
