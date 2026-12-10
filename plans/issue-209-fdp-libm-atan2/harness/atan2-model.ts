// SPDX-License-Identifier: EPL-2.0
// Issue #209: libmAtan2 (and V8's Math.atan2) over an input file, printed as C's %a.
// usage: npx tsx atan2-model.ts <in.txt> <model-out.txt> <v8-out.txt>
import fs from 'node:fs';
import { libmAtan2 } from '../../../src/common/libm-atan2.js';
import { parseHexFloat } from '../../../test/helpers/hexfloat.js';

const view = new DataView(new ArrayBuffer(8));

/** printf("%a") for a finite double. */
function hex(x: number): string {
  if (!Number.isFinite(x)) throw new Error(`hex: not finite: ${x}`);
  view.setFloat64(0, x);
  const hi = view.getUint32(0);
  const exp = (hi >>> 20) & 0x7ff;
  const mant = (BigInt(hi & 0xfffff) << 32n) | BigInt(view.getUint32(4));
  const sign = hi >>> 31 ? '-' : '';
  if (exp === 0 && mant === 0n) return `${sign}0x0p+0`;
  const frac = mant.toString(16).padStart(13, '0').replace(/0+$/, '');
  const e = exp === 0 ? -1022 : exp - 1023;
  return `${sign}0x${exp === 0 ? 0 : 1}${frac ? `.${frac}` : ''}p${e < 0 ? '-' : '+'}${Math.abs(e)}`;
}

const [input = '', modelOut = '', v8Out = ''] = process.argv.slice(2);
const pairs = fs.readFileSync(input, 'utf8').trim().split('\n').map((l) => l.split(' ').map(parseHexFloat));
fs.writeFileSync(modelOut, pairs.map(([y, x]) => hex(libmAtan2(y!, x!))).join('\n') + '\n');
fs.writeFileSync(v8Out, pairs.map(([y, x]) => hex(Math.atan2(y!, x!))).join('\n') + '\n');
