---
description: Kreslete prstence nebo kruhy kolem středu
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo a twopi: kruhy

circo kreslí prstence. twopi nakreslí jeden uzel do středu a ostatní na kruhy kolem něj.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Každá část grafu, v níž jsou uzly spojeny více než jedním způsobem, se stane prstencem. Hodí se
například pro počítačové sítě.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Nejmenší vzdálenost mezi uzly v palcích. Menší číslo dává menší prstence. Nechoďte pod 0:
dot-engine pak vezme `1` a Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Umístí všechny uzly na jeden prstenec.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Uzly s hranou ke středu jsou na prvním kruhu, uzly vzdálené dvě hrany na druhém a tak dále.
Vzdálenost mezi kruhy určuje [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Uzel ve středu u twopi a uzel, kde začíná circo. Bez něj si modul sám hledá vhodný. Na grafu
uveďte název uzlu; na uzlu napište `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Pokud takový uzel neexistuje, modul si nějaký zvolí sám. V Graphvizu twopi navíc zapíše
varování.

## Více informací

- Pro circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  a [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Pro twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
