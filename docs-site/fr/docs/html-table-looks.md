---
description: Mettez en forme les cellules d’un tableau, ajoutez des liens, reliez-y des arêtes
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Étiquettes de type HTML : bordures, couleurs, liens

Comment donner à un [tableau](./html-tables) l’apparence voulue, et comment les arêtes et les
liens utilisent ses cellules.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

Cette première ligne de réglages mérite d’être retenue : elle donne un tableau à traits simples.

## Bordures

### BORDER et CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

L’épaisseur des traits, en points ; `0` veut dire aucun trait. Le `BORDER` d’un tableau est le
trait qui l’entoure, et compte aussi pour les cellules. Pour donner aux cellules un autre
trait qu’au tableau, utilisez `CELLBORDER` pour toutes, ou `BORDER` sur une seule.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

Les côtés qui reçoivent un trait : n’importe lesquels parmi `L`, `T`, `R` et `B`, pour la
gauche, le haut, la droite et le bas.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Une valeur vide donne les quatre côtés. Pour n’en avoir aucun, utilisez `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` arrondit les coins. `DASHED` et `DOTTED` changent le trait, et `INVIS` le masque.
`RADIAL` sert aux [dégradés](#table-gradientangle). Utilisez des virgules pour en mettre
plusieurs, comme dans `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

La documentation de Graphviz ne cite que `ROUNDED` et `RADIAL`. Les autres y fonctionnent
aussi.

## Couleurs

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

La couleur des traits. Une cellule qui n’en a pas prend celle de son tableau, et un tableau
celle de son nœud. Pour le texte, utilisez [`FONT`](./html-text#font).

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

La couleur derrière le tableau ou la cellule.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Dégradés {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Avec deux couleurs dans `BGCOLOR`, l’une se fond dans l’autre, de gauche à droite.
`GRADIENTANGLE` fait tourner cela, en degrés, dans le sens inverse des aiguilles d’une montre.
Avec `STYLE="RADIAL"`, la première couleur est au centre.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## Images {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Une cellule peut contenir une image au lieu de texte. `SRC` est son adresse ; ce que la page sur
les [images dans les nœuds](./images) en dit est vrai ici aussi. Le texte va dans sa propre
cellule : une cellule avec les deux est une erreur.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` rend l’image aussi grande que la cellule le permet. Les autres valeurs sont
celles d’[`imagescale`](./images#imagescale), avec le même inconvénient. Sans `SCALE`, c’est
l’`imagescale` du nœud qui compte.

## Arêtes vers une cellule {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` donne un nom à un tableau ou à une cellule. Une arête y va sous la forme `node:name`.
Pour choisir aussi le côté, ajoutez une direction : `node:name:e` est son côté droit.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## Liens

### HREF et TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Fait du tableau ou de la cellule un lien. `TARGET="_blank"` l’ouvre dans un nouvel onglet.
`TARGET` ne fait rien sans `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE et TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Deux noms pour une même chose : le texte qui apparaît quand vous pointez sur le tableau ou la
cellule. Il n’a pas besoin d’un `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

N’en utilisez qu’un seul des deux. Avec les deux, dot-engine affiche `TITLE`, et Graphviz le
dernier.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

L’identifiant du lien dans le SVG, pour un script ou une feuille de style. Il n’est écrit que
s’il y a un `HREF`, un `TITLE` ou un `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/shapes.html#html), publiée sous
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
