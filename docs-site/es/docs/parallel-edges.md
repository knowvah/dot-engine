---
description: Dibuja varias aristas entre dos nodos, o fusiónalas
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Aristas paralelas y compartidas

Escribe una arista dos veces y habrá dos aristas. Para tener solo una, usa
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

El nombre de una arista. Si vuelves a escribir una arista con la misma `key`, es la misma
arista y la estás cambiando. Sin `key` sería una segunda.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Tiene que estar en la propia arista; en `edge [key=x]` no hace nada. En un grafo `strict`
no puede crear una segunda arista.

## Varias líneas para una arista {#parallel}

<KeywordFacts ids="color:parallel" />

Una lista de colores, separados por `:`, dibuja una línea por cada uno, una al lado de
otra. La flecha tiene el primer color.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` deja un hueco, lo que da una línea doble.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Fusiona las aristas que van por el mismo camino durante un tramo. En dot, comparten esa
parte.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

En todos los motores, dos aristas entre los mismos nodos pasan a ser una, y esta conserva
el color de la primera. En dot, `a -> b` y `b -> a` se convierten en una sola línea con
dos flechas. Allí, las aristas con etiquetas distintas se mantienen separadas.

## samehead y sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Las aristas con el mismo `samehead` se juntan en un punto donde terminan, y las que
tienen el mismo `sametail` empiezan en un punto. El valor es cualquier palabra que
quieras.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Ocupa el lugar de un [puerto](./ports) en ese extremo.
