---
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
description: A Graphviz minden kulcsszava, szerkeszthető példákkal
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz-dokumentáció

A Graphviz szövegből rajzol gráfokat. Ön leírja, mi mivel van összekötve, egy DOT nevű nyelven,
az elrendezésmotor pedig mindennek helyet talál. Ezek az oldalak mindezt úgy írják le, ahogyan a
dot-engine futtatja, a böngészőben.

Módosítsa a bal oldali szöveget, és a rajz követi:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Egy kulcsszót keres? Lásd: [Kulcsszavak A-tól Z-ig](./a-z). Ha a saját kódjából akarja meghívni
a dot-engine-t, olvassa el az [Első lépések](/hu/guide/getting-started) oldalt.

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Ezekről az oldalakról {#about}

A dot-engine és ez a dokumentáció független a Graphviz projekttől. A kulcsszavakat és a
viselkedésüket a Graphviz forráskódjából olvastuk ki, és magának a Graphviznek a rajzaival
hasonlítottuk össze. Ahol a kettő eltér, az oldal jelzi.

A szöveg egy része a [Graphviz-dokumentáción](https://graphviz.org/docs/) alapul, amelynek
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Az érintett oldalak ezt a végükön
jelzik.
