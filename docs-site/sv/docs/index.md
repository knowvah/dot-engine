---
description: Varje nyckelord i Graphviz, med exempel att redigera
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz-dokumentation

Graphviz ritar grafer utifrån text. Du skriver vad som är kopplat till vad, i ett språk som
heter DOT, och en layoutmotor hittar en plats för allt. De här sidorna beskriver alltihop så
som dot-engine kör det, i webbläsaren.

Ändra texten till vänster, så följer ritningen med:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Söker du ett enskilt nyckelord? Se [Nyckelord från A till Ö](./a-z). Om du vill anropa
dot-engine från din egen kod, läs [Kom igång](/sv/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Om de här sidorna {#about}

dot-engine och den här dokumentationen är fristående från Graphviz-projektet. Nyckelorden och
deras beteende är utlästa ur Graphviz källkod, och jämförda med ritningar från Graphviz
självt. Där de två skiljer sig åt säger sidan det.

En del text bygger på [Graphviz-dokumentationen](https://graphviz.org/docs/), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). De sidorna säger det i slutet.
