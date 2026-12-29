---
description: Imposta un attributo su una sola cosa, o su tutto ciò che segue
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Impostare gli attributi

Tutto ciò che riguarda l'aspetto di un grafo è un attributo: un nome e un valore. Puoi
impostarne uno su un singolo nodo o arco, su tutti quelli che seguono o sull'intero grafo.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Un attributo che Graphviz non conosce viene ignorato, senza avviso. Se non succede nulla,
controlla come l'hai scritto. Nei nomi degli attributi le maiuscole contano: `color`
funziona, `Color` no.

## Su un nodo o un arco {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Metti gli attributi tra parentesi quadre dopo il nodo o l'arco. Tra l'uno e l'altro va una
virgola, un punto e virgola o soltanto uno spazio.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Quando imposti due volte lo stesso attributo, conta l'ultimo.

## Più elenchi {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Un elenco dopo l'altro fa la stessa cosa di un unico elenco lungo. I programmi che scrivono
DOT lo trovano più comodo.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Su tutto ciò che segue {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` imposta attributi per tutti i nodi, `edge [ … ]` per tutti gli archi e
`graph [ … ]` per il grafo e i suoi cluster.

Contano **da quella riga in poi**. I nodi e gli archi che ci sono già non cambiano. Qui `a`
è creato prima della riga, e resta com'era.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Ciò che imposti su un nodo o un arco prevale su ciò che imposti per tutti.

## Sul grafo stesso {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Senza parentesi, un attributo appartiene al grafo, o al cluster in cui lo scrivi.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Un cluster eredita gli attributi che il grafo ha quando il cluster inizia. Perciò `color=red`
in cima colora anche i bordi dei cluster sottostanti.

## Solo in una parte {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Ciò che imposti per tutti all'interno di un `subgraph` si ferma alla sua parentesi graffa di
chiusura. Usane uno per dare uno stile ad alcuni nodi. Di per sé non disegna nulla, a meno
che non sia un [cluster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

La parola `subgraph` e un nome sono facoltativi: `{ node [shape=box]; a; b }` fa la stessa
cosa. Un nodo che c'è già mantiene il suo aspetto quando lo nomini di nuovo in un
sottografo.

## Sì o no {#type-bool}

<KeywordFacts ids="type:bool" />

Gli attributi che si attivano o disattivano accettano `true` e `false`. Funzionano anche
`yes`, `no` e i numeri interi, dove `0` significa disattivato. Qualsiasi altra cosa, per
esempio `on`, conta come `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/lang.html), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
