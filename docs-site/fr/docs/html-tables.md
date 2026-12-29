---
description: Disposez un nœud sous forme de tableau
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Étiquettes de type HTML : tableaux

Une étiquette entre `<` et `>` au lieu de guillemets est lue comme un petit langage qui
ressemble à HTML. Avec un tableau dedans, un nœud peut avoir des lignes, des colonnes et des
cellules de tailles différentes.

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

Trois choses à savoir avant de commencer :

- Définissez `shape=plain`. Le tableau constitue alors tout le nœud. Avec d’autres formes, le
  tableau se trouve à l’intérieur de la forme.
- Ce n’est pas du HTML. Seuls les éléments et attributs de ces pages existent, et chaque élément
  doit être fermé : `<HR/>`, pas `<HR>`.
- Les noms peuvent être en majuscules ou non. Ces pages utilisent les majuscules.

Toutes les tailles sont en points : 72 par pouce.

## Tableaux, lignes et cellules {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Un `TABLE` contient des lignes, un `TR` contient des cellules, et un `TD` contient du texte, une
image ou un autre tableau. Une cellule contient l’un de ces éléments, pas un mélange.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

Un autre nom pour `TR`. Ce n’est **pas** une cellule d’en-tête, comme c’est le cas en HTML. Pour
un en-tête, utilisez un `TD` avec du texte en gras.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## Cellules qui couvrent plusieurs cases {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Le nombre de colonnes ou de lignes que couvre une cellule. Une ligne ne liste que les cellules
qui y commencent ; la deuxième ligne a donc ici deux cellules et non trois.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## Lignes entre les cellules

### HR et VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Un trait entre deux lignes, ou entre deux cellules d’une ligne. Ils se voient le mieux sans les
bordures des cellules.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS et COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Les mêmes traits entre toutes les lignes, ou toutes les colonnes. La seule valeur est `*`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## Taille

### Taille d’un tableau {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` et `HEIGHT` sont le minimum que prend le tableau. Il grandit quand même quand son
contenu demande plus. Quand celui-ci demande moins, les cellules gardent leur taille et restent
en haut à gauche. Pour agrandir les cellules, définissez la taille sur elles.

Avec `FIXEDSIZE="TRUE"`, il ne grandit pas. Cela demande à la fois un `WIDTH` et un `HEIGHT`. Le
contenu qui ne tient pas dépasse, avec un avertissement.

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### Taille d’une cellule {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

La même chose pour une seule cellule. Le reste de sa colonne devient aussi large, et le reste de
sa ligne aussi haut. Une cellule avec `FIXEDSIZE="TRUE"` ignore la taille de son contenu, mais
remplit quand même sa colonne et sa ligne.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## Alignement

### Dans une cellule {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Où va le contenu dans une cellule plus grande que lui.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

Les lignes d’un texte se déplacent ensemble, en un seul bloc. Avec `ALIGN="TEXT"`, chaque ligne
est placée séparément sur toute la largeur de la cellule, comme le dit son `BR`.

### Lignes de texte {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Où vont les lignes à l’intérieur du bloc de texte. Cela vaut pour chaque ligne de la cellule,
sauf celles qui se terminent par un `BR` avec son propre `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Un tableau dans une cellule {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Où va un tableau dans la cellule qui l’entoure. Cela ne fonctionne que pour un tableau avec
`FIXEDSIZE="TRUE"` ; tout autre tableau grandit pour remplir la cellule. Sur un tableau qui
n’est pas dans une cellule, les deux ne font rien.

Deux valeurs de `ALIGN` sont étranges. Avec `RIGHT`, le tableau est dessiné trop large, au-delà
du bord de la cellule, dans Graphviz aussi. Avec `LEFT`, il garde ici sa propre largeur, mais
Graphviz le dessine aussi large que haut.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## Espacement

### À l’intérieur des cellules {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

L’espace entre la bordure d’une cellule et son contenu. Définissez-le sur le tableau pour toutes
les cellules, ou sur une seule cellule.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Entre les cellules {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

L’espace entre deux cellules, et entre les cellules et la bordure du tableau. Avec
`CELLSPACING="0"`, les bordures des cellules se touchent.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING sur une cellule {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Une cellule accepte `CELLSPACING`, mais cela ne change rien, dans Graphviz non plus.
Définissez-le sur le tableau.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/shapes.html#html), publiée sous
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
