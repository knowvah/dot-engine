---
description: Gör en bild klickbar
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bildkartor

En bildkarta säger vilka delar av en bild som är länkar. Du behöver en om du visar ritningen
som en `<img>`, till exempel en PNG som du har gjort av SVG:n. Ange [`URL`](./links#url) för
det som ska gå att klicka på.

## cmapx och cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML som du kan lägga in i din sida.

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

Peka på den från bilden, med grafens namn:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` följer en nods form. `cmapx_np` har bara rektanglar och utelämnar allt annat, till
exempel kanternas linjer. I dot-engine skrivs dess namn med bindestreck: `cmapx-np`.

Talen är pixlar i en bild med 96 per tum. Om din är större, ange
[`dpi`](./drawing-size#dpi) så att det stämmer.

## imap och imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Samma sak för en webbserver som själv hittar länken. Det här är ett gammalt sätt; använd
`cmapx` om du kan. I dot-engine är den andras namn `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
