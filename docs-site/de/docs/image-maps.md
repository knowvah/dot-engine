---
description: Ein Bild anklickbar machen
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Imagemaps

Eine Imagemap sagt, welche Teile eines Bildes Links sind. Sie brauchen eine, wenn Sie die
Zeichnung als `<img>` zeigen, etwa als PNG, das Sie aus der SVG-Ausgabe erzeugt haben. Setzen
Sie [`URL`](./links#url) bei dem, was anklickbar sein soll.

## cmapx und cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, das Sie in Ihre Seite einfügen können.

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

Verweisen Sie vom Bild aus darauf, mit dem Namen Ihres Graphen:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` folgt der Form eines Knotens. `cmapx_np` hat nur Rechtecke und lässt alles andere
weg, etwa die Linien von Kanten. In dot-engine wird sein Name mit Bindestrich geschrieben:
`cmapx-np`.

Die Zahlen sind Pixel eines Bildes mit 96 pro Zoll. Ist Ihres größer, setzen Sie
[`dpi`](./drawing-size#dpi) passend.

## imap und imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Dasselbe für einen Webserver, der den Link selbst findet. Das ist ein alter Weg; verwenden
Sie `cmapx`, wenn Sie können. In dot-engine ist der Name des zweiten `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
