---
description: Tutte le parole chiave di Graphviz, con esempi da modificare
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Documentazione di Graphviz

Graphviz disegna grafi a partire da un testo. Scrivi che cosa è collegato a che cosa, in un
linguaggio chiamato DOT, e un motore di layout trova un posto a ogni cosa. Queste pagine
descrivono tutto questo così come lo esegue dot-engine, nel browser.

Cambia il testo a sinistra, e il disegno si aggiorna:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Cerchi una parola chiave? Vedi [Parole chiave dalla A alla Z](./a-z). Per chiamare
dot-engine dal tuo codice, leggi [Primi passi](/it/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Informazioni su queste pagine {#about}

dot-engine e questa documentazione sono indipendenti dal progetto Graphviz. Le parole chiave
e il loro comportamento sono ricavati dal codice sorgente di Graphviz, e confrontati con i
disegni prodotti da Graphviz stesso. Dove i due differiscono, la pagina lo dice.

Parte del testo è adattata dalla [documentazione di Graphviz](https://graphviz.org/docs/),
distribuita con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Le pagine in
questione lo dicono in fondo.
