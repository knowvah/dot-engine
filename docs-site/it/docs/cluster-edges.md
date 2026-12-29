---
description: Fai terminare un arco al bordo di un cluster
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Archi verso i cluster

Un arco unisce sempre due nodi. Per farlo sembrare un arco che unisce due cluster, disegnalo
tra un nodo di ciascuno, e lascia che dot lo tagli ai bordi.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Servono tre cose:

1. `compound=true` sul grafo.
2. Un arco tra due nodi veri, uno in ogni cluster.
3. `lhead`, `ltail` o entrambi su quell'arco, con il **nome** del cluster. Qui il nome è
   `cluster_bank`; `Banca` è solo la sua etichetta.

Lo fa solo il motore dot. Gli altri disegnano l'arco fino al nodo.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Attiva il taglio per l'intero grafo. Senza, `lhead` e `ltail` non fanno nulla, e non c'è
nessun avviso. Togli la prima riga da questo esempio per vedere l'arco proseguire fino a `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Il cluster in cui l'arco termina. La punta di freccia si sposta al suo bordo. Il nodo alla
testa dell'arco deve essere in quel cluster, e il nodo alla coda non deve esserci.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Se il nome è sbagliato, o il nodo non è nel cluster, dot disegna l'arco fino al nodo e scrive
un avviso.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Il cluster in cui l'arco comincia. Il nodo alla coda dell'arco deve essere in quel cluster, e
il nodo alla testa non deve esserci.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

In un grafo non orientato, la coda è il nodo che scrivi per primo: in `a -- b` è `a`.

## Scegli il nodo con cura

L'arco viene prima disposto tra i due nodi, e tagliato dopo. Quindi il nodo che scegli decide
dove l'arco incontra il bordo. In un cluster largo, prendine uno nel mezzo. Qui entrambi gli
archi terminano sullo stesso cluster, ma in punti diversi.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/compound/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
