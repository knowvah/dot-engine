---
description: Todas as palavras-chave do Graphviz, com exemplos para editar
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Documentação do Graphviz

O Graphviz desenha grafos a partir de texto. Você escreve o que está ligado a quê, em uma
linguagem chamada DOT, e um mecanismo de layout encontra um lugar para cada coisa. Estas
páginas descrevem tudo isso como o dot-engine o executa, no navegador.

Mude o texto à esquerda, e o desenho acompanha:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Procurando uma palavra-chave? Veja [Palavras-chave de A a Z](./a-z). Para chamar o dot-engine
a partir do seu próprio código, leia [Primeiros passos](/pt-br/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Sobre estas páginas {#about}

O dot-engine e esta documentação são independentes do projeto Graphviz. As palavras-chave e o
comportamento delas são lidos no código-fonte do Graphviz e comparados com desenhos do próprio
Graphviz. Onde os dois diferem, a página informa.

Parte do texto é adaptada da [documentação do Graphviz](https://graphviz.org/docs/),
licenciada sob a [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Essas páginas informam
isso no final.
