---
description: Gira todo el dibujo
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotación

Gira el dibujo terminado, con su texto, 90 grados en sentido contrario a las agujas del
reloj. Sirve para el papel: así un dibujo ancho cabe en una página.

Para que un grafo vaya de izquierda a derecha, con un texto que puedas leer, usa
[`rankdir`](./direction) en su lugar.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Solo `90` hace algo. Cualquier otro número se ignora.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Lo mismo que `rotate=90`. También lo es `orientation=landscape` en el grafo. Basta con
uno de ellos.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
