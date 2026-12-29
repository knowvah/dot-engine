---
description: Gire o desenho inteiro
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotação

Gira o desenho pronto, com o texto dele, em 90 graus no sentido anti-horário. Isto é para o
papel: um desenho largo então cabe em uma página.

Para que um grafo vá da esquerda para a direita, com um texto que você consiga ler, use
[`rankdir`](./direction) em vez disso.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Apenas `90` faz alguma coisa. Qualquer outro número é ignorado.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

O mesmo que `rotate=90`. `orientation=landscape` no grafo também é. Um deles basta.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
