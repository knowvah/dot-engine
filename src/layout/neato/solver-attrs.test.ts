// SPDX-License-Identifier: EPL-2.0
/**
 * The numbers the neato solvers read from attributes, where C's `sscanf`/`atof`
 * and arm64's fmin/fmax decide the layout. Expected: native 16.1.3
 * `dot -Kneato -Tplain`.
 */

import { describe, expect, it } from 'vitest';
import { plainNodes } from '../../../test/helpers/plain-nodes.js';

const CASES: [string, string, string][] = [
  ['sgd: epsilon=0 ends the schedule at 0, and fmin(NaN, 1) is 1',
    'graph{mode=sgd epsilon=0 a--b--c--d--a; a--c; e--b; e--f--g;}',
    'a:0.375,2.6986 b:1.2657,2.2439 c:1.012,3.1682 d:0.82679,3.5886 e:2.0933,1.2527 f:2.981,0.90482 g:2.259,0.25'],
  ['sgd: epsilon is read by sscanf',
    'graph{mode=sgd epsilon="0x1p-4 q" a--b--c--d--a; a--c; e--b; e--f--g;}',
    'a:0.45892,3.3763 b:1.3595,2.8603 c:1.2732,3.8962 d:0.375,4.4104 e:1.9337,2.0157 f:2.5237,1.197 g:2.8666,0.25'],
  ['KK: Damping is read by atof',
    'graph{mode=KK Damping="0x.8p0" a--b--c--d--a; a--c; e--b; e--f--g;}',
    'a:3.2953,2.5963 b:2.6045,1.8487 c:2.3661,2.8715 d:3.0394,3.5971 e:2.208,0.89388 f:1.3923,0.26505 g:0.375,0.25'],
  ['KK: defaultdist is read by atof',
    'graph{mode=KK defaultdist="0x3" a--b--c--d--a; a--c; e--b; e--f--g; h--i}',
    'a:1.2302,1.6191 b:1.5316,0.63807 c:0.60679,0.99867 d:0.375,1.996 e:2.4678,0.25 f:3.4485,0.4188 g:4.0768,1.1522 h:2.3841,3.6488 i:3.2469,3.3176'],
  ['KK: fmax(epsilon, NaN) is epsilon',
    'graph{mode=KK defaultdist=nan a--b--c--d--a; a--c; e--b; e--f--g; h--i}',
    'a:0.37612,0.25078 b:0.37556,0.25056 c:0.37611,0.25032 d:0.37532,0.25 e:0.37533,0.25112 f:0.375,0.25033 g:0.3758,0.25111 h:0.375,0.2508 i:0.37578,0.25'],
  ['major: epsilon is read by sscanf',
    'graph{epsilon="0x1p-3" a--b--c--d--a; a--c; e--b; e--f--g;}',
    'a:1.7079,0.83516 b:3.0734,0.75493 c:2.3023,0.3135 d:1.8792,1.7942 e:2.4341,1.3005 f:1.0838,1.4079 g:0.375,0.25'],
  ['major: fmax keeps the length that is a number',
    'graph{mode=major a--b--c--d--a; a--c; e--b; e--f--g; a--b[len=nan]; a--b[len=2]}',
    'a:0.375,5.118 b:0.97986,3.2326 c:0.91292,4.2523 d:1.3676,5.1639 e:1.0229,2.2257 f:0.92415,1.225 g:0.68343,0.25'],
];

describe('solver attributes as C reads them', () => {
  it.each(CASES)('%s', (_name, src, want) => {
    expect(plainNodes(src, 'neato')).toBe(want);
  });
});
