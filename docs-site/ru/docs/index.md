---
description: Все ключевые слова Graphviz с примерами, которые можно менять
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Документация Graphviz

Graphviz рисует графы по тексту. Вы записываете, что с чем соединено, на языке, который
называется DOT, а механизм компоновки находит место для всего. Эти страницы описывают всё
это так, как оно выполняется в dot-engine, в браузере.

Измените текст слева, и рисунок изменится вслед за ним:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Ищете одно ключевое слово? См. [Ключевые слова от A до Z](./a-z). Чтобы вызывать
dot-engine из своего кода, прочитайте [Начало работы](/ru/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Об этих страницах {#about}

dot-engine и эта документация не связаны с проектом Graphviz. Ключевые слова и их
поведение взяты из исходного кода Graphviz и сверены с рисунками самого Graphviz. Там, где
они расходятся, на странице это сказано.

Часть текста основана на [документации Graphviz](https://graphviz.org/docs/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). На таких страницах это
указано в конце.
