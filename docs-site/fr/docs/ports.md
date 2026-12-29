---
description: Commencer ou finir une arête sur un côté ou un champ
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Où les arêtes touchent un nœud

Une arête pointe vers le centre d’un nœud et s’arrête à sa bordure. Vous pouvez la mener
plutôt vers un côté, ou vers un champ d’un [enregistrement](./records) ou une cellule d’un
[tableau](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port et node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Écrivez l’emplacement après le nom du nœud, avec deux-points :

- **`a:e`**, un côté : `n`, `e`, `s` et `w` pour le haut, la droite, le bas et la gauche, et
  `ne`, `se`, `sw` et `nw` pour les coins.
- **`a:x`**, un champ ou une cellule, par le nom qu’il y porte.
- **`a:x:e`**, un côté d’un champ ou d’une cellule.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Deux signes de plus prennent la place d’un côté. `c` est le centre. Avec `_`, qui est la
valeur par défaut, l’arête va vers le côté libre le plus proche d’un champ, ou vers le centre
du nœud.

Un côté garde sa place quand vous faites pivoter le dessin avec [`rankdir`](./direction) : `n`
est toujours le haut. S’il n’existe pas de tel port, il y a un avertissement, et l’arête va
vers le nœud.

Avec [`splines=ortho`](./routing#splines), les arêtes ne vont pas vers les ports et les côtés.

## headport et tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

La même chose sous forme d’attributs : `headport` est là où l’arête se termine, `tailport` là
où elle commence. Utilisez-les pour fixer le côté de nombreuses arêtes à la fois.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Sans le nœud, un champ et un côté s’écrivent `headport="x:e"`. Si une arête a les deux,
`headport` l’emporte sur le côté écrit après le nom.

## headclip et tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Avec `false`, l’arête n’est pas coupée à la bordure, mais continue jusqu’au centre du nœud.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Il ne fait rien à une extrémité où vous avez choisi un côté.
