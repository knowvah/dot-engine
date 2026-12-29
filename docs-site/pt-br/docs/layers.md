---
description: Mostre partes de um desenho, ou desenhe os nós por cima das arestas
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Camadas e ordem de desenho

Com camadas, um mesmo grafo produz vários desenhos que se encaixam uns sobre os outros. Cada
um mostra apenas uma parte, e tudo mantém o seu lugar.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Mude `layerselect` para `machines` neste exemplo para ver a outra camada.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Os nomes das camadas, de baixo para cima. Sem esta lista no grafo, `layer` não faz nada.

O SVG tem um grupo para cada camada, com a classe `layer`, de modo que um script pode
mostrá-las e ocultá-las. Um navegador mostra todas, uma sobre a outra. Cada uma tem o próprio
fundo, portanto defina `bgcolor=transparent` para ver mais do que a última.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

A camada em que um nó, uma aresta ou um cluster está. O valor pode ser:

- um nome, ou o número dele na lista, começando em 1
- um intervalo, como em `one:three`
- uma lista, como em `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Defina-o em cada nó: um valor padrão, como em `node [layer=one]`, ainda não funciona no
dot-engine. No Graphviz, funciona.

O que não tem `layer` está em todas elas. Há uma exceção: um nó é omitido se todas as arestas
dele estão em outras camadas. Os nós de um cluster não assumem a camada dele.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Quais camadas desenhar, escritas da mesma maneira que `layer`. As outras não estão no SVG de
forma alguma.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep e layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Outros sinais entre os nomes, caso os próprios nomes contenham um espaço, dois-pontos ou uma
vírgula. `layersep` é para `layers` e intervalos, `layerlistsep` para listas.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

O que é desenhado primeiro. O que vem depois o cobre.

- **`breadthfirst`** desenha um nó, depois as arestas dele, à medida que percorre o grafo.
- **`nodesfirst`** desenha as arestas por cima de todos os nós.
- **`edgesfirst`** desenha os nós por cima de todas as arestas. Bom para nós preenchidos em um
  desenho congestionado.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attr-types/layerRange/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
