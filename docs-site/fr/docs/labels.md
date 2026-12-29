---
description: Écrivez le texte d’un nœud, d’une arête ou d’un graphe
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Étiquettes

Une étiquette est le texte que vous voyez. Un nœud affiche son nom tant que vous ne lui en
donnez pas une. Les arêtes, les clusters et le graphe n’en ont pas par eux-mêmes.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Les nœuds peuvent ainsi avoir des noms courts, faciles à écrire, et de longues étiquettes.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Le texte prend l’une de deux formes. Entre guillemets, c’est du texte simple, avec les codes
décrits plus bas. Entre `<` et `>`, il est [de type HTML](./html-text), et des parties peuvent
être en gras ou avoir une autre couleur.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` laisse le nœud vide. Dans un [enregistrement (record)](./records), l’étiquette divise
aussi le nœud en champs.

## Nouvelles lignes {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Il y a trois codes pour une nouvelle ligne. Ils disent aussi où va la ligne qui **se termine**
là : `\n` au milieu, `\l` à gauche, et `\r` à droite.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Pour un texte entièrement à gauche, terminez aussi la dernière ligne par `\l`. Sans cela, la
dernière ligne est au milieu.

Le texte n’est jamais coupé en lignes à votre place. Une longue étiquette donne un nœud large.

## Des noms dans le texte {#type-escstring}

<KeywordFacts ids="type:escString" />

Certains codes représentent un nom. Définissez une telle étiquette une seule fois, pour tous les
nœuds ou toutes les arêtes, et chacun affiche le sien. Ils fonctionnent tels quels dans les
étiquettes et les liens ; dans une infobulle, écrivez deux barres obliques inverses. Pointez sur
un nœud pour voir son infobulle.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Pour écrire une barre oblique inverse, mettez-en deux : `"C:\\temp"`.

## \N, \G et \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` est le nom du nœud. Il ne fonctionne que sur les nœuds.
- `\G` est le nom du graphe, ou du cluster, auquel appartient une étiquette.
- `\L` est l’étiquette elle-même. Il sert pour les liens et les infobulles, pas pour les étiquettes.

Dans une [infobulle](./links#tooltip), ces codes et `\E`, `\T` et `\H` demandent deux
barres obliques inverses : `\\N`. Avec une seule, vous n’obtenez que la lettre. C’est le cas
dans Graphviz aussi.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T et \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Pour les arêtes : `\T` est le nom du nœud à la queue, `\H` celui à la tête, et `\E` est les
deux, avec l’opérateur entre eux.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Caractères spéciaux {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Vous pouvez taper n’importe quel caractère tel quel. Ou bien l’écrire comme le fait HTML, par
son nom ou son numéro : `&eacute;`, `&#945;`, `&#x3b1;`. Un nom qui n’existe pas reste tel que
vous l’avez écrit.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Dit à partir de quoi `\l` et `\r` mesurent. Par défaut, c’est le bord du nœud. Avec `true`,
c’est la ligne la plus large du texte, et les lignes restent donc ensemble.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

La documentation de Graphviz le liste aussi pour les arêtes, les clusters et le graphe. Il n’y
fait rien.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attr-types/escString/), publiée sous
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
