---
description: Impeça que os nós se cubram uns aos outros
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Remover sobreposições

neato, circo e twopi não se importam se os nós se cobrem uns aos outros. Rótulos grandes são
a causa usual. `overlap=false` afasta os nós.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** deixa os nós onde estão.
- **`false`** ou **`prism`** os afasta e mantém a forma do desenho. É a melhor escolha para a
  maioria dos grafos.
- **`scale`** aumenta todas as distâncias até que nada se sobreponha. **`scalexy`** faz isso
  separadamente para a largura e a altura.
- **`compress`** deixa o desenho o menor que ele pode ser sem sobreposições.
- **`vpsc`** e **`ortho`** movem os nós o mínimo necessário, para os lados ou para cima e para
  baixo.
- **`voronoi`** dá a cada nó uma área própria. É rápido, mas perde a forma.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot não precisa dele e o ignora. Uma palavra desconhecida produz um aviso e conta como
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Quanto espaço deixar em volta de cada nó quando as sobreposições são removidas. Escreva um
`+` e um número de pontos. Dois números, como em `"+20,5"`, são para os lados e para cima e
para baixo.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Sem o `+`, o número diz em quanto os nós são ampliados: `0.5` acrescenta metade do tamanho
deles. Com `overlap=false`, um número sem o `+` não faz nada.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

O espaço entre um nó e as arestas que o contornam, escrito como `sep`. Mantenha-o menor que
`sep`, ou as arestas não encontram passagem. Ele precisa de
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Multiplica as distâncias, antes que as sobreposições sejam removidas. Os nós mantêm o
tamanho. Dois números, como em `"2,1"`, são para a largura e a altura.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Para `prism`, que primeiro escala o desenho e depois remove as sobreposições. Um número acima
de zero é a própria escala. Um abaixo de zero é multiplicado pelo tamanho médio de um nó. Com
`0`, nada é escalado, o que dá um resultado mais compacto.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Depois do `prism`, o desenho é deixado o menor que ele pode ser. `false` omite essa etapa.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Para `voronoi`: quanto a área em volta do desenho cresce em cada passo. `0.05` é cinco por
cento.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/overlap/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
