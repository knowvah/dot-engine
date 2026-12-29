---
description: Scrivi un grafo e scopri che cosa c'è in un file DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafi, nodi e archi

Un file DOT descrive un grafo. Tu nomini i nodi e dici quali sono uniti. Il motore di layout
decide dove va ogni cosa.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Non devi annunciare un nodo prima di usarlo: esiste appena lo nomini. Le interruzioni di riga
e gli spazi non significano nulla, e nemmeno un punto e virgola alla fine di un'istruzione.

## Orientato o non orientato {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Ogni file inizia con una di due parole. In un `digraph` gli archi hanno una direzione, si
scrivono `->` e ricevono una punta di freccia. In un `graph` non ne hanno, e si scrivono
`--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Le due forme non si mescolano: `->` in un `graph` è un errore, e lo è anche `--` in un
`digraph`.

Puoi dare un nome al grafo, come in `digraph family { … }`. Il nome non compare nel disegno.
Queste parole possono essere scritte in maiuscolo oppure no. I nomi dei nodi invece no: `a` e
`A` sono due nodi.

## Nodi {#syntax-node}

<KeywordFacts ids="syntax:node" />

Un nome da solo è un nodo. Il nome è anche il suo testo, a meno che tu non gli dia
un'[etichetta](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Nominare di nuovo un nodo non ne crea un altro. È lo stesso nodo, e puoi aggiungergli
qualcosa.

`node`, `edge`, `graph`, `digraph`, `subgraph` e `strict` hanno un significato proprio. Per
usarne uno come nome, [mettilo tra virgolette](./names#syntax-quoted-string).

## Più nodi insieme {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Se li separi con virgole, gli attributi che seguono vanno a tutti i nodi. La documentazione
di Graphviz non ne parla.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Archi {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Un arco unisce due nodi. Scriverlo due volte lo disegna due volte; `strict` lo impedisce. Un
arco può anche iniziare e terminare sullo stesso nodo.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Catene di archi {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Una fila di nodi con un operatore tra ogni coppia crea tutti gli archi in una sola
istruzione. Gli attributi in fondo vanno a ogni arco della catena.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Gruppi {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Le parentesi graffe valgono per tutti i nodi che contengono. Un arco da un gruppo a un gruppo
unisce ogni nodo dell'uno a ogni nodo dell'altro.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Consente un solo arco tra due nodi, in ciascuna direzione. Quando scrivi di nuovo l'arco, i
suoi attributi vanno all'arco che c'è già. Questo aiuta quando è un programma a scrivere il
file e può ripetersi.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Un grafo vuoto {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Un grafo senza nulla al suo interno è consentito. Anche il disegno è vuoto. Scrivi un nome
tra le parentesi graffe per cominciare.

```dot sample
graph {
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/lang.html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
