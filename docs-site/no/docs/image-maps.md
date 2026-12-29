---
description: Gjør et bilde klikkbart
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bildekart

Et bildekart sier hvilke deler av et bilde som er lenker. Du trenger et hvis du viser
tegningen som en `<img>`, for eksempel en PNG du har laget av SVG-en. Sett
[`URL`](./links#url) på det som skal være klikkbart.

## cmapx og cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML du kan sette inn i siden din.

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

Pek på det fra bildet, med navnet på grafen din:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` følger formen på en node. `cmapx_np` har bare rektangler og utelater alt annet, som
linjene til kantene. I dot-engine skrives navnet med bindestrek: `cmapx-np`.

Tallene er piksler i et bilde med 96 per tomme. Hvis ditt er større, sett
[`dpi`](./drawing-size#dpi) så det passer.

## imap og imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Det samme for en webtjener som finner lenken selv. Dette er en gammel måte; bruk `cmapx` hvis
du kan. I dot-engine er navnet på den andre `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
