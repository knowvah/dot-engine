---
description: Eigene Formen hinter dem Graphen zeichnen
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# In den Hintergrund zeichnen

Sie können Linien und Formen hinter dem Graphen zeichnen, mit Operationen in der Sprache, die das
Ausgabeformat `xdot` benutzt.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Es steht nur am Graphen. Die Positionen sind die des fertigen Layouts, in Punkt (pt), mit `0 0`
unten links. Sie müssen also wissen, wo die Knoten sind: Lassen Sie zuerst das Layout berechnen
und [lesen Sie sie aus der Ausgabe](./results).

Die Zeichnung wächst nicht für die Formen. Was übersteht, wird abgeschnitten.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Wenn die Operationen einen Fehler enthalten, wird nichts gezeichnet, und es gibt eine Warnung.

## Die Operationen {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operation | Zeichnet |
|---|---|
| `E x y w h`, `e x y w h` | Eine Ellipse um `x y`, mit der halben Breite `w` und der halben Höhe `h`; `E` ist gefüllt |
| `P n …`, `p n …` | Ein Polygon mit `n` Ecken, jede ein `x` und ein `y`; `P` ist gefüllt |
| `L n …` | Eine Linie durch `n` Punkte |
| `b n …`, `B n …` | Eine Kurve mit `n` Kontrollpunkten; `b` ist gefüllt |
| `C n -…` | Setzt die Farbe zum Füllen |
| `c n -…` | Setzt die Farbe für Linien |
| `S n -…` | Setzt den [Stil](./line-styles#style) von Linien |

Bei den letzten drei ist `n` die Zahl der Buchstaben nach dem `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Text, die Operation `T`, wird nicht gezeichnet. Das ist auch in Graphviz so.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/outputs/canon/#xdot), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
