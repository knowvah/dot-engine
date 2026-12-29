---
description: Faire pivoter le dessin entier
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotation

Fait pivoter le dessin terminé, avec son texte, de 90 degrés dans le sens inverse des
aiguilles d’une montre. C’est pour le papier : un dessin large tient alors sur une page.

Pour qu’un graphe aille de gauche à droite, avec un texte que vous pouvez lire, utilisez
plutôt [`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Seul `90` fait quelque chose. Tout autre nombre est ignoré.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

La même chose que `rotate=90`. Il en est de même de `orientation=landscape` sur le graphe.
L’un d’eux suffit.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
