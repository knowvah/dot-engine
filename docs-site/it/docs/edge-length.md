---
description: Rendi un arco più lungo, più corto o più diritto
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lunghezza e peso degli archi

dot e i motori con le molle misurano un arco in modi diversi, quindi ciascuno ha il proprio
attributo.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Usi | Per la lunghezza | Per la trazione |
|---|---|---|
| dot | [`minlen`](#minlen), in ranghi | [`weight`](#weight) |
| neato, fdp | [`len`](#len), in pollici | [`weight`](#weight) |

Negli altri motori non puoi impostare la lunghezza di un arco.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Il numero minimo di ranghi tra i due nodi. Con `0` possono stare sullo stesso rango. La parte
frazionaria viene tagliata: `1.7` è `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

È un minimo: l'arco diventa più lungo se altri archi allontanano i nodi.

## len {#len}

<KeywordFacts ids="attribute:len" />

La lunghezza che il motore cerca di dare all'arco, dal centro di un nodo a quello dell'altro.
Di rado viene esatta, perché gli archi si tirano a vicenda.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Quanto è importante l'arco. In **dot**, un arco con un peso alto diventa più corto e più
diritto. Qui mette `c` esattamente sotto `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

In dot, deve essere un numero intero; funziona anche `0`, e significa che l'arco non conta per
il layout.

In **fdp**, un peso più alto tira i nodi alla distanza richiesta da `len`. In **neato**, è
così solo con [`mode=KK`](./neato#mode). Negli altri suoi modi, e in circo, osage e sfdp,
`weight` non fa nulla.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

In **twopi**, un arco con `weight=0` non conta quando il motore cerca la strada verso il
centro.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/weight/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
