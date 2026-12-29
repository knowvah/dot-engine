---
description: Dibuja un polígono que no tiene nombre
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tus propios polígonos

Si ninguna de las [formas con nombre](./shapes) te sirve, define `shape=polygon` e indica
cuántos lados quieres. También puedes inclinarlo, estrechar un extremo o girarlo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Tres de estos ajustes, `sides`, `skew` y `distortion`, funcionan **solo** con
`shape=polygon`. Los demás funcionan con la mayoría de las formas.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

El número de lados. Con `0`, `1` o `2` obtienes una elipse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Inclina el polígono: hacia la derecha con un número positivo, hacia la izquierda con uno
negativo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Hace un extremo más ancho que el otro: el de arriba con un número positivo, el de abajo
con uno negativo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Gira un nodo, en grados, en sentido contrario a las agujas del reloj. El texto se queda
horizontal. No hace nada con `star`, `cylinder`, `plaintext` y los registros, ni tampoco
con un círculo o una elipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

En el **grafo**, el mismo nombre hace otra cosa: `orientation=landscape` gira todo el
dibujo 90 grados. Lo hace cualquier valor que empiece por una `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Hace que todos los lados tengan la misma longitud. El nodo queda tan alto como ancho.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Con `regular=true`, un rectángulo es un cuadrado y una elipse es un círculo.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

El número de contornos. `0` quita el contorno.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Un clúster puede tener un contorno o ninguno; con un número mayor se sigue dibujando uno.
Los registros siempre tienen uno.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/shapes.html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
