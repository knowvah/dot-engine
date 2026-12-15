// SPDX-License-Identifier: EPL-2.0
// Planning prototype for #386 (not run by any test). Paths are the planner's.
// Prototype: api.md declaration blocks vs the source, by mutual assignability.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const R = process.argv[2], out = process.argv[3];
mkdirSync(out, { recursive: true });
const md = readFileSync(`${R}/docs-site/guide/api.md`, 'utf8');
const re = /^```ts[^\n]*\n([\s\S]*?)^```/gm; let m, i = 0, body = '', checks = [];
while ((m = re.exec(md))) {
  const code = m[1]; if (/^const \w+ = /m.test(code) || /\bimport\b/.test(code) || !/^(abstract class|class|function|type|interface|const) /m.test(code)) continue;
  const line = md.slice(0, m.index).split('\n').length;
  const ns = `D${line}`;
  body += `declare namespace ${ns} {\n${code}}\n`;
  for (const d of code.matchAll(/^(?:abstract )?(class|function|const|type|interface) (\w+)/gm)) {
    const [, kind, name] = d;
    if (kind === 'function' || kind === 'const') checks.push(`check<typeof ${ns}.${name}, typeof E.${name}>('${name}@L${line}');`);
    else if (kind === 'type' || kind === 'interface') checks.push(`check<${ns}.${name}, T.${name}>('${name}@L${line}');`);
    else checks.push(`checkSub<E.${name}, ${ns}.${name}>('${name}@L${line}');`);
  }
}
const pre = `import * as E from '@knowvah/dot-engine';
import type * as T from '@knowvah/dot-engine';
import type { EngineName, RenderResult, Graph, GvError, GvErrorType, GvErrorCode, TextMeasurer, AgUserErrF, AsyncSvgOptions, RenderSvgIntoOptions, GvcContext, GvGraphBuilder, LayoutSnapshot, OutputFormat, RenderOptions, AsyncRenderOptions, FontIssue, FontSetLike, XdotOp, ImageSizer, ImageResolver } from '@knowvah/dot-engine';
import type { Node } from '${R}/src/model/node.ts';
import type { Edge } from '${R}/src/model/edge.ts';
import type { DebugOptions } from '${R}/src/debug.ts';
import type { LayoutEngine, RendererPlugin } from '${R}/src/gvc/context.ts';
type Mutual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
declare function check<A, B>(label: Mutual<A, B> extends true ? string : never): void;
declare function checkSub<Real, Doc>(label: [Real] extends [Doc] ? string : never): void;
`;
writeFileSync(`${out}/sigs.ts`, pre + body + checks.join('\n') + '\n');
console.log(checks.length, 'checks');
