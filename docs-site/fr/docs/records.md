---
description: Divisez un nœud en champs
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Enregistrements (records)

Un enregistrement (record) est un rectangle divisé en champs, tous écrits dans une seule
étiquette. Il est rapide à écrire, ce qui le rend pratique pour des tableaux et des structures
de données simples.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Pour des couleurs, des bordures ou des styles de texte dans des champs isolés, utilisez plutôt
un [tableau](./html-tables). Il peut faire tout ce que fait un enregistrement, et davantage.

## record et Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Les deux ne diffèrent que par les coins, qui sont arrondis dans un `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Un enregistrement est toujours ce rectangle. `sides`, `peripheries` et les autres
[réglages de polygone](./polygons) ne font rien.

## Champs {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` sépare deux champs.
- `{ … }` change la direction. Des champs côte à côte se retrouvent les uns sur les autres, et
  inversement. Vous pouvez mettre des accolades à l’intérieur d’accolades.
- `<name>` au début d’un champ lui donne un nom. Des arêtes peuvent alors y aller, sous la forme
  `node:name`. Le nom ne s’affiche pas.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Avec [`rankdir=LR`](./direction), tout est tourné : les champs commencent les uns sur les autres.

Pour écrire l’un des caractères `| { } < >` comme du texte, mettez un `\` devant. Plusieurs
espaces comptent pour une seule, sauf si chacune a un `\` devant. S’il manque une accolade, il y
a une erreur, et le nœud affiche son nom à la place. La commande `dot` de Graphviz ne dessine
alors rien.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/shapes.html#record), publiée sous
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
