---
description: Każde słowo kluczowe Graphviz, z przykładami do edycji
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dokumentacja Graphviz

Graphviz rysuje grafy na podstawie tekstu. Piszesz, co jest z czym połączone, w języku o
nazwie DOT, a silnik układu znajduje miejsce dla wszystkiego. Te strony opisują całość tak,
jak wykonuje ją dot-engine w przeglądarce.

Zmień tekst po lewej, a rysunek nadąży za zmianą:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Szukasz konkretnego słowa kluczowego? Zobacz [Słowa kluczowe od A do Z](./a-z). Aby wywołać
dot-engine z własnego kodu, przeczytaj [Pierwsze kroki](/pl/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## O tych stronach {#about}

dot-engine i ta dokumentacja są niezależne od projektu Graphviz. Słowa kluczowe i ich
działanie odczytano z kodu źródłowego Graphviz i porównano z rysunkami z samego Graphviz.
Tam, gdzie się różnią, strona to zaznacza.

Część tekstu jest oparta na [dokumentacji Graphviz](https://graphviz.org/docs/),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Takie strony
informują o tym na końcu.
