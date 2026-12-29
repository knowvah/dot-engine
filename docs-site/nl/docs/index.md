---
description: Alle trefwoorden van Graphviz, met voorbeelden die u kunt bewerken
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz-documentatie

Graphviz tekent grafen uit tekst. U schrijft wat met wat verbonden is, in een taal die DOT
heet, en een lay-out-engine vindt een plaats voor alles. Deze pagina's beschrijven het
allemaal zoals dot-engine het uitvoert, in de browser.

Verander de tekst links, en de tekening volgt:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Zoekt u één trefwoord? Zie [Trefwoorden van A tot Z](./a-z). Om dot-engine vanuit uw eigen
code aan te roepen, leest u [Aan de slag](/nl/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Over deze pagina's {#about}

dot-engine en deze documentatie zijn onafhankelijk van het Graphviz-project. De trefwoorden
en hun gedrag zijn uit de broncode van Graphviz gelezen, en vergeleken met tekeningen van
Graphviz zelf. Waar die twee verschillen, staat dat op de pagina.

Sommige tekst is bewerkt uit de [Graphviz-documentatie](https://graphviz.org/docs/),
gepubliceerd onder de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Die
pagina's vermelden dat onderaan.
