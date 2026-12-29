---
description: Všechna klíčová slova Graphvizu s ukázkami k úpravám
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dokumentace Graphvizu

Graphviz kreslí grafy z textu. Napíšete, co je s čím spojeno, v jazyce zvaném DOT a modul
rozvržení najde všemu místo. Tyto stránky to všechno popisují tak, jak to v prohlížeči
provádí dot-engine.

Změňte text vlevo a kresba se změní s ním:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Hledáte jedno klíčové slovo? Viz [Klíčová slova od A do Z](./a-z). Chcete-li dot-engine
volat z vlastního kódu, přečtěte si [Začínáme](/cs/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## O těchto stránkách {#about}

dot-engine a tato dokumentace jsou nezávislé na projektu Graphviz. Klíčová slova a jejich
chování jsou vyčteny ze zdrojového kódu Graphvizu a porovnány s kresbami ze samotného
Graphvizu. Kde se oba liší, stránka to říká.

Část textu vychází z [dokumentace Graphvizu](https://graphviz.org/docs/), dostupné pod
licencí [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Stránky, kterých se to týká,
to uvádějí na konci.
