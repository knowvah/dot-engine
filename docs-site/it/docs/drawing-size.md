---
description: Adatta il disegno a uno spazio
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dimensioni del disegno

Il disegno è grande quanto serve al layout. In una pagina web, spesso la cosa più semplice è
lasciarlo così e impostare le dimensioni dell'SVG in CSS: un SVG si può scalare.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

La larghezza e l'altezza massime, in pollici. Un disegno più grande viene rimpicciolito nel suo
insieme, con il suo testo. Un solo numero vale per entrambe.

Un disegno più piccolo resta com'è, a meno che alla fine non ci sia un `!`. In quel caso cresce
finché una delle due viene raggiunta:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

L'altezza divisa per la larghezza. Un numero allontana i nodi finché il disegno ha quella
forma. I nodi stessi non crescono.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Ci sono anche alcune parole, che richiedono un [`size`](#size):

- **`fill`** allontana i nodi finché il disegno ha la forma di `size`.
- **`expand`** lo fa solo se il disegno è più piccolo di `size`, e lo riempie. In dot,
  dot-engine non lo fa ancora; Graphviz sì.
- **`compress`** e **`auto`** servono per disegni più grandi di `size`, e di rado cambiano
  qualcosa.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Mostra solo una parte del disegno. Il valore è `"width,height,zoom,centre"`. Larghezza e
altezza sono quelle del risultato, in punti. Il centro è il nome di un nodo tra apici singoli,
oppure due numeri. Senza gli ultimi due, non c'è zoom, e il centro è quello del disegno.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi e resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Due nomi per la stessa cosa: quanti pixel ha un pollice. Con `144`, l'SVG è grande il doppio.
Se li imposti entrambi, conta `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Arrotonda per eccesso la larghezza e l'altezza di ogni nodo a un multiplo di questo numero, in
pollici. I nodi con etichette di lunghezza simile hanno allora le stesse dimensioni.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/ratio/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
