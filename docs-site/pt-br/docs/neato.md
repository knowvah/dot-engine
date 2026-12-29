---
description: Ajuste o desenho de uma rede
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: molas

neato trata cada par de nós como se houvesse uma mola entre eles. Quanto mais arestas há
entre dois nós, mais longa é a mola deles. Depois, ele procura o desenho em que as molas
estão sob a menor tensão.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Os nós podem ficar uns sobre os outros. Para evitar isso, defina
[`overlap=false`](./overlap). O comprimento que uma aresta deve ter é definido com
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Como ele procura o melhor desenho.

- **`major`** é o modo usual.
- **`KK`** é um modo mais antigo, e mais lento. `Damping` só funciona aqui.
- **`sgd`** é um modo mais novo.
- **`hier`** faz as arestas apontarem para baixo, mais ou menos, como o dot faz.
- **`ipsep`** é para [`diredgeconstraints`](#diredgeconstraints), e também pode manter os nós
  separados, com `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Um valor desconhecido produz um aviso e conta como `major`. Maiúsculas e minúsculas
importam: é `KK`, não `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Como ele encontra a distância entre dois nós.

- **`shortpath`**: pelo caminho mais curto através das arestas.
- **`circuit`**: mais caminhos entre dois nós os aproximam, como na resistência elétrica.
- **`subset`**: as arestas são mais longas entre nós que têm muitos vizinhos, e poucos deles
  em comum.
- **`mds`**: toma o seu `len` como a distância real. Cada aresta deve ter um.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Com `2`, as distâncias curtas importam mais do que as longas. Com `1`, a diferença é menor.
Outros números produzem um aviso.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Funciona com `mode=ipsep`. Com `diredgeconstraints=true`, as arestas apontam para baixo. Com
`diredgeconstraints=hier`, os nós também são colocados em níveis. No dot-engine, esse valor
pode colocar um nó a alguns pontos de distância de onde o Graphviz o coloca.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

A menor distância entre dois níveis, para `mode=hier` e para `diredgeconstraints`, em
polegadas.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Quando parar, no máximo. Um número pequeno mostra como o desenho vai se formando:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Para quando um passo faz uma diferença menor do que esta. Um número maior é mais rápido e
menos exato.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Quanto um nó se move em cada passo. Apenas para `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

A distância entre nós que nenhuma aresta conecta, em polegadas. Apenas para `mode=KK`. Os
outros modos [agrupam](./packing) as partes de um grafo, seja qual for o valor aqui.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Saiba mais

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), para `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), para `mode=KK`

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/model/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
