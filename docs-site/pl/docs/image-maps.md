---
description: Zrób z obrazu element, który można kliknąć
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mapy obrazu

Mapa obrazu mówi, które części obrazu są linkami. Potrzebujesz jej, jeśli pokazujesz
rysunek jako `<img>`, na przykład PNG zrobiony z SVG. Ustaw
[`URL`](./links#url) na tym, co ma dać się kliknąć.

## cmapx i cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, który możesz wstawić do swojej strony.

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

Wskaż ją z obrazu, podając nazwę swojego grafu:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` odwzorowuje kształt węzła. `cmapx_np` ma tylko prostokąty i pomija wszystko inne, na
przykład linie krawędzi. W dot-engine jego nazwę pisze się z łącznikiem: `cmapx-np`.

Liczby to piksele obrazu o gęstości 96 na cal. Jeśli twój jest większy, ustaw odpowiednio
[`dpi`](./drawing-size#dpi).

## imap i imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

To samo dla serwera internetowego, który sam znajduje link. To stary sposób; jeśli możesz,
użyj `cmapx`. W dot-engine nazwa drugiego to `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
