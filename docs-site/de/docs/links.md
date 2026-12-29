---
description: Knoten und Kanten anklickbar machen
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Links und Tooltips

Knoten, Kanten, Cluster und die ganze Zeichnung können Links sein und einen Text zeigen, wenn
der Mauszeiger darüber ist.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Ein Browser folgt diesen Links nur, wenn die SVG-Ausgabe Teil der Seite ist oder für sich
allein geöffnet wird. In einem `<img>` bewirken sie nichts; verwenden Sie dort eine
[Imagemap](./image-maps).

Ein Link wird unverändert in die SVG-Ausgabe geschrieben, auch einer, der mit `javascript:`
beginnt. Kommt der Graph von jemand anderem, bereinigen Sie die SVG-Ausgabe, bevor Sie sie
zeigen. `renderSvgInto` [tut das von selbst](/de/guide/browser).

## URL und href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Zwei Namen für dasselbe. Sind beide da, zählt `href`. In der Adresse ist `\N` der Name des
Knotens, und `\T` und `\H` sind die beiden Enden einer Kante.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Bei einer Kante liegt der Link auf der Linie und auf allen ihren Labels.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Der Text, der erscheint, wenn der Mauszeiger auf etwas ruht. Er funktioniert auch ohne Link.
Ein Link ohne `tooltip` zeigt das Label.

Auf Ihrer eigenen Seite hat ein Knoten ohne Füllung nur auf seinem Text und seinem Umriss einen
Tooltip. Füllen Sie ihn mit [`style=filled`](./fills), oder fügen Sie der Seite dieses CSS hinzu:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Wo sich der Link öffnet. `_blank` ist ein neuer Tab. Ohne Link bewirkt es nichts.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Teile einer Kante {#edge-parts}

Eine Kante hat vier Teile, die jeweils ein Link sein können: die Linie, ihr Label und die
Labels an ihren beiden Enden. Was Sie für einen Teil nicht setzen, kommt von `URL`, `tooltip`
und `target`.

### Die Linie {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### Das Label {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### Der Kopf {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Diese gelten für das [`headlabel`](./edge-labels#headlabel). Ohne eines gibt es nichts zum
Anklicken.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### Das Ende {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Dasselbe für das `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
