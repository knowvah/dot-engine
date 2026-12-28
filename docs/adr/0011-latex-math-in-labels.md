<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0011: LaTeX math in labels

## Status

Proposed 2026-12-26 (issue #454), and accepted by the maintainer's merge of the pull request
that adds it. It names no oracle: ADR-0006 stays the one that does.

The maintainer has already decided the syntax, that LaTeX wins over DOT escapes, SVG output,
the two error texts, the labels the attribute covers, and a separate plugin package in this
repository that shares dot-engine's version number.

Amended 2026-12-28, after the plugin was built (issue #460): the base and AMS commands are not
safe by themselves, so decision 16 now rests on a fixed list of what the plugin writes. The
syntax and the `MathRenderer` interface are unchanged. The amended text is marked.

## Context

People want formulas in labels. C Graphviz has no math, so today they draw them elsewhere and
use an image, whose size and baseline then do not follow the text.

This repository is a port: it adds nothing that C does not have. Math needs an exception. The
maintainer wants it to work well here first, and to look at a proposal to Graphviz afterwards.

## Decision

### The exception

1. **dot-engine extends the DOT language with the syntax below, and nothing else.** A graph
   that does not use it gives the same output as before, byte for byte. The corpus and the
   goldens check that. The exception covers this feature only.

### Syntax

2. **`labelformat=latex` makes an object's plain labels math:** `label`, `xlabel`, `headlabel`
   and `taillabel`, on nodes, edges, clusters and graphs. Defaults and inheritance work as
   for `fontname`. Any other value except the empty one gives a warning and has no effect.
   ```dot
   a [labelformat=latex, label="\Gamma = \frac{a}{b}"]
   ```
3. **`<MATH>...</MATH>` in an HTML-like label is math** next to text or in a table cell. It
   takes no attributes and holds no other tags.
   ```dot
   b [label=<Energy: <MATH>E = mc^2</MATH>>]
   ```
4. **The attribute has no effect on record nodes and on HTML-like labels,** and gives a warning
   there. Records use `{`, `}` and `|` themselves.
5. **The attribute gives display style and the tag inline style.** `\displaystyle` and
   `\textstyle` change that. The size is `fontsize` and the colour `fontcolor`, or those of the
   `<FONT>` around the tag.

### Escapes

6. **In the attribute, a backslash takes all letters that follow it,** as in TeX. If that gives
   exactly `\G`, `\N`, `\E`, `\T`, `\H` or `\L`, it is the DOT escape; `\n`, `\l` and `\r` end
   the line, and each line is a formula of its own. Everything else goes to the renderer
   unchanged, `\\` included. So `\Gamma` and `\nu` are letters, and `x\ny` is the unknown
   command `\ny`.
7. **A name that an escape puts in becomes text,** `\text{...}` with TeX's special characters
   escaped. A node called `a_b` shows as `a_b`, and a name cannot add commands.
8. **In the attribute, entities such as `&amp;` are not decoded,** since `&` separates the
   columns of a matrix. **In the tag** the rules of HTML-like labels hold: write `&amp;` and
   `&lt;`, or use `<![CDATA[...]]>`. DOT escapes do not exist there, as in C.

### The renderer

9. **The caller supplies it,** as with `TextMeasurer`. dot-engine exports the types and
   `setMathRenderer`, has a field for it on `GvcContext`, and takes it as an option of the
   async render functions. The more specific one wins, as for the image hooks.
   ```ts
   interface MathRenderer {
     render(source: string, options: MathOptions): MathResult;
   }
   interface MathOptions {
     format: 'latex';
     fontsize: number;
     display: boolean;
   }
   type MathResult =
     | { width: number; height: number; depth: number; svg: string }
     | { error: string };
   ```
   - `format` says what `source` is. A renderer reports an error for a format it does not
     know, so that another one can be added later.
   - Sizes are in points. `depth` is the part of `height` below the baseline.
   - `svg` is well-formed markup for the inside of a `<g>`. Its origin is the left end of the
     baseline, y points down, and it paints with `currentColor`. It has no `id`s, which could
     clash in the page.
   - The call is synchronous, because layout is.
   - A size that is negative or not finite counts as an error.
10. **`@knowvah/dot-engine-mathjax` is our renderer,** a package in `packages/mathjax`.
    MathJax 4 and its `mathjax-tex` font are built into it, so it has no dependencies to
    install. It ships the licence notices of both (Apache-2.0). Nothing of it is in dot-engine.
11. **Both packages are released together, with one version number and one tag.**

### Output

12. **SVG gets the drawing.** A line that holds math is as high as its tallest part, and all
    parts share the baseline. A line without math is placed by C's rules, as before.
13. **xdot and json get the LaTeX source as a text operation,** in the space of the drawing,
    since their formats have no other way to say it. `plain` and the `label` attribute in all
    formats keep the source as written.

### Errors

14. **A short text takes the place of the formula, in the font of the label.** The rest of the
    label stays, and the render does not fail. The error stream gets the details and
    the name of the object.

    | Case | On the drawing |
    |---|---|
    | The renderer reports an error | `Invalid LaTeX` |
    | There is no renderer | `Install a math renderer` |

### Untrusted input

15. **dot-engine writes the renderer's `svg` as it is.** The renderer is the caller's code, so
    keeping it safe is the renderer's part of the contract.
16. **Our renderer keeps it safe** (amended).
    - It writes the SVG itself, from a fixed list of elements and attribute values. A formula
      that needs anything else is an error. MathJax's `data-` attributes are left out.
    - It loads the base and AMS commands, and `textmacros`, which reads the escapes that
      decision 7 puts in `\text{}`. It loads nothing for links, HTML, colours or definitions.
    - It refuses `\DeclareMathOperator`, `\ref`, `\eqref` and `\tag`, which are among those
      commands.
    - A source has at most 2,000 characters, and a drawing is at most 1,000 em wide and high.

## Evidence

A trial with MathJax 4.1.3 on 2026-12-26, in Node and in Chrome:

- It works synchronously and loads nothing at run time: about 5 ms to start, 0.35 ms for a
  small formula.
- The size and baseline it reports are those of the drawing.
- Installed from npm, MathJax and its fonts take over 100 MB. Built in with one font, it is
  1.8 MB, and 0.67 MB with gzip.
- `data-latex` repeats the source without escaping `<`, which is not well-formed XML.
- 5,000 letters gave 5 MB of SVG, and `\rule` a box of any size. MathJax's `maxBuffer` stopped
  neither. Deep nesting ended in an error that the renderer can catch.
- `\tag` gives a drawing without a size. Our renderer reports it as an error.

Amended: building the plugin showed what the trial had missed.

- `\mmlToken`, a base command, takes `href`, `id`, `class` and `style`:
  `\mmlToken{mi}[href="javascript:..."]{y}` gave a working link. It cannot be refused by name,
  since `\pmod` and `\varliminf` use it.
- `\ref` and `\eqref` write links. `\DeclareMathOperator` defines a command that later formulas
  have too.
- Without `textmacros`, `\text{a\_b}` shows the backslash.
- MathJax gives the lines and frames of tables their width, fill and dashes in a style sheet,
  which a label does not have. The plugin writes them as attributes.
- Within the limits, the worst source found gave 1.4 MB of SVG in under 0.2 s.

## Left for later: MathML

MathJax reads MathML too, so the same renderer could draw it. It is left out because few
people write it by hand, it can carry links and styles, and the parser of HTML-like labels
would need all its elements. The decisions above leave room for it:

- `<math>` is the root element of MathML, and tags ignore case, so it is the tag of item 3.
  Text in it is LaTeX. Elements in it are an error now and could mean MathML.
- `labelformat=mathml` could be a second value of the attribute, and `'mathml'` a second
  `format`.

## Alternatives considered

- **`$...$` in ordinary labels.** It changes labels that already have a `$`.
- **MathML in a `<foreignObject>`.** Many SVG viewers do not show it, and its size depends on
  the viewer's fonts.
- **KaTeX.** It writes HTML and MathML, not SVG. We would need our own layout and the outlines
  of its glyphs.
- **An entry point of dot-engine,** `/mathjax`. Everyone who installs dot-engine would download
  MathJax too.
- **MathJax as a dependency of the plugin.** Updates would reach users without a release of
  ours, but the install is over 100 MB, and an update could change layouts.
- **A repository of its own for the plugin.** It could only be tested against a released
  dot-engine, and the two version numbers would have to be matched by hand.

## Consequences

- A file that uses math is not portable to C Graphviz. C 16.1.3 ignores `labelformat`: in a
  graph `g`, it shows the first example above as `gamma = frac{a}{b}`. On `<MATH>` it reports
  `Unknown HTML element <MATH>`, writes no drawing, and exits with 1.
- A change to either package releases both, so a version can hold nothing new for one of them.
- The plugin has to be published once by hand, before npm's trusted publishing can take over.
- An update of MathJax can change the size of a formula, and so a layout. It is pinned.
- Characters that the font lacks, such as `é` and Japanese, are drawn as `<text>` with an
  estimated width.
- If Graphviz takes up math with another syntax, a new ADR decides what happens to this one.

## Rollback

Reversible until a release carries it. After that, removing the syntax or changing
`MathRenderer` is a breaking change and needs a major version.
