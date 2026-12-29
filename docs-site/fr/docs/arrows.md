---
description: Choisir les extrémités d’une arête
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pointes de flèche

Dans un `digraph`, chaque arête se termine par une flèche. Vous pouvez choisir sa forme et sa
taille, et en mettre une à l’autre extrémité aussi.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Les extrémités qui ont une flèche. Il ne change que le dessin : dans `a -> b`, `a` reste
au-dessus de `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Un `graph` non orienté n’a pas de flèches tant que vous ne définissez pas `dir`.

## arrowhead et arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

La forme à la fin et au début de l’arête. `arrowtail` n’apparaît qu’avec `dir=both` ou
`dir=back` : c’est la raison habituelle pour laquelle il semble ne rien faire.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Les noms sont en minuscules. Pour un nom qu’il ne connaît pas, dot-engine dessine la flèche
normale. Graphviz n’en dessine aucune, et écrit un avertissement.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Agrandit ou réduit les flèches : `2` vaut deux fois plus grand. Elles grandissent aussi avec
une ligne épaisse.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Triangles {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

La flèche normale, et la même dans l’autre sens. `empty` et `invempty` sont d’anciens noms de
`onormal` et `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Rectangles, points et traits {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Pointes et courbes {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` est un ancien nom de `vee`. `crow` est le signe pour « plusieurs » dans un schéma de
base de données.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Pas de flèche {#none}

<KeywordFacts ids="arrow:none" />

La ligne va jusqu’au nœud. Dans une [suite](#multiple), `none` est un court morceau de ligne
simple.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Formes creuses et demi-formes {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Des lettres devant un nom :

- `o` laisse la forme vide. Pour `normal`, `inv`, `box`, `diamond` et `dot`.
- `l` ne dessine que la moitié gauche, `r` que la droite, vues le long de l’arête. Pour toutes
  les formes sauf `dot`.

Vous pouvez utiliser les deux : `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Écrivez toujours une forme après elles. Une lettre seule désigne la flèche normale dans
Graphviz, mais dot-engine l’ignore.

## Anciennes lettres {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` est la même chose que `o`, et `half` la même chose que `l`. Vous pouvez les voir dans de
vieux fichiers, comme `ediamond` et `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Plusieurs formes {#multiple}

<KeywordFacts ids="arrow:multiple" />

Écrivez jusqu’à quatre noms à la suite. Le premier est celui qui est à côté du nœud.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/arrows.html), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
