---
description: Disegna migliaia di nodi
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: grafi grandi

sfdp funziona come fdp, ma prima disegna un grafo più semplice e poi completa il resto. Questo
lo rende veloce. Omette i riquadri dei cluster.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Per i grafi grandi, usa nodi piccoli come [`point`](./shapes#point), e nessuna etichetta.
Piccole differenze nei numeri possono ruotare o specchiare il disegno, che può quindi apparire
diverso da quello di Graphviz.

[`K`](./fdp#k), la lunghezza degli archi, funziona anche qui.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Con quanta forza si respingono i nodi lontani tra loro. Un numero più grande rende il disegno
meno largo.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Alla fine sposta i nodi ancora una volta, in modo che siano distribuiti più uniformemente. I
valori sono modi diversi di farlo; prova quale ha l'aspetto migliore.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Dispone i nodi appesi a uno stesso centro in un cerchio regolare intorno a esso.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Ruota il disegno finito, in gradi in senso antiorario. Il testo resta diritto.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Con quanta precisione somma le forze tra nodi lontani tra loro. `fast` è più rapido e meno
preciso, `none` conta ogni coppia ed è lento.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Quanti grafi più semplici disegna prima, al massimo. Con pochi, è più lento.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Per le etichette degli archi che disegni come nodi. Un nodo conta come etichetta se il suo
nome comincia con `|edgelabel|`. Con `3` o `4`, va a metà tra i due nodi tra cui si trova. `1`
e `2` lo tirano soltanto lì, e spesso non fanno nulla.

Non usare `1` o `3` insieme a `overlap=prism`: dot-engine allora si ferma con un errore, e
Graphviz va in crash.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Per saperne di più

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
