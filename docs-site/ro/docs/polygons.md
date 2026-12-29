---
description: Desenați un poligon care nu are nume
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Poligoane proprii

Dacă nu vă convine niciuna dintre [formele cu nume](./shapes), stabiliți `shape=polygon` și
spuneți câte laturi doriți. Puteți de asemenea să îl înclinați, să îi îngustați un capăt sau să
îl rotiți.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Trei dintre aceste setări, `sides`, `skew` și `distortion`, funcționează **numai** cu
`shape=polygon`. Celelalte funcționează cu majoritatea formelor.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Numărul de laturi. Cu `0`, `1` sau `2` obțineți o elipsă.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Înclină poligonul: spre dreapta cu un număr pozitiv, spre stânga cu unul negativ.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Face un capăt mai lat decât celălalt: cel de sus cu un număr pozitiv, cel de jos cu unul
negativ.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Rotește un nod, în grade, în sens invers acelor de ceasornic. Textul rămâne orizontal. Nu face
nimic pentru `star`, `cylinder`, `plaintext` și înregistrări, nici pentru un cerc sau o elipsă.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

La **graf**, același nume face altceva: `orientation=landscape` rotește întregul desen cu 90 de
grade. Orice valoare care începe cu un `l` face la fel.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Face toate laturile egale ca lungime. Nodul ajunge la fel de înalt pe cât este de lat.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Cu `regular=true`, un dreptunghi este un pătrat, iar o elipsă este un cerc.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Numărul de contururi. `0` elimină conturul.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Un cluster poate avea un contur sau niciunul; un număr mai mare desenează tot unul.
Înregistrările au întotdeauna unul.

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/shapes.html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
