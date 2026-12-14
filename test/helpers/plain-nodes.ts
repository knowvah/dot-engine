// SPDX-License-Identifier: EPL-2.0
import { parse, render } from '../../src/index.js';

/** The node positions of a `-Tplain` layout, as `name:x,y` joined by spaces. */
export function plainNodes(src: string, engine: string): string {
  return String(render(parse(src), 'plain', { engine }))
    .split('\n').filter((l) => l.startsWith('node ')).map((l) => {
      const [, name, x, y] = l.split(' ');
      return `${name}:${x},${y}`;
    }).join(' ');
}
