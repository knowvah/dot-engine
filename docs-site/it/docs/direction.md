---
description: Disegna da sinistra a destra
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Direzione

dot disegna dall'alto verso il basso. Per i nomi lunghi, o per i passi nel tempo, da sinistra
a destra è spesso meglio.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

La prima lettera è dove il disegno comincia, e la seconda dove finisce: `T` è in alto, `B` in
basso, `L` a sinistra e `R` a destra.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Che cosa sapere:

- Vale per l'intero grafo. In un cluster non fa nulla.
- Scrivi le lettere maiuscole. Qualsiasi altro valore conta come `TB`, senza un avviso.
- Con `LR` e `RL`, i campi di un [record](./records) vanno dall'alto verso il basso invece che
  da sinistra a destra.
- La larghezza e l'altezza di un nodo restano come sono, e così pure i
  [lati](./ports) `n`, `e`, `s` e `w`.
- [`nodesep`](./spacing#nodesep) è sempre lo spazio tra nodi dello stesso rango, e
  [`ranksep`](./spacing#ranksep) quello tra i ranghi.
