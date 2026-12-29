---
description: Numiți o culoare
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Culori

Orice culoare poate fi scrisă în aceleași feluri: prin nume, ca roșu, verde și albastru sau
ca nuanță, saturație și luminozitate.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Ca să colorați | Folosiți |
|---|---|
| Linii și săgeți | [`color`](#color) |
| Interiorul unui nod sau al unui cluster | [`fillcolor`](./fills#fillcolor) |
| Fundalul | [`bgcolor`](./fills#bgcolor) |
| Text | [`fontcolor`](./fonts#fontcolor) |

Pentru o culoare pe care nu o cunoaște, dot-engine folosește negru și scrie un avertisment.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Culoarea liniilor: conturul unui nod sau al unui cluster și linia și săgeata unei muchii. Dacă
nu există `fillcolor`, o formă umplută o preia și pe aceasta.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

O muchie poate avea [mai multe culori](./parallel-edges#parallel). Pentru un nod sau un
cluster, contează numai prima dintr-o listă.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Conturul unui cluster, dacă trebuie să aibă altă culoare decât `color`. Există pentru că
`color` umple și un cluster cu `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Roșu, verde, albastru {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Ca în CSS: `#` și câte două cifre pentru roșu, verde și albastru, de la `00` la `ff`. Forma
scurtă `#f80` funcționează și ea. Încă două cifre sunt opacitatea: `80` este semitransparent.
Pe fundalul întregului graf, opacitatea se pierde.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Folosiți ghilimele, pentru că `#` nu este permis într-un nume fără ele.

## Nuanță, saturație, luminozitate {#hsv}

<KeywordFacts ids="color:hsv" />

Trei numere de la 0 la 1, cu spații sau virgule între ele. Este practic când un program alege
culorile: schimbați numai primul număr ca să parcurgeți curcubeul.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Nicio culoare: vedeți ce este în spate. `none` înseamnă același lucru.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Un graf are fundal alb. Ca să îl puneți pe o pagină de altă culoare, folosiți
`bgcolor=transparent`.

## Nume {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Există două liste de nume. Primiți numele din **X11** dacă nu cereți altele; aceasta are
nuanțe cu numere, precum `gray50` și `blue3`. **SVG** are numele din CSS. Literele mici și
mari sunt același lucru, dar spațiile nu sunt permise.

Scrieți `/svg/` sau `/x11/` în față ca să alegeți o listă. Cinci nume sunt în amândouă, dar cu
altă culoare: `gray`, `grey`, `green`, `maroon` și `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Fără o listă în față, aceste cinci sunt scrise în SVG prin nume, așa că un browser arată
culoarea din CSS. Așa este și în Graphviz.

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attr-types/color/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
