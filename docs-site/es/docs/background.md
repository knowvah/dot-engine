---
description: Dibuja tus propias formas detrás del grafo
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dibujar en el fondo

Puedes dibujar líneas y formas detrás del grafo, con comandos en el lenguaje que usa el
formato de salida `xdot`.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Solo va en el grafo. Las posiciones son las del diseño terminado, en puntos, con `0 0`
abajo a la izquierda. Así que tienes que saber dónde están los nodos: calcula primero el
diseño y [léelos de la salida](./results).

El dibujo no crece para dar cabida a las formas. Lo que sobresale se corta.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Si hay un fallo en los comandos, no se dibuja nada, y hay una advertencia.

## Los comandos {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Comando | Dibuja |
|---|---|
| `E x y w h`, `e x y w h` | Una elipse en torno a `x y`; `w` es la mitad de su anchura y `h` la mitad de su altura; `E` tiene relleno |
| `P n …`, `p n …` | Un polígono con `n` esquinas, cada una con una `x` y una `y`; `P` tiene relleno |
| `L n …` | Una línea que pasa por `n` puntos |
| `b n …`, `B n …` | Una curva con `n` puntos de control; `b` tiene relleno |
| `C n -…` | Define el color de relleno |
| `c n -…` | Define el color de las líneas |
| `S n -…` | Define el [estilo](./line-styles#style) de las líneas |

En los tres últimos, `n` es el número de letras que hay detrás del `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

El texto, el comando `T`, no se dibuja. También en Graphviz es así.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/outputs/canon/#xdot), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
