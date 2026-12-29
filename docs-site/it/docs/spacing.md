---
description: Distanzia i nodi, o lascia un margine intorno al disegno
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Spaziatura

Tutti questi valori sono in pollici. Un pollice è 72 punti, o 96 pixel in un browser.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp e sfdp non hanno spazi da impostare. Lì decide la lunghezza degli archi: vedi
[Lunghezza e peso degli archi](./edge-length) e [Eliminare le sovrapposizioni](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Lo spazio minimo tra due nodi dello stesso rango.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

In **dot**, lo spazio minimo tra due ranghi, dal fondo dell'uno alla cima dell'altro.
Aggiungi la parola `equally` per avere la stessa distanza tra i centri di tutti i ranghi,
qualunque sia l'altezza dei nodi:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

In **twopi**, è la distanza da un cerchio al successivo. Qui puoi scrivere un elenco, con `:`
tra i numeri. Il primo è per il cerchio più interno, e l'ultimo vale per tutti quelli che
seguono:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot prende solo il primo numero di un elenco.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Lo spazio vuoto intorno al disegno. Con due numeri, come in `"1,0.2"`, il primo è per sinistra
e destra, il secondo per alto e basso.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

Anche `margin` sul grafo aggiunge spazio, ma questo resta fuori dallo sfondo.
