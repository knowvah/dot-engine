# SPDX-License-Identifier: EPL-2.0
# Does only the host libm pow separate the port from native on an sfdp id?
# Replaces armPow in a bundle by a table of the values that this machine's pow
# returns, and grows the table until a render misses nothing.
# Usage, from the repository root (<name> is any name for the bundle):
#   H=plans/issue-450-pathplan-rounding/harness/t5
#   cc -O0 -o $TMPDIR/powc $H/pow.c -lm
#   npm run build:js && cp dist/index.js $TMPDIR/<name>.mjs
#   python3 $H/pow-inject.py <name> <id>
# Code review: tab, miss and inj-<name>.mjs have fixed names in $TMPDIR, and
# TMPDIR is spliced unescaped into the injected JS. Revisit if runs overlap or
# TMPDIR is a shared directory.
import os
import struct
import subprocess
import sys
from pathlib import Path

TIMEOUT_S = 120
MAX_ROUNDS = 400
STDERR_MARK = b'\n--stderr--\n'
SIGNATURE = 'function armPow(x, y) {'
SHIM = '''import { readFileSync as __r, writeFileSync as __w, existsSync as __e } from "node:fs";
const __f = new Float64Array(1), __u = new BigUint64Array(__f.buffer);
const __bits = (v) => { __f[0] = v; return __u[0].toString(16); };
const __row = (l) => {
  const [a, b, c] = l.split(" ");
  __u[0] = BigInt("0x" + c);
  return [a + " " + b, __f[0]];
};
const __T = new Map(__e("@TMP@/tab") ? __r("@TMP@/tab", "utf8").trim().split("\\n").map(__row) : []);
const __miss = new Set();
process.on("exit", () => __w("@TMP@/miss", [...__miss].join("\\n")));
function armPow(x, y) {
  const k = __bits(x) + " " + __bits(y);
  const v = __T.get(k);
  if (v !== void 0) return v;
  __miss.add(k);
  return __armPow(x, y);
}
function __armPow(x, y) {'''

TMP = Path(os.environ['TMPDIR'])
CARRIED = Path.home() / 'git/sseely/graphviz-carried-1613'


def run(args, **kwargs):
    """Run a command; a failure or a timeout stops the script."""
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, timeout=TIMEOUT_S, **kwargs).stdout


def hex_double(bits):
    return struct.unpack('>d', bytes.fromhex(bits.zfill(16)))[0].hex()


def inject(name):
    """Write the bundle with armPow replaced, and return its path."""
    source = (TMP / f'{name}.mjs').read_text()
    if source.count(SIGNATURE) != 1:
        sys.exit(f'{name}.mjs: expected one "{SIGNATURE}"')
    bundle = TMP / f'inj-{name}.mjs'
    bundle.write_text(source.replace(SIGNATURE, SHIM.replace('@TMP@', str(TMP))))
    return bundle


def host_pow(misses):
    """Table rows for the missed pairs, from this machine's pow."""
    pairs = zip(misses[::2], misses[1::2])
    query = '\n'.join(f'{hex_double(x)} {hex_double(y)}' for x, y in pairs)
    return run([TMP / 'powc'], input=query, text=True)


def main(name, graph_id):
    bundle = inject(name)
    table, miss = TMP / 'tab', TMP / 'miss'
    table.unlink(missing_ok=True)
    graph = CARRIED / f'tests/{graph_id}.dot'
    native = run([CARRIED / 'build/cmd/dot/dot', '-Ksfdp', '-Txdot', graph],
                 env={**os.environ, 'GVBINDIR': '/tmp/ghl1613-carried-all'})
    rows = ''
    for rounds in range(MAX_ROUNDS):
        miss.unlink(missing_ok=True)
        out = run(['node', 'test/tools/bd-job.ts', bundle, graph, 'sfdp', 'xdot'])
        port, mark, port_err = out.partition(STDERR_MARK)
        if not mark:
            sys.exit('bd-job.ts printed no stderr mark')
        misses = miss.read_text().split()
        if not misses:
            break
        rows += host_pow(misses)
        table.write_text(rows)
    else:
        sys.exit(f'still missing pairs after {MAX_ROUNDS} rounds')
    print(name, graph_id, 'rounds', rounds, 'table', rows.count('\n'),
          'byte-equal to native:', port == native, 'stderr lines', len(port_err.splitlines()))


if __name__ == '__main__':
    main(*sys.argv[1:3])
