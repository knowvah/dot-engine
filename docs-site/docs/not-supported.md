---
description: Check whether something works here, and what to use instead
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# What is not supported

dot-engine takes DOT text and gives you text back. What Graphviz does with files,
fonts and screens is left out on purpose. Each part below names an alternative, if
there is one. Smaller differences are on the page
[Known divergences](/divergences).

If a graph uses an attribute from this page, it is still drawn. The attribute has no
effect.

## Output formats

Asking for one of these is an error. The formats that work are on the pages
[SVG](./svg), [Data formats](./formats) and [Image maps](./image-maps).

### Pictures made of pixels {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Draw an SVG and convert it. In a browser, draw it on a `<canvas>`; elsewhere, use a
tool such as `resvg`.

```dot sample
digraph {
  a -> b
}
```

### For printing and drawing programs {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Print the SVG to a PDF from a browser, or convert it with a drawing program.

```dot sample
digraph {
  a -> b
}
```

### Windows and terminals {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

These show the drawing on the screen instead of writing a file.

```dot sample
digraph {
  a -> b
}
```

### Other names for text formats {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Each has another format that does the same or nearly so:

| Instead of | Use |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` with [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` or `imap` |
| `svgz` | `svg`, compressed with gzip |
| `svg_inline` | `svg`, without what comes before `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Attributes

### Pages {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

For printing one drawing on several sheets of paper.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

To make a drawing fit on a page, use [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript text has no encoding. If you read a file that is not in UTF-8, decode it
first, with `TextDecoder` for example.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine reads no font files. [Text measurement](/guide/text-measurement) tells you
how to give it the size of your fonts.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Settings for other output, and for finding errors {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` is for pictures made of pixels. The other two show the developers of
Graphviz what goes on inside.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz no longer has it either, and writes a warning. Use
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programs and libraries

| In Graphviz | Here |
|---|---|
| Options of the `dot` command | [Migrating from the command line](/guide/migrate-from-c-cli) |
| Windows to view and edit graphs: `gvedit`, `dotty`, `smyrna` | The [playground](/playground) draws while you type |
| Plugins for layouts, output and pictures | None. [Images](/guide/images) and text sizes come from functions that you set |
| The C libraries, and those for Python, Perl, Tcl and others | The [JavaScript API](/guide/api) |
| `gvpack`, to join drawings | [`pack`](./packing#pack) in one graph |
| `nop`, to tidy up a DOT file | The output format [`dot`](./formats#dot), which adds positions |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` and other programs that change a graph | Run them before you pass the text to dot-engine, or change the graph [in code](/guide/build-a-graph) |
