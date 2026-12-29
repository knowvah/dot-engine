---
description: Haz que se pueda hacer clic en una imagen
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mapas de imagen

Un mapa de imagen indica qué partes de una imagen son enlaces. Necesitas uno si muestras el
dibujo como un `<img>`, por ejemplo un PNG que has creado a partir del SVG. Define
[`URL`](./links#url) en aquello en lo que se deba poder hacer clic.

## cmapx y cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML que puedes poner en tu página.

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

Haz referencia a él desde la imagen, con el nombre de tu grafo:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` sigue la forma de un nodo. `cmapx_np` solo tiene rectángulos y omite todo lo demás,
como las líneas de las aristas. En dot-engine, su nombre se escribe con un guion:
`cmapx-np`.

Los números son píxeles de una imagen a 96 por pulgada. Si la tuya es más grande, define
[`dpi`](./drawing-size#dpi) para que coincida.

## imap y imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Lo mismo para un servidor web que encuentra él mismo el enlace. Es una forma antigua; usa
`cmapx` si puedes. En dot-engine, el nombre del segundo es `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
