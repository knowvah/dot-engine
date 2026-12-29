---
description: Maak een afbeelding klikbaar
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Image maps

Een image map zegt welke delen van een afbeelding links zijn. U hebt er een nodig als u de
tekening als `<img>` toont, zoals een PNG die u van de SVG hebt gemaakt. Stel
[`URL`](./links#url) in op wat klikbaar moet zijn.

## cmapx en cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML die u in uw pagina kunt zetten.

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

Verwijs ernaar vanuit de afbeelding, met de naam van uw graaf:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` volgt de vorm van een knoop. `cmapx_np` heeft alleen rechthoeken en laat al het andere
weg, zoals de lijnen van kanten. In dot-engine wordt de naam met een koppelteken geschreven:
`cmapx-np`.

De getallen zijn pixels van een afbeelding met 96 per inch. Als die van u groter is, stelt u
[`dpi`](./drawing-size#dpi) daarop in.

## imap en imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Hetzelfde voor een webserver die de link zelf zoekt. Dit is een oude manier; gebruik `cmapx`
als u kunt. In dot-engine is de naam van de tweede `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
