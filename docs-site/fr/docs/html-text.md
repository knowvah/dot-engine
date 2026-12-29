---
description: Mélangez gras, couleurs et tailles dans une même étiquette
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Étiquettes de type HTML : texte

Une étiquette entre `<` et `>` au lieu de guillemets peut changer d’apparence d’un mot à
l’autre.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Ce à quoi faire attention :

- Cela ressemble seulement à du HTML. Il n’existe que les éléments de cette page,
  ceux des [tableaux](./html-tables), et [`MATH`](./math#math) pour les formules.
- Fermez chaque élément : `<BR/>`, pas `<BR>`.
- Écrivez `&`, `<` et `>` dans le texte sous la forme `&amp;`, `&lt;` et `&gt;`.
- `\n` et les autres codes avec une barre oblique inverse ne fonctionnent pas. Utilisez `<BR/>`.

Après une faute, le nœud est dessiné sans son étiquette, et il y a une erreur. La commande `dot`
de Graphviz ne dessine rien du tout.

## Gras, italique et traits {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Gras, italique, un trait sous, au-dessus ou au travers du texte. Vous pouvez imbriquer l’un dans
l’autre.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Texte abaissé et surélevé {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Déplace le texte vers le bas ou vers le haut. Il ne devient pas plus petit. Pour cela, mettez un
`FONT` autour.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nouvelles lignes {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` indique où va la ligne qui **se termine** là. Mettez-en donc un aussi à la fin de la
dernière ligne.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Un saut de ligne dans le fichier DOT lui-même ne se voit pas, mais les espaces au début de la
ligne suivante se voient. N’indentez donc pas le texte.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Change la couleur, la police ou la taille de ce qu’il contient. Ce que vous omettez reste comme
autour de lui.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Commentaires {#comment}

<KeywordFacts ids="html:comment" />

Le texte entre `<!--` et `-->` est omis.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/shapes.html#html), publiée sous
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
