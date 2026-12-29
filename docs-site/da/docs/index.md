---
description: Alle nøgleord i Graphviz med eksempler, du kan redigere
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz-dokumentation

Graphviz tegner grafer ud fra tekst. Du skriver, hvad der er forbundet med hvad, i et
sprog kaldet DOT, og en layoutmotor finder en plads til det hele. Disse sider beskriver
det alt sammen, sådan som dot-engine kører det, i browseren.

Ret teksten til venstre, så følger tegningen med:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Leder du efter ét nøgleord? Se [Nøgleord fra A til Z](./a-z). Vil du kalde dot-engine fra
din egen kode, så læs [Kom godt i gang](/da/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Om disse sider {#about}

dot-engine og denne dokumentation er uafhængige af Graphviz-projektet. Nøgleordene og
deres adfærd er læst ud af Graphviz' kildekode og sammenlignet med tegninger fra Graphviz
selv. Hvor de to er forskellige, siger siden det.

Noget af teksten er bearbejdet efter [Graphviz-dokumentationen](https://graphviz.org/docs/),
udgivet under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). De sider siger det til
sidst.
