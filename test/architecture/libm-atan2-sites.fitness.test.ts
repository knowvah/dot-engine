// SPDX-License-Identifier: EPL-2.0

/**
 * Fitness function: the correctly rounded atan2 model runs only where a ruling
 * put it.
 *
 * `libmAtan2` (src/common/libm-atan2.ts) replaces `Math.atan2` at the sites the
 * maintainer ruled on: fdp's cluster-port sites (#209) and dot's `conc_slope`
 * (#370). Every other `atan2` call keeps `Math.atan2`, and
 * docs/known-divergences.md says so. This test pins the call sites to that
 * list, so a new one cannot land without a ruling and a ledger update.
 *
 * Adding a site: get the ruling, add the line to SITES with the C function it
 * ports and the issue, and update the fdp libm bullet in
 * docs/known-divergences.md and its translations.
 *
 * @see src/common/libm-atan2.ts:libmAtan2
 * @see docs/known-divergences.md (host libm)
 */

import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const SRC = join(ROOT, 'src');
const CALL = 'libmAtan2(';
/** The model's own file: its definition is not a call site. */
const DEFINITION = ['src', 'common', 'libm-atan2.ts'].join(sep);

/** The ruled call sites, `relativePath: trimmed line` (posix separators). */
const SITES: readonly string[] = [
  // lib/common/splines.c:conc_slope, four calls (#370).
  'src/common/splines-path-shared.ts: mIn = libmAtan2(y1, x1);',
  'src/common/splines-path-shared.ts: mIn = libmAtan2(n.info.coord.y, n.info.coord.x);',
  'src/common/splines-path-shared.ts: mOut = libmAtan2(y2, x2);',
  'src/common/splines-path-shared.ts: mOut = libmAtan2(-n.info.coord.y, -n.info.coord.x);',
  // lib/fdpgen/layout.c:getEdgeList (#209).
  'src/layout/fdp/ports.ts: erecs.push({ e, alpha: libmAtan2(dy, dx), dist2: fma(dx, dx, dy * dy) });',
  // lib/fdpgen/tlayout.c:initPositions (#209).
  'src/layout/fdp/tlayout-init.ts: const alpha = libmAtan2(parms.Ht, parms.Wd);',
];

/** Recursively collect non-test .ts files under dir. */
function collectSources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSources(full, out);
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
}

/** Every non-comment line under src/ that calls libmAtan2. */
function findSites(): string[] {
  const sites: string[] = [];
  for (const file of collectSources(SRC)) {
    const rel = relative(ROOT, file);
    if (rel === DEFINITION) continue;
    for (const text of readFileSync(file, 'utf8').split('\n')) {
      const code = text.trim();
      if (code.startsWith('//') || code.startsWith('*') || code.startsWith('/*')) continue;
      if (code.includes(CALL)) sites.push(`${rel.split(sep).join('/')}: ${code}`);
    }
  }
  return sites;
}

describe('fitness: libmAtan2 call sites are the ruled ones', () => {
  it('calls libmAtan2 at exactly the ruled sites', () => {
    expect(
      [...findSites()].sort(),
      'A libmAtan2 call site was added or removed. Each site needs a ruling, an '
        + 'entry in SITES here, and the ledger bullet in docs/known-divergences.md.',
    ).toEqual([...SITES].sort());
  });
});
