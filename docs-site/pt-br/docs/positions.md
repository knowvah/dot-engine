---
description: Diga para onde os nós vão, e apenas desenhe
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Suas próprias posições

Você pode fixar alguns nós e deixar o mecanismo colocar os outros. Ou pode dar todas as
posições, e o dot-engine apenas desenha.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Onde está o centro de um nó: `x,y`, com `y` para cima. A unidade depende do mecanismo.

- No **neato** e no **fdp**, são polegadas. O nó começa ali, mas se move. Com um `!` no final,
  ele fica.
- No **nop**, são pontos, e o nó nunca se move.

Os outros mecanismos o ignoram. O desenho é deslocado para que comece embaixo à esquerda, por
isso apenas as distâncias importam.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Em uma aresta, `pos` contém os pontos da linha dela. Apenas `nop2` lê isso.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

O mesmo que o `!`, mas para muitos nós de uma vez.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Quantas das suas unidades formam uma polegada. Com `72`, você pode escrever pontos.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop e nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Dois nomes para um mesmo mecanismo. Ele mantém todos os nós onde estão e apenas encontra as
linhas das arestas. Use-o para um grafo que já tem um layout, como na saída de
[`dot`](./formats#dot). Se um nó não tem `pos`, isso é um erro.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

O mesmo no Graphviz é `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Também mantém as linhas das arestas e os lugares dos rótulos, se o grafo os tem. O mesmo que
`neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Deixa os números como estão em vez de deslocar o desenho para embaixo à esquerda. No
dot-engine, apenas `nop` faz isso; neato o ignora, o que não acontece no Graphviz. Você vê
isso nos formatos de texto, onde estão as posições.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Onde os nós estão antes de o mecanismo começar. Outro início pode produzir outro desenho. Se
o seu parece emaranhado, experimente alguns números.

- **Um número** espalha os nós. O mesmo número produz o mesmo desenho.
- **`regular`** os coloca em um círculo.
- **`self`** faz o neato encontrar um início por conta própria.
- **`random`**: no Graphviz, um desenho diferente a cada vez. No dot-engine, é sempre o
  mesmo.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Gira o desenho para que a primeira aresta fique deitada, com o primeiro nó à esquerda. Um
número é o ângulo que a aresta recebe em vez disso.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim e dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Quantas dimensões o layout tem. Com `3`, o mecanismo tem mais espaço para desemaranhar o
grafo, e você vê o resultado de cima. `dimen` é quantas delas são mantidas para a saída. Se
você define apenas `dimen`, ele vale para os dois.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

A terceira coordenada, para `dim=3`. Ela é gravada na saída, mas um desenho não a mostra.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/pos/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
