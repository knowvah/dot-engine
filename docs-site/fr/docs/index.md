---
description: Tous les mots-clés de Graphviz, avec des exemples à modifier
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Documentation de Graphviz

Graphviz dessine des graphes à partir de texte. Vous écrivez ce qui est relié à quoi, dans un
langage appelé DOT, et un moteur de disposition trouve une place pour chaque chose. Ces pages
le décrivent entièrement tel que dot-engine l’exécute, dans le navigateur.

Modifiez le texte à gauche, et le dessin suit :

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Vous cherchez un mot-clé ? Voir [Mots-clés de A à Z](./a-z). Pour appeler dot-engine depuis
votre propre code, lisez [Premiers pas](/fr/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a> : {{ page.description }}
    </li>
  </ul>
</template>

## À propos de ces pages {#about}

dot-engine et cette documentation sont indépendants du projet Graphviz. Les mots-clés et leur
comportement sont lus dans le code source de Graphviz, et comparés avec des dessins produits par
Graphviz lui-même. Là où les deux diffèrent, la page le dit.

Une partie du texte est adaptée de la [documentation de Graphviz](https://graphviz.org/docs/),
publiée sous licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Les pages concernées le
disent à la fin.
