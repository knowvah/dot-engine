---
description: Regola un disegno a livelli
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: livelli

dot mette i nodi su livelli, in modo che gli archi puntino nella stessa direzione. Lavora in
quattro passi: trova il [rango](./ranks) di ogni nodo, trova
l'[ordine](./node-order) all'interno di ogni rango, stabilisce le posizioni e disegna gli
archi.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Ciò che vorrai cambiare per primo si trova in queste pagine: [Direzione](./direction),
[Ranghi](./ranks), [Spaziatura](./spacing) e
[Instradamento degli archi](./routing). Le impostazioni qui sotto dicono quanto impegno ci
mette dot. Ti servono di rado.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Per quanto tempo dot cerca un ordine con pochi incroci. Con `2` ci prova per il doppio del
tempo, e con un numero piccolo si ferma presto:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot prima ordina i nodi di ogni cluster, e poi ripassa ancora una volta sull'intero grafo.
Con `false`, salta la seconda parte.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot migliora i ranghi e le posizioni a piccoli passi. Questo è il numero di possibilità che
confronta prima di ogni passo. Un numero più grande può dare archi più corti, e richiede più
tempo.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit e nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Il numero massimo di passi, per ogni nodo del grafo: `nslimit` per le posizioni, `nslimit1`
per i ranghi. Per impostazione predefinita non c'è limite. Impostane uno se un grafo molto
grande richiede troppo tempo.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Si ferma dopo un passo: `1` dopo i ranghi, `2` dopo l'ordine, `3` dopo le posizioni. Serve a
chi vuole vedere come funziona dot. Con `1` e `2`, tutti i nodi stanno in un solo punto; con
`3`, mancano solo gli archi.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Per saperne di più

Il metodo è descritto in
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
