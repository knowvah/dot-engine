---
description: Kaikki Graphvizin avainsanat sekä muokattavat esimerkit
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz-dokumentaatio

Graphviz piirtää graafeja tekstistä. Kirjoitat, mikä on yhteydessä mihinkin, DOT-nimisellä
kielellä, ja asettelumoottori etsii kaikelle paikan. Nämä sivut kuvaavat sen kaiken
sellaisena kuin dot-engine suorittaa sen selaimessa.

Muuta vasemmalla olevaa tekstiä, niin piirros seuraa perässä:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Etsitkö yhtä avainsanaa? Katso [Avainsanat A–Z](./a-z). Jos haluat kutsua dot-enginea
omasta koodistasi, lue [Aloitus](/fi/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Tietoa näistä sivuista {#about}

dot-engine ja tämä dokumentaatio ovat Graphviz-projektista riippumattomia. Avainsanat ja
niiden toiminta on luettu Graphvizin lähdekoodista, ja niitä on verrattu Graphvizin omiin
piirroksiin. Missä nämä kaksi eroavat, sivu kertoo siitä.

Osa tekstistä on mukailtu [Graphviz-dokumentaatiosta](https://graphviz.org/docs/), jonka
lisenssi on [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Ne sivut kertovat siitä
lopussa.
