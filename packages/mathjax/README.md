<!-- SPDX-License-Identifier: EPL-2.0 -->

# @knowvah/dot-engine-mathjax

Draws the LaTeX math in the labels of
[`@knowvah/dot-engine`](https://www.npmjs.com/package/@knowvah/dot-engine), as SVG, with
[MathJax](https://www.mathjax.org/). It works in Node and in the browser.

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());

const svg = renderSvg(String.raw`digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"]
}`, 'dot');
```

In an HTML-like label, use the tag `<MATH>`: `label=<Energy: <MATH>E = mc^2</MATH>>`. The
[guide](https://dot-engine.knowvah.com/guide/api#setmathrenderer) has the details.

Create one renderer and keep it.

MathJax and its TeX font are built in, so there is nothing else to install. That makes the
file 1.8 MB, or 0.7 MB with gzip. In a page, import it only when a graph has math.

## What it draws

The base and AMS commands of LaTeX, and the escapes of text mode in `\text{}`.

- **Not supported:** colours (use `fontcolor`), links, `\tag`, `\ref`, `\eqref`, and commands
  that define others, such as `\newcommand` and `\DeclareMathOperator`.
- **Characters the font lacks,** such as `é` and Japanese, are written as text in a font of the
  viewer. Their width is an estimate.
- **Limits:** a formula has at most 2,000 characters, and its drawing is at most 1,000 em wide
  and high.

A formula that breaks one of these rules shows as `Invalid LaTeX`, and the reason goes to the
error stream.

## Untrusted input

The SVG is safe to put in a page whatever the formula is. It holds only shapes and text, with a
fixed list of attributes: no links, scripts, styles or `id`s.

## Licence

EPL-2.0. MathJax and its font are under Apache-2.0; see `THIRD-PARTY-NOTICES.md`.
