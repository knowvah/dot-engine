---
description: Öll lykilorð Graphviz, með dæmum sem má breyta
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Skjölun Graphviz

Graphviz teiknar gröf út frá texta. Þú skrifar hvað tengist hverju, á máli sem heitir DOT,
og uppsetningarvél finnur öllu stað. Þessar síður lýsa því öllu eins og dot-engine keyrir
það í vafranum.

Breyttu textanum vinstra megin og teikningin fylgir með:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Ertu að leita að einu lykilorði? Sjá [Lykilorð frá A til Z](./a-z). Til að kalla á
dot-engine úr þínum eigin kóða, lestu [Fyrstu skref](/is/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Um þessar síður {#about}

dot-engine og þessi skjölun eru óháð Graphviz-verkefninu. Lykilorðin og hegðun þeirra eru
lesin úr frumkóða Graphviz og borin saman við teikningar frá Graphviz sjálfu. Þar sem
munur er á þessu tvennu segir síðan frá því.

Hluti textans er lagaður eftir [skjölun Graphviz](https://graphviz.org/docs/), með leyfi
samkvæmt [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Þær síður taka það fram neðst.
