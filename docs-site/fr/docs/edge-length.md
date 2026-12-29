---
description: Rendre une arête plus longue, plus courte ou plus droite
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Longueur et poids des arêtes

dot et les moteurs à ressorts mesurent une arête de façons différentes, chacun a donc son
propre attribut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Vous utilisez | Pour la longueur | Pour la traction |
|---|---|---|
| dot | [`minlen`](#minlen), en rangs | [`weight`](#weight) |
| neato, fdp | [`len`](#len), en pouces | [`weight`](#weight) |

Dans les autres moteurs, vous ne pouvez pas fixer la longueur d’une arête.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Le nombre minimal de rangs entre les deux nœuds. Avec `0`, ils peuvent être sur le même rang.
Une fraction est tronquée : `1.7` vaut `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

C’est un minimum : l’arête s’allonge si d’autres arêtes écartent les nœuds.

## len {#len}

<KeywordFacts ids="attribute:len" />

La longueur que le moteur essaie de donner à l’arête, du centre d’un nœud à celui de l’autre.
Elle tombe rarement juste, car les arêtes tirent les unes sur les autres.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

L’importance de l’arête. Dans **dot**, une arête de poids élevé devient plus courte et plus
droite. Ici, elle place `c` juste sous `a` :

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

Dans dot, ce doit être un nombre entier ; `0` fonctionne aussi, et signifie que l’arête ne
compte pas pour la disposition.

Dans **fdp**, un poids plus élevé tire les nœuds vers la distance que `len` demande. Dans
**neato**, ce n’est le cas qu’avec [`mode=KK`](./neato#mode). Dans ses autres modes, et dans
circo, osage et sfdp, `weight` ne fait rien.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

Dans **twopi**, une arête avec `weight=0` ne compte pas quand le moteur cherche le chemin vers
le centre.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/weight/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
