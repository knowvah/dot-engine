---
description: Placez une image dans un nœud
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Images dans les nœuds

Un nœud peut afficher une image, avec ou sans texte par-dessus.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

La valeur est l’adresse de l’image, écrite telle quelle dans le SVG. Deux choses à savoir quand
vous utilisez dot-engine sur votre propre page :

- dot-engine n’ouvre pas l’image ; votre programme doit donc indiquer sa taille. Sinon, il y a
  un avertissement, et pas d’image.
- Toute personne qui ouvre le SVG doit pouvoir accéder à cette adresse.

Le guide montre comment faire les deux : [Images](/fr/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Le nœud grandit pour contenir l’image et garde sa forme. L’étiquette est dessinée par-dessus
l’image ; `label=""` la supprime. Dans un nœud rond, les coins de l’image dépassent. Les
enregistrements et les nœuds de forme point n’affichent pas d’image.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Pour mettre le texte à côté de l’image, utilisez un tableau avec un
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Ce qui arrive à l’image dans un nœud plus grand qu’elle. Par défaut, elle garde sa taille. Avec
`true`, elle grandit autant qu’elle le peut sans changer ses proportions.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

`width`, `height` et `both` ne changent que l’espace réservé à l’image, dans une direction ou les
deux. Un SVG n’étire pas une image ; elle peut donc se retrouver en haut ou à gauche de cet
espace. C’est le cas dans Graphviz aussi. Utilisez `true`.

Dans un nœud avec [`fixedsize=true`](./node-size#fixedsize) qui est trop petit, l’image
rétrécit toujours. Avec `imagescale=true`, elle est aussi centrée.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Où va l’image dans un nœud plus grand qu’elle : `t`, `m` ou `b` pour le haut, le milieu ou le
bas, puis `l`, `c` ou `r` pour la gauche, le centre ou la droite.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Avec [`labelloc`](./label-position#labelloc), cela place le texte sous l’image :

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Dans Graphviz, les répertoires dans lesquels il cherche les images. dot-engine n’ouvre aucun
fichier, cela ne fait donc rien : écrivez l’adresse complète dans `image`. Dans Graphviz,
`image` peut alors contenir seulement le nom d’un fichier, sans `/`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile et custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

L’ancienne méthode. `shapefile` fait de l’image la forme du nœud : un rectangle aussi grand que
l’image, quoi que dise `shape`. Il l’emporte aussi sur `image`.

Il le fait en définissant `shape=custom`. Seule, cette forme est un rectangle vide, et il y a un
avertissement.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Une forme pour les images en PostScript. Un SVG ne peut pas les afficher, donc rien n’est
dessiné à l’endroit du nœud. Les arêtes vont vers son centre. Dans Graphviz, elles s’arrêtent à
sa bordure.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
