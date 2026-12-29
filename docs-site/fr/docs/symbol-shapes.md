---
description: Dessinez un fichier, une base de données ou un composant
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symboles : fichiers, bases de données, composants

Certaines formes représentent un objet, ce qui aide dans les dessins de logiciels.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Ce sont des nœuds comme les autres : ils prennent une couleur, et vous pouvez leur donner une
[taille](./node-size).

## Papier et dossiers {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Une feuille avec un coin plié, une page avec un onglet à gauche, et un dossier avec son onglet à
droite.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Données et programmes {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Un cylindre est le signe habituel d’une base de données. Le composant est celui d’UML. `box3d`
est un rectangle avec de la profondeur.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Ici, un cylindre a toujours un seul contour. Dans Graphviz, `peripheries=2` lui en donne un
second.
