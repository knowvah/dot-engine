---
description: Kõik Graphvizi märksõnad koos muudetavate näidetega
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphvizi dokumentatsioon

Graphviz joonistab tekstist graafe. Te kirjutate, mis on millega ühendatud, keeles, mille
nimi on DOT, ja paigutusmootor leiab igale asjale koha. Need lehed kirjeldavad seda kõike
nii, nagu dot-engine seda brauseris käitab.

Muutke vasakul olevat teksti ja joonis tuleb kaasa:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Otsite üht märksõna? Vaadake lehte [Märksõnad A–Z](./a-z). Kui soovite dot-engine'it oma
koodist välja kutsuda, lugege lehte [Alustamine](/et/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Nendest lehtedest {#about}

dot-engine ja see dokumentatsioon on Graphvizi projektist sõltumatud. Märksõnad ja nende
käitumine on loetud Graphvizi lähtekoodist ning neid võrreldakse Graphvizi enda
joonistega. Kus need kaks erinevad, seal leht seda ütleb.

Osa tekstist põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/docs/), mis on
avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all. Need lehed
ütlevad seda lõpus.
