---
description: Alle nøkkelord i Graphviz, med eksempler du kan redigere
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz-dokumentasjon

Graphviz tegner grafer ut fra tekst. Du skriver hva som er koblet til hva, i et språk som
heter DOT, og en layoutmotor finner en plass til alt. Disse sidene beskriver alt sammen
slik dot-engine kjører det, i nettleseren.

Endre teksten til venstre, så følger tegningen med:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Leter du etter ett nøkkelord? Se [Nøkkelord fra A til Å](./a-z). For å kalle dot-engine
fra din egen kode, les [Komme i gang](/no/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Om disse sidene {#about}

dot-engine og denne dokumentasjonen er uavhengige av Graphviz-prosjektet. Nøkkelordene og
oppførselen deres er lest ut av kildekoden til Graphviz, og sammenlignet med tegninger fra
Graphviz selv. Der de to er forskjellige, sier siden det.

Noe av teksten er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). De sidene sier det på slutten.
