---
description: Indiquer où vont les nœuds, et seulement dessiner
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vos propres positions

Vous pouvez fixer certains nœuds et laisser le moteur placer les autres. Ou vous pouvez
donner toutes les positions, et dot-engine ne fait que dessiner.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

L’endroit où se trouve le centre d’un nœud : `x,y`, avec `y` vers le haut. L’unité dépend du
moteur.

- Dans **neato** et **fdp**, ce sont des pouces. Le nœud commence là, mais se déplace. Avec un
  `!` à la fin, il reste.
- Dans **nop**, ce sont des points, et le nœud ne se déplace jamais.

Les autres moteurs l’ignorent. Le dessin est déplacé de sorte qu’il commence en bas à gauche,
seules les distances comptent donc.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Sur une arête, `pos` contient les points de sa ligne. Seul `nop2` lit cela.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

La même chose que le `!`, mais pour beaucoup de nœuds à la fois.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Combien de vos unités font un pouce. Avec `72`, vous pouvez écrire des points.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop et nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Deux noms pour un seul moteur. Il garde tous les nœuds où ils sont et ne trouve que les
lignes des arêtes. Utilisez-le pour un graphe qui a déjà une disposition, comme dans la sortie
de [`dot`](./formats#dot). Si un nœud n’a pas de `pos`, c’est une erreur.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

L’équivalent dans Graphviz est `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Garde aussi les lignes des arêtes et les places des étiquettes, si le graphe les a.
L’équivalent de `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Laisse les nombres tels quels au lieu de déplacer le dessin en bas à gauche. Dans dot-engine,
cela ne fonctionne qu’avec `nop`. Dans Graphviz, cela fonctionne aussi avec neato. Vous le voyez
dans les formats texte, où sont les positions.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

L’endroit où sont les nœuds avant que le moteur commence. Un autre départ peut donner un autre
dessin. Si le vôtre paraît emmêlé, essayez quelques nombres.

- **Un nombre** disperse les nœuds. Le même nombre donne le même dessin.
- **`regular`** les place sur un cercle.
- **`self`** fait trouver à neato un départ par lui-même.
- **`random`** : dans Graphviz, un dessin différent à chaque fois. Dans dot-engine, c’est
  toujours le même.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Fait pivoter le dessin de sorte que la première arête soit à plat, avec le premier nœud à
gauche. Un nombre est l’angle que l’arête reçoit à la place.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim et dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Le nombre de dimensions de la disposition. Avec `3`, le moteur a plus de place pour démêler le
graphe, et vous voyez le résultat d’en haut. `dimen` indique combien d’entre elles sont
gardées pour la sortie. Si vous ne définissez que `dimen`, il compte pour les deux.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

La troisième coordonnée, pour `dim=3`. Elle est écrite dans la sortie, mais un dessin ne la
montre pas.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/pos/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
