---
description: Obtenha posições e passos de desenho como texto
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formatos de dados

Além de SVG, o dot-engine escreve formatos para outros programas. Como escolher um no código
está na página [Renderizar para outros formatos](/pt-br/guide/render-formats). Em JavaScript,
você raramente precisa deles: [`getLayout`](/pt-br/guide/geometry) entrega as posições como um
objeto.

Os exemplos desta página são a saída para este grafo:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

O próprio grafo, com as posições e os tamanhos acrescentados. Você pode desenhá-lo de novo com
o mecanismo [`nop`](./positions#nop). O que os atributos acrescentados significam está na
página [O que o layout grava](./results).

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

O mesmo que `dot`, com os passos para desenhar cada elemento, para programas que desenham por
conta própria. [Renderização própria](/pt-br/guide/xdot-drawops) mostra como lê-los, e
[Desenhar no fundo](./background#type-xdot) o que as letras significam.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Para um programa mais antigo que lê `xdot`. Com `1.2`, por exemplo, os gradientes são escritos
como cores simples.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json e json0 {#json}

<KeywordFacts ids="format:json format:json0" />

O mesmo conteúdo como JSON. `json` tem os passos de desenho do `xdot`, `json0` os deixa de
fora. Os nomes nele podem estar em uma ordem diferente da do Graphviz.

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain e plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Uma linha para cada elemento, fácil de ler com um pequeno script. Os números são em polegadas.
`plain-ext` também informa as [portas](./ports) das arestas.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

As linhas são:

- `graph` scale width height
- `node` name x y width height label style shape color fillcolor
- `edge` tail head n x₁ y₁ … xₙ yₙ [label x y] style color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Onde a saída `dot` e `xdot` quebra textos longos, em caracteres. `0` significa que ela nunca
quebra. Outros números abaixo de 60 são ignorados.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/outputs/plain/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
