---
description: Dessiner des réseaux, et corriger longueurs et chevauchements, pas à pas
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutoriel : dessiner des réseaux

Les ordinateurs d’un réseau, ou les personnes qui se connaissent, n’ont ni haut ni bas.
Pour ces graphes, il y a neato. Ce tutoriel montre comment l’utiliser, et comment l’aider
quand un dessin n’est pas encore bon. Si DOT est nouveau pour vous, commencez par
[vos premiers dessins](./tutorial-dot).

## Un graphe sans flèches

Écrivez `graph` au lieu de `digraph`, et `--` au lieu de `->`. `layout=neato` choisit
le moteur.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Les étiquettes, les formes, les couleurs et les polices fonctionnent comme dans dot. Il n’y
a pas de niveaux, donc `rankdir` et `rank` ne font rien.

Vous pouvez aussi omettre `layout` et choisir le moteur là où vous dessinez le graphe, comme
le font les exemples ci-dessous. [Choisir un moteur de disposition](./engines) explique comment.

## Ressorts

neato imagine un ressort entre chaque paire de nœuds. Plus il faut d’arêtes pour aller de
l’un à l’autre, plus le ressort est long. Puis il déplace les nœuds jusqu’à ce que les
ressorts soient aussi détendus que possible. Ainsi, les nœuds proches dans le graphe sont
proches dans le dessin, et les arêtes ont à peu près la même longueur.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Arêtes plus longues et plus courtes

`len` est la longueur qu’une arête devrait avoir, en pouces. Sans lui, c’est `1`. Ici, une
arête est deux fois plus longue que les autres :

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato s’en approche autant qu’il le peut, mais les autres ressorts tirent aussi.

Une arête avec `style=invis` n’est pas dessinée, mais son ressort est là. Utilisez-en une
pour maintenir deux nœuds ensemble, ou à l’écart. Le `weight` d’une arête ne fait rien ici,
sauf si vous définissez aussi `mode=KK`. Voir [Longueur et poids des arêtes](./edge-length).

## Un autre départ

neato part d’emplacements qui semblent aléatoires, mais qui sont les mêmes à chaque fois.
Le même texte donne donc le même dessin. Si des arêtes se croisent sans nécessité, essayez
un autre départ : un nombre, ou `self`, qui calcule d’abord une disposition rapide. Retirez
`start=self` ici, et deux arêtes se croisent :

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Il est normal d’essayer quelques nombres et de garder le meilleur dessin.
[En savoir plus sur `start`](./positions#start).

## Emplacements fixes

`pos` indique où se trouve un nœud, en pouces, d’abord vers la droite puis vers le haut.
Avec un `!` à la fin, le nœud reste là. neato trouve des places pour les autres.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Utilisez-le pour une carte, ou pour garder les nœuds importants là où les lecteurs les
attendent. [Vos propres positions](./positions) en dit plus.

## Nœuds les uns sur les autres

neato regarde le milieu de chaque nœud, pas sa taille. De grandes étiquettes peuvent alors
se recouvrir. `overlap=false` écarte les nœuds après coup, et `sep` indique la place à
laisser autour d’eux.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Supprimer les chevauchements](./overlap) énumère les autres méthodes.

## Arêtes autour des nœuds

Les arêtes sont des lignes droites, même là où un nœud est sur le chemin. Avec
`splines=true`, elles le contournent. Cela demande des nœuds qui ne se chevauchent pas :
s’ils se chevauchent, définissez aussi `overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Routage des arêtes](./routing) montre les autres sortes de lignes.

## Tout ensemble

Ce dessin montre ce qu’une école conserve dans sa base de données : les rectangles sont des
choses, les ellipses sont ce que l’on sait d’elles, et les losanges disent comment elles
vont ensemble.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Pour continuer

- **Plus de quelques centaines de nœuds ?** [sfdp](./sfdp) est fait pour les grands graphes.
- **Un anneau, ou des anneaux autour d’un centre ?** Voir
  [circo et twopi](./circo-twopi).
- **Un contrôle plus fin :** [neato](./neato) a les réglages de sa façon de chercher, et du
  moment où il s’arrête.
- **Sur votre propre site :** [Choisir un plugin](./plugins).

La méthode est décrite dans
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Ce tutoriel est adapté de
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf), de Stephen C. North,
qui fait partie de la documentation de Graphviz, publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
