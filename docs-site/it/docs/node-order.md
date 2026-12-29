---
description: Mantieni i nodi nell'ordine in cui li hai scritti
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ordine all’interno di un rango

dot cerca l'ordine in cui si incrocia il minor numero di archi. Se ce n'è più di uno, conta
l'ordine in cui hai scritto i nodi. Quindi nominali prima, nell'ordine che vuoi:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Forse hai letto che archi invisibili tra nodi di uno stesso rango li mettono in ordine. Non
invertono un ordine che dot ha già trovato. È così anche in Graphviz a partire dalla versione
16.1.1; prima funzionava.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Con `out`, gli archi che escono da un nodo dovrebbero andare da sinistra a destra nell'ordine
in cui li hai scritti. Con `in`, questo vale per gli archi che entrano.

Spesso non funziona: non può invertire un ordine che dot ha già trovato, anche in Graphviz a
partire dalla versione 16.1.1. Nomina invece i nodi nell'ordine che vuoi, come sopra.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Sul grafo, vale per tutti i nodi. Su un nodo, vale per quello. Può far incrociare più archi.

## group {#group}

<KeywordFacts ids="attribute:group" />

Gli archi tra nodi dello stesso gruppo vengono tenuti diritti, e le altre cose fuori dal loro
percorso. Il valore è una parola a tua scelta.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Per rendere un arco più diritto senza un gruppo, usa [`weight`](./edge-length#weight).

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/ordering/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
