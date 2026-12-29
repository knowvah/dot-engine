---
description: Kreslite prstence alebo kruhy okolo stredu
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo a twopi: kruhy

circo kreslí prstence. twopi kreslí jeden uzol v strede a ostatné na kruhoch okolo
neho.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Každá časť grafu, v ktorej sú uzly prepojené viac ako jedným spôsobom, sa stane
prstencom. Hodí sa napríklad pre siete počítačov.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Najmenšia vzdialenosť medzi uzlami, v palcoch. Menšie číslo vytvára menšie prstence.
Nechoďte pod 0: dot-engine potom vezme `1` a Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Dá všetky uzly na jeden prstenec.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Uzly s hranou do stredu sú na prvom kruhu, tie, ktoré sú vzdialené dve hrany, na druhom,
a tak ďalej. Vzdialenosť medzi kruhmi je
[`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Uzol v strede pre twopi a uzol, od ktorého začína circo. Bez neho modul hľadá vhodný
uzol sám. Na grafe uveďte názov uzla; na uzle napíšte `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Ak taký uzol neexistuje, modul si nejaký vyberie sám. V Graphvize twopi navyše vypíše
varovanie.

## Viac informácií

- Pre circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  a [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Pre twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
