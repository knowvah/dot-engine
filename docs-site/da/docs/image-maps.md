---
description: Gør et billede klikbart
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Billedkort

Et billedkort siger, hvilke dele af et billede der er links. Du får brug for et, hvis du viser
tegningen som et `<img>`, såsom en PNG, du har lavet ud fra SVG'en. Sæt
[`URL`](./links#url) på det, der skal kunne klikkes på.

## cmapx og cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, du kan sætte ind i din side.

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

Peg på det fra billedet med navnet på din graf:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` følger en knudes form. `cmapx_np` har kun rektangler og udelader alt andet, såsom
kanternes streger. I dot-engine skrives dens navn med en bindestreg: `cmapx-np`.

Tallene er pixels i et billede med 96 pr. tomme. Er dit større, så angiv
[`dpi`](./drawing-size#dpi), så det passer.

## imap og imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Det samme til en webserver, der selv finder linket. Det er en gammel måde; brug `cmapx`, hvis
du kan. I dot-engine er navnet på den anden `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
