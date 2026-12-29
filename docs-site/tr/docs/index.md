---
description: Graphviz'in her anahtar sözcüğü, düzenlenebilir örneklerle
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz belgeleri

Graphviz, metinden graf çizer. Neyin neye bağlı olduğunu DOT adlı bir dille yazarsınız,
yerleşim motoru da her şeye bir yer bulur. Bu sayfalar bunların tümünü, dot-engine'in
tarayıcıda çalıştırdığı biçimiyle anlatır.

Soldaki metni değiştirin, çizim buna uyar:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Tek bir anahtar sözcük mü arıyorsunuz? Bkz. [A'dan Z'ye anahtar sözcükler](./a-z).
dot-engine'i kendi kodunuzdan çağırmak için [Başlarken](/tr/guide/getting-started)
sayfasını okuyun.

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Bu sayfalar hakkında {#about}

dot-engine ve bu belgeler Graphviz projesinden bağımsızdır. Anahtar sözcükler ve
davranışları Graphviz kaynak kodundan okunur ve Graphviz'in kendi çizimleriyle
karşılaştırılır. İkisinin farklılaştığı yerde sayfa bunu belirtir.

Bazı metinler, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla sunulan
[Graphviz belgelerinden](https://graphviz.org/docs/) uyarlanmıştır. O sayfalar bunu en
sonda belirtir.
