---
description: Dibuja aristas curvas, rectas o en ángulo recto
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Enrutamiento de aristas

Un atributo del grafo decide por dónde van todas las aristas.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Valor | Aristas |
|---|---|
| `true`, `spline` | Curvas que rodean los nodos |
| `polyline` | Tramos rectos que rodean los nodos |
| `ortho` | Tramos que van solo hacia arriba, abajo, izquierda y derecha |
| `line`, `false` | Una sola línea recta, también atravesando nodos |
| `curved` | Una sola curva, también atravesando nodos |
| `none`, `""` | No se dibujan las aristas |

dot empieza con `true` y los demás motores con `line`. Esto es lo que gana un dibujo de
neato con `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Conviene saber:

- **`ortho`** ignora los [puertos](./ports) y no deja espacio para las etiquetas: usa
  [`xlabel`](./label-position#xlabel) en lugar de `label`.
- Excepto en dot, las curvas que rodean los nodos necesitan nodos que no se solapen.
- **`compound`** es para fdp: aristas que además rodean los clústeres.
- En twopi, las aristas de un ciclo pueden ser curvas donde Graphviz dibuja líneas rectas.
- Para un valor que no conoce, hay una advertencia y no cambia nada.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Redondea las esquinas de una arista, en puntos. Solo funciona con `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) en una arista hace lo mismo, con un radio de 12,
pero además escribe una advertencia.
