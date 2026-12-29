---
description: Toate cuvintele-cheie Graphviz, cu exemple pe care le puteți edita
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Documentația Graphviz

Graphviz desenează grafuri din text. Scrieți ce este conectat cu ce, într-un limbaj numit DOT,
iar un motor de aranjare găsește un loc pentru fiecare lucru. Aceste pagini descriu totul așa
cum îl rulează dot-engine, în browser.

Modificați textul din stânga, iar desenul se actualizează:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Căutați un cuvânt-cheie anume? Vedeți [Cuvinte-cheie de la A la Z](./a-z). Pentru a apela
dot-engine din propriul cod, citiți [Primii pași](/ro/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Despre aceste pagini {#about}

dot-engine și această documentație sunt independente de proiectul Graphviz. Cuvintele-cheie și
comportamentul lor sunt preluate din codul sursă Graphviz și comparate cu desene făcute de
Graphviz însuși. Unde cele două diferă, pagina o spune.

O parte din text este adaptată după [documentația Graphviz](https://graphviz.org/docs/), sub
licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Acele pagini o spun la sfârșit.
