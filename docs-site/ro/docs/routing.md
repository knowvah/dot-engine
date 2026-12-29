---
description: Desenați muchiile curbe, drepte sau cu unghiuri drepte
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rutarea muchiilor

Un singur atribut al grafului hotărăște cum merg toate muchiile.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Valoare | Muchii |
|---|---|
| `true`, `spline` | Curbe care ocolesc nodurile |
| `polyline` | Porțiuni drepte care ocolesc nodurile |
| `ortho` | Porțiuni care merg numai în sus, în jos, la stânga și la dreapta |
| `line`, `false` | O singură linie dreaptă, și prin noduri |
| `curved` | O singură curbă, și prin noduri |
| `none`, `""` | Nu sunt desenate muchii |

dot pornește cu `true`, celelalte motoare cu `line`. Iată ce câștigă un desen al lui neato
de la `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Bine de știut:

- **`ortho`** ignoră [porturile](./ports) și nu face loc pentru etichete: folosiți
  [`xlabel`](./label-position#xlabel) în loc de `label`.
- Cu excepția lui dot, curbele care ocolesc nodurile au nevoie de noduri care nu se
  suprapun.
- **`compound`** este pentru fdp: muchii care ocolesc și clusterele. În twopi, un ciclu poate
  fi desenat cu curbe acolo unde Graphviz desenează linii drepte.
- Pentru o valoare pe care nu o cunoaște, apare un avertisment și nu se schimbă nimic.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Rotunjește colțurile unei muchii, în puncte. Funcționează numai cu `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) pe o muchie face același lucru, cu o rază de 12, dar
scrie și un avertisment.
