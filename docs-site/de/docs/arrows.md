---
description: Die Enden einer Kante wählen
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pfeilspitzen

In einem `digraph` endet jede Kante in einem Pfeil. Sie können seine Form und Größe wählen und
auch einen an das andere Ende setzen.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Welche Enden einen Pfeil haben. Es ändert nur die Zeichnung: In `a -> b` steht `a` immer noch
über `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Ein ungerichteter `graph` hat keine Pfeile, bis Sie `dir` setzen.

## arrowhead und arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Die Form am Ende und am Anfang der Kante. `arrowtail` erscheint nur mit `dir=both` oder
`dir=back`: Das ist der übliche Grund, warum es nichts zu bewirken scheint.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Die Namen sind in Kleinbuchstaben. Bei einem Namen, den es nicht kennt, zeichnet dot-engine den
normalen Pfeil. Graphviz zeichnet keinen und schreibt eine Warnung.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Macht die Pfeile größer oder kleiner: `2` ist doppelt so groß. Sie wachsen auch mit einer dicken
Linie.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Dreiecke {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Der normale Pfeil und derselbe andersherum. `empty` und `invempty` sind ältere Namen für
`onormal` und `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Rechtecke, Punkte und Striche {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Spitzen und Kurven {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` ist ein älterer Name für `vee`. `crow` ist das Zeichen für „viele“ in einem Diagramm
einer Datenbank.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Kein Pfeil {#none}

<KeywordFacts ids="arrow:none" />

Die Linie geht bis zum Knoten. Innerhalb einer [Folge](#multiple) ist `none` ein kurzes Stück
einfacher Linie.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Offene und halbe Formen {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Buchstaben vor einem Namen:

- `o` lässt die Form hohl. Für `normal`, `inv`, `box`, `diamond` und `dot`.
- `l` zeichnet nur die linke Hälfte, `r` nur die rechte, entlang der Kante gesehen. Für jede Form
  außer `dot`.

Sie können beide benutzen: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Schreiben Sie immer eine Form dahinter. Ein Buchstabe allein bedeutet in Graphviz den normalen
Pfeil, aber dot-engine ignoriert ihn.

## Ältere Buchstaben {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` ist dasselbe wie `o`, und `half` dasselbe wie `l`. Vielleicht sehen Sie sie in alten
Dateien, als `ediamond` und `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Mehrere Formen {#multiple}

<KeywordFacts ids="arrow:multiple" />

Schreiben Sie bis zu vier Namen hintereinander. Der erste ist der neben dem Knoten.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/arrows.html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
