// SPDX-License-Identifier: EPL-2.0
// Issue #404: compare native and port svg/json that hold a raw 0x01 byte: replace it with
// U+E001 on both sides (well-formed for the parsers), then use the comparators.
import { readFileSync } from 'node:fs';
import { compareSvg } from '../../../test/golden/compare.ts';
import { compareJson } from '../../../test/golden/compare-json.ts';
const [n, p, fmt] = process.argv.slice(2);
const fix = (f) => readFileSync(f).toString('utf8').replaceAll('\u0001', '');
// json: the port escapes the byte as \u0001 where stoj writes it raw (follow-up issue).
const unesc = (t) => (fmt === 'json' ? t.replaceAll('\\u0001', '') : t);
const a = unesc(fix(p)), b = fix(n);
const r = fmt === 'svg' ? compareSvg(a, b, 'deterministic') : compareJson(a, b);
console.log(r.pass ? 'SEQ' : 'SDIFF', r.pass ? '' : JSON.stringify(r).slice(0, 400));
