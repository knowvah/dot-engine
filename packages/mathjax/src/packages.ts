// SPDX-License-Identifier: EPL-2.0

/**
 * The LaTeX that the plugin knows: the base and AMS commands, less those that a label must
 * not have. A module of its own, so that the published declarations do not import MathJax.
 * @see docs/adr/0011-latex-math-in-labels.md (item 16)
 */

import { Configuration } from '@mathjax/src/js/input/tex/Configuration.js';
import { CommandMap } from '@mathjax/src/js/input/tex/TokenMap.js';
import TexError from '@mathjax/src/js/input/tex/TexError.js';
import '@mathjax/src/js/input/tex/base/BaseConfiguration.js';
import '@mathjax/src/js/input/tex/ams/AmsConfiguration.js';
import '@mathjax/src/js/input/tex/textmacros/TextMacrosConfiguration.js';
import type { ParseMethod } from '@mathjax/src/js/input/tex/Types.js';

/** The package with the blocked commands. */
const BLOCKED = 'dot-engine-blocked';

/** Before the packages that define the commands: MathJax asks the lowest number first. */
const PRIORITY = 1;

const refuse: ParseMethod = (_parser, name) => {
  throw new TexError('NotSupported', '%1 is not supported', String(name));
};

new CommandMap(BLOCKED, {
  // Defines a command that later formulas would have too.
  DeclareMathOperator: refuse,
  // Links.
  ref: refuse,
  eqref: refuse,
  // Goes to the edge of the page, so the drawing has no size.
  tag: refuse,
});

Configuration.create(BLOCKED, { handler: { macro: [BLOCKED] }, priority: PRIORITY });

/** `textmacros` reads the escapes in `\text{}`, which dot-engine writes for names. */
export const PACKAGES: readonly string[] = ['base', 'ams', 'textmacros', BLOCKED];
