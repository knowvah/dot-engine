---
description: Desenhe milhares de nós
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: grafos grandes

sfdp funciona como o fdp, mas primeiro desenha um grafo mais simples e depois preenche o
resto. Isso o torna rápido. Ele omite as caixas dos clusters.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Para grafos grandes, use nós pequenos, como [`point`](./shapes#point), e nenhum rótulo.
Pequenas diferenças nos números podem girar ou espelhar o desenho, por isso ele pode parecer
diferente daquele do Graphviz.

[`K`](./fdp#k), o comprimento das arestas, também funciona aqui.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Com quanta força os nós distantes se afastam uns dos outros. Um número maior deixa o desenho
menos largo.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Move os nós mais uma vez no final, para que fiquem distribuídos de modo mais uniforme. Os
valores são maneiras diferentes de fazer isso; experimente para ver qual fica melhor.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Coloca os nós que estão pendurados em um mesmo centro em um círculo uniforme em volta dele.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Gira o desenho pronto, em graus no sentido anti-horário. O texto permanece na vertical.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Com que exatidão ele soma as forças entre nós distantes. `fast` é mais rápido e menos exato,
`none` conta cada par e é lento.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Quantos grafos mais simples ele desenha primeiro, no máximo. Com poucos, é mais lento.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Para rótulos de arestas que você desenha como nós. Um nó conta como rótulo se o nome dele
começa com `|edgelabel|`. Com `3` ou `4`, ele vai para o meio entre os dois nós entre os
quais está. `1` e `2` apenas o puxam para lá, e muitas vezes não fazem nada.

Não use `1` nem `3` junto com `overlap=prism`: o dot-engine então para com um erro, e o
Graphviz trava e encerra.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Saiba mais

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
