// SPDX-License-Identifier: EPL-2.0
/**
 * Which error a caller gets when a stage of the parse throws: the documented
 * ParseError for a stack overflow, the error itself for anything else. The real
 * overflow depends on the platform's stack (grammar-actions.test.ts), so each
 * stage is made to fail here.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as builder from './builder.js';
import * as grammar from './dot.js';
import { parse, ParseError } from './index.js';

vi.mock('./builder.js', { spy: true });
vi.mock('./dot.js', { spy: true });

afterEach(() => { vi.resetAllMocks(); });

/** The error `parse` throws when `stage` throws `thrown`. */
function outcome(stage: 'grammar' | 'builder', thrown: Error): unknown {
  const fail = (): never => { throw thrown; };
  if (stage === 'grammar') vi.mocked(grammar.parse).mockImplementation(fail);
  else vi.mocked(builder.buildFromAst).mockImplementation(fail);
  try {
    return parse('digraph { a }');
  } catch (e) {
    return e;
  }
}

describe.each(['grammar', 'builder'] as const)('a failure of the %s', (stage) => {
  it.each([
    ['V8', new RangeError('Maximum call stack size exceeded')],
    ['JavaScriptCore', new RangeError('Maximum call stack size exceeded.')],
    ['SpiderMonkey', new Error('too much recursion')],
  ])('is GENERIC_ERROR for the stack overflow of %s, with that error as its cause', (_engine, thrown) => {
    const err = outcome(stage, thrown);
    expect(err).toBeInstanceOf(ParseError);
    expect(err).toMatchObject({
      code: 'GENERIC_ERROR', message: 'DOT source is too deeply nested to parse', line: 1, column: 1, cause: thrown,
    });
  });

  it('is the error itself when it is another RangeError', () => {
    const thrown = new RangeError('Invalid array length');
    expect(outcome(stage, thrown)).toBe(thrown);
  });
});
