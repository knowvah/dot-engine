---
description: Dibuja miles de nodos
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: grafos grandes

sfdp funciona como fdp, pero primero dibuja un grafo más sencillo y después completa el
resto. Eso lo hace rápido. Omite las cajas de los clústeres.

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

Para grafos grandes, usa nodos pequeños como [`point`](./shapes#point), y ninguna
etiqueta. Pequeñas diferencias en los números pueden girar o reflejar el dibujo, así que
puede verse distinto del de Graphviz.

[`K`](./fdp#k), la longitud de las aristas, funciona también aquí.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Con cuánta fuerza se repelen los nodos que están muy separados. Un número mayor hace el
dibujo menos ancho.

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

Mueve los nodos una vez más al final, para que queden repartidos de forma más uniforme.
Los valores son distintas maneras de hacerlo; prueba cuál se ve mejor.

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

Coloca los nodos que cuelgan de un mismo centro en un círculo uniforme a su alrededor.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Gira el dibujo terminado, en grados en sentido contrario a las agujas del reloj. El texto
sigue derecho.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Con cuánta exactitud suma las fuerzas entre nodos que están muy separados. `fast` es más
rápido y menos exacto, `none` cuenta todos los pares y es lento.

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

Cuántos grafos más sencillos dibuja primero, como máximo. Con pocos, es más lento.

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

Para etiquetas de aristas que dibujas como nodos. Un nodo cuenta como etiqueta si su
nombre empieza por `|edgelabel|`. Con `3` o `4`, va al punto medio entre los dos nodos
entre los que está. `1` y `2` solo tiran de él hacia allí, y a menudo no hacen nada.

No uses `1` ni `3` junto con `overlap=prism`: entonces dot-engine se detiene con un error,
y Graphviz se cierra de forma inesperada.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Más información

[Efficient and High Quality Force-Directed Graph
Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf) (2005)
