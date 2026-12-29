---
description: Încadrați desenul într-un spațiu
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dimensiunea desenului

Desenul este atât de mare cât îi trebuie aranjării. Într-o pagină web, adesea cel mai ușor
este să îl lăsați așa și să stabiliți dimensiunea SVG-ului în CSS: un SVG poate fi scalat.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Lățimea și înălțimea maxime, în inchi. Un desen mai mare este micșorat în întregime, cu tot
cu text. Un singur număr contează pentru amândouă.

Un desen mai mic rămâne cum este, decât dacă există un `!` la sfârșit. Atunci crește până
când una dintre cele două este atinsă:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Înălțimea împărțită la lățime. Un număr depărtează nodurile până când desenul are acea
formă. Nodurile în sine nu cresc.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Există și câteva cuvinte, care au nevoie de un [`size`](#size):

- **`fill`** depărtează nodurile până când desenul are forma lui `size`.
- **`expand`** face asta numai dacă desenul este mai mic decât `size`, și îl umple. În dot,
  dot-engine nu face încă asta; Graphviz face.
- **`compress`** și **`auto`** sunt pentru desene mai mari decât `size` și rareori schimbă
  ceva.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Arată numai o parte a desenului. Valoarea este `"width,height,zoom,centre"`. Lățimea și
înălțimea sunt cele ale rezultatului, în puncte. Centrul este numele unui nod între ghilimele
simple sau două numere. Fără ultimele două, nu există zoom, iar centrul este cel al
desenului.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi și resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Două nume pentru un singur lucru: câți pixeli are un inch. Cu `144`, SVG-ul este de două ori
mai mare. Dacă le setați pe amândouă, contează `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Rotunjește în sus lățimea și înălțimea fiecărui nod la un multiplu al acestui număr, în
inchi. Nodurile cu etichete de lungime cam egală au atunci aceeași dimensiune.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attrs/ratio/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
