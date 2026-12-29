---
description: Metti dei nodi sullo stesso livello
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranghi

dot mette ogni nodo su un livello, chiamato rango. Un arco va dal suo rango a uno più in
basso. Con questi attributi puoi cambiare dove va un nodo.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Scrivilo in un [sottografo](./attributes#syntax-subgraph) con i nodi per cui vale; basta
`{ … }`. Su un nodo non fa nulla.

- **`same`**: questi nodi stanno su un solo rango.
- **`min`**, **`max`**: sul primo rango, o sull'ultimo.
- **`source`**, **`sink`**: lo stesso, ma su un rango su cui non c'è nessun altro nodo.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Se due dei nodi sono in cluster diversi, imposta anche [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Con `false`, l'arco viene disegnato ma non decide i ranghi. Senza, qui `c` starebbe sotto
`b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Per impostazione predefinita, dot trova i ranghi di ogni cluster separatamente. Un
`rank=same` con nodi di due cluster tira allora un nodo fuori dal suo cluster. Con
`newrank=true`, trova i ranghi per l'intero grafo in una volta sola, e i nodi restano dentro.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Dove mettere un nodo che ha una scelta. Con `min`, un nodo a cui non arriva nessun arco va al
primo rango. Con `max`, un nodo da cui non parte nessun arco va all'ultimo.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attr-types/rankType/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
