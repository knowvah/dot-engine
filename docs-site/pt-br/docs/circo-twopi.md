---
description: Desenhe anéis, ou círculos em volta de um centro
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo e twopi: círculos

circo desenha anéis. twopi desenha um nó no centro e os outros em círculos em volta dele.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Cada parte do grafo em que os nós estão conectados de mais de uma maneira vira um anel. Bom
para redes de computadores, por exemplo.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

A menor distância entre os nós, em polegadas. Um número menor produz anéis menores. Não vá
abaixo de 0: o dot-engine então usa `1`, e o Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Coloca todos os nós em um único anel.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Os nós com uma aresta até o centro ficam no primeiro círculo, os que estão a duas arestas de
distância, no segundo, e assim por diante. A distância entre os círculos é
[`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

O nó no centro para o twopi, e aquele por onde o circo começa. Sem ele, o mecanismo procura
um bom. No grafo, dê o nome do nó; em um nó, escreva `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Se não existe tal nó, o mecanismo escolhe um por conta própria. No Graphviz, o twopi também
escreve um aviso.

## Saiba mais

- Para o circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  e [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Para o twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
