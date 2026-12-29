---
description: Die Teile eines nicht zusammenhängenden Graphen anordnen
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Getrennte Teile anordnen

Ein Graph kann Teile haben, die keine Kante verbindet. dot setzt sie nebeneinander. Die anderen
Engines berechnen das Layout jedes Teils für sich und schieben sie dann zusammen.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Mit `true` packt auch dot die Teile. Eine Zahl ist der Platz um jeden Teil, in Punkt (pt), und
schaltet das Packen ebenfalls ein.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Wie die Teile zusammengesetzt werden. In dot schaltet es auch das Packen ein.

- **`node`** passt die Formen der Teile ineinander.
- **`clust`** hält außerdem Cluster ganz.
- **`graph`** behandelt jeden Teil als Rechteck.
- **`array`** setzt die Teile in eine Tabelle.

Schreiben Sie `"node"` und `"graph"` in Anführungszeichen, weil diese beiden Schlüsselwörter
sind.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Nach `array_` können Sie Buchstaben und dann eine Zahl schreiben:

| Zeichen | Bedeutung |
|---|---|
| eine Zahl | So viele Spalten, oder Zeilen mit `c` |
| `c` | Die Tabelle Spalte für Spalte füllen |
| `t`, `b` | Oben oder unten in einer Zeile ausrichten |
| `l`, `r` | Links oder rechts in einer Spalte ausrichten |
| `u` | Die Reihenfolge von `sortv` benutzen |
| `i` | Die Reihenfolge der Eingabe behalten |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Der Platz in der Tabelle, für `packmode=array_u`. Kleinere Zahlen kommen zuerst. In osage
schreiben Sie es an die Knoten und Cluster.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attr-types/packMode/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
