---
description: Montrer des parties d’un dessin, ou dessiner les nœuds par-dessus les arêtes
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Calques et ordre de dessin

Avec les calques, un seul graphe donne plusieurs dessins qui se superposent. Chacun ne montre
qu’une partie, et chaque élément garde sa place.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Changez `layerselect` en `machines` dans cet exemple pour voir l’autre calque.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Les noms des calques, du bas vers le haut. Sans cette liste sur le graphe, `layer` ne fait
rien.

Le SVG a un groupe par calque, avec la classe `layer`, pour qu’un script puisse les montrer et
les cacher. Un navigateur les montre tous, l’un par-dessus l’autre. Chacun a son propre
arrière-plan, définissez donc `bgcolor=transparent` pour voir plus que le dernier.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

Le calque sur lequel se trouve un nœud, une arête ou un cluster. La valeur peut être :

- un nom, ou son numéro dans la liste, en commençant par 1
- une plage, comme dans `one:three`
- une liste, comme dans `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Définissez-le sur chaque nœud : une valeur par défaut, comme dans `node [layer=one]`, ne
fonctionne pas encore dans dot-engine. Dans Graphviz, si.

Ce qui n’a pas de `layer` est sur tous les calques. Il y a une exception : un nœud est omis si
toutes ses arêtes sont sur d’autres calques. Les nœuds d’un cluster ne reprennent pas son
calque.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Les calques à dessiner, écrits de la même façon que `layer`. Les autres ne sont pas du tout
dans le SVG.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep et layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

D’autres signes entre les noms, au cas où les noms eux-mêmes contiennent une espace,
deux-points ou une virgule. `layersep` vaut pour `layers` et les plages, `layerlistsep` pour
les listes.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Ce qui est dessiné en premier. Ce qui vient après le recouvre.

- **`breadthfirst`** dessine un nœud, puis ses arêtes, au fil du parcours du graphe.
- **`nodesfirst`** dessine les arêtes par-dessus tous les nœuds.
- **`edgesfirst`** dessine les nœuds par-dessus toutes les arêtes. Utile pour des nœuds
  remplis dans un dessin chargé.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attr-types/layerRange/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
