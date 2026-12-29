---
description: Make a picture clickable
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Image maps

An image map says which parts of a picture are links. You need one if you show the
drawing as an `<img>`, such as a PNG that you made from the SVG. Set
[`URL`](./links#url) on what should be clickable.

## cmapx and cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML that you can put into your page.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  b [URL="https://example.com/b"]
  a -> b
}
```

```html
<map id="G" name="G">
<area shape="rect" id="node1" href="https://example.com/a" title="a" alt="" coords="5,5,77,53"/>
<area shape="rect" id="node2" href="https://example.com/b" title="b" alt="" coords="5,101,77,149"/>
</map>
```

Point to it from the picture, with the name of your graph:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` follows the shape of a node. `cmapx_np` has only rectangles and leaves out
everything else, such as the lines of edges. In dot-engine, its name is written with
a hyphen: `cmapx-np`.

The numbers are pixels of a picture at 96 to an inch. If yours is larger, set
[`dpi`](./drawing-size#dpi) to match.

## imap and imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

The same for a web server that finds the link itself. This is an old way; use `cmapx`
if you can. In dot-engine, the name of the second one is `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
