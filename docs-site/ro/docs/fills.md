---
description: Umpleți un nod, un cluster sau fundalul
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Umpleri și gradienți

O formă este umplută numai dacă cereți asta cu `style=filled`. Acesta este motivul obișnuit
pentru care un `fillcolor` nu se vede.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Culoarea](./colors) din interiorul unei forme sau o listă de culori pentru un
[gradient](#gradient), [dungi](#striped) sau [sectoare](#wedged). Pe o muchie, este culoarea
săgeții.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled și unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` vopsește interiorul cu `fillcolor`. Dacă acesta nu există, ia `color`, iar dacă nu
există nici `color`, gri deschis.

`unfilled` este valoarea implicită. Nu poate anula un `filled` din aceeași listă.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Fundalul întregului desen sau al unui cluster. Nu are nevoie de `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Pentru un cluster cu `style=filled`, contează în schimb `fillcolor`.

## Gradienți {#gradient}

<KeywordFacts ids="color:gradient" />

Două culori cu un `:` între ele. Una trece în cealaltă, de la stânga la dreapta. O a treia
culoare este ignorată, cu un avertisment.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Rotește gradientul, în grade, în sens invers acelor de ceasornic. Cu `90` merge de jos în
sus, cu `270` de sus în jos.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Un gradient de la centru spre exterior. Umple singur forma, deci nu aveți nevoie de `filled`.
Pe graf, este pentru `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Părți de mărimi diferite {#weighted}

<KeywordFacts ids="color:weighted" />

Un număr după o culoare, cu un `;`, spune cât de mare este partea ei, de la 0 la 1. Ce rămâne
este împărțit între culorile fără număr.

Într-un gradient, aceasta dă două părți cu o bordură netă. Pe o muchie, taie linia în
porțiuni, una după alta:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Câte o dungă pentru fiecare culoare. Numai pentru clustere și pentru noduri care sunt
dreptunghiuri. Alte forme nu sunt umplute și apare un avertisment.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

O diagramă circulară. Numai pentru noduri care sunt cercuri sau elipse.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attr-types/colorList/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
