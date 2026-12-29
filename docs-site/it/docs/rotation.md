---
description: Ruota l'intero disegno
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotazione

Ruota il disegno finito, con il suo testo, di 90 gradi in senso antiorario. Serve per la carta:
un disegno largo allora sta in una pagina.

Per avere un grafo che va da sinistra a destra, con un testo che si possa leggere, usa invece
[`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Solo `90` fa qualcosa. Qualsiasi altro numero viene ignorato.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Lo stesso di `rotate=90`. E anche `orientation=landscape` sul grafo. Ne basta uno.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
