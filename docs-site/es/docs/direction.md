---
description: Dibuja de izquierda a derecha
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dirección

dot dibuja de arriba abajo. Para nombres largos, o para pasos en el tiempo, a menudo es
mejor de izquierda a derecha.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

La primera letra es donde empieza el dibujo, y la segunda donde termina: `T` es arriba,
`B` abajo, `L` izquierda y `R` derecha.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Lo que debes saber:

- Es para todo el grafo. En un clúster no hace nada.
- Escribe las letras en mayúsculas. Cualquier otro valor cuenta como `TB`, sin
  advertencia.
- Con `LR` y `RL`, los campos de un [registro](./records) van de arriba abajo en lugar de
  izquierda a derecha.
- La anchura y la altura de un nodo se quedan como están, y también los
  [lados](./ports) `n`, `e`, `s` y `w`.
- [`nodesep`](./spacing#nodesep) es siempre el espacio entre nodos del mismo rango, y
  [`ranksep`](./spacing#ranksep) el que hay entre los rangos.
