---
description: Rendez les nœuds et les arêtes cliquables
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Liens et infobulles

Les nœuds, les arêtes, les clusters et le dessin entier peuvent être des liens, et peuvent
afficher un texte quand le pointeur les survole.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Un navigateur ne suit ces liens que si le SVG fait partie de la page, ou s’il est ouvert seul.
Dans un `<img>`, ils ne font rien ; utilisez-y une [image map](./image-maps).

Un lien est écrit tel quel dans le SVG, même s’il commence par `javascript:`. Si le graphe vient
de quelqu’un d’autre, nettoyez le SVG avant de l’afficher. `renderSvgInto`
[le fait de lui-même](/fr/guide/browser).

## URL et href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Deux noms pour la même chose. Si les deux sont présents, c’est `href` qui compte. Dans
l’adresse, `\N` est le nom du nœud, et `\T` et `\H` sont les deux extrémités d’une arête.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Sur une arête, le lien est sur la ligne et sur toutes ses étiquettes.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Le texte qui apparaît quand le pointeur s’arrête sur quelque chose. Il fonctionne aussi sans
lien. Un lien sans `tooltip` affiche l’étiquette.

Sur votre propre page, un nœud sans remplissage n’a d’infobulle que sur son texte et son
contour. Remplissez-le avec [`style=filled`](./fills), ou ajoutez ce CSS à la page :
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

L’endroit où le lien s’ouvre. `_blank` est un nouvel onglet. Il ne fait rien sans lien.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Parties d’une arête {#edge-parts}

Une arête a quatre parties qui peuvent chacune être un lien : la ligne, son étiquette, et les
étiquettes à ses deux extrémités. Ce que vous ne définissez pas pour une partie vient de `URL`,
`tooltip` et `target`.

### La ligne {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### L’étiquette {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### La tête {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Ils servent pour le [`headlabel`](./edge-labels#headlabel). Sans lui, il n’y a rien sur quoi
cliquer.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### La queue {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

La même chose pour le `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
