---
description: Všetky kľúčové slová Graphvizu s ukážkami, ktoré môžete upravovať
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dokumentácia Graphvizu

Graphviz kreslí grafy z textu. Napíšete, čo je s čím spojené, v jazyku zvanom DOT a modul
rozloženia nájde miesto pre všetko. Tieto stránky opisujú celý jazyk tak, ako ho spracúva
dot-engine v prehliadači.

Zmeňte text vľavo a kresba sa prispôsobí:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Hľadáte jedno kľúčové slovo? Pozrite si [Kľúčové slová od A po Z](./a-z). Ako volať dot-engine
z vlastného kódu, sa dočítate na stránke [Začíname](/sk/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## O týchto stránkach {#about}

dot-engine a táto dokumentácia sú nezávislé od projektu Graphviz. Kľúčové slová a ich správanie
sú vyčítané zo zdrojového kódu Graphvizu a porovnané s kresbami zo samotného Graphvizu. Kde sa
tieto dva líšia, stránka to uvádza.

Časť textu vychádza z [dokumentácie Graphvizu](https://graphviz.org/docs/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Tie stránky to uvádzajú na konci.
