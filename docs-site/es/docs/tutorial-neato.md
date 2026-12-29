---
description: Dibuja redes, y ajusta longitudes y solapamientos, paso a paso
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: dibujar redes

Los ordenadores de una red, o las personas que se conocen entre sí, no tienen arriba ni
abajo. Para esos grafos existe neato. Este tutorial muestra cómo usarlo, y cómo ayudarlo
cuando un dibujo todavía no está bien. Si DOT es nuevo para ti, empieza por
[tus primeros dibujos](./tutorial-dot).

## Un grafo sin flechas

Escribe `graph` en lugar de `digraph`, y `--` en lugar de `->`. `layout=neato` elige el
motor.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Las etiquetas, las formas, los colores y las fuentes funcionan como en dot. No hay
niveles, así que `rankdir` y `rank` no hacen nada.

También puedes omitir `layout` y elegir el motor donde dibujas el grafo, como hacen los
ejemplos de más abajo. [Elegir un motor de diseño](./engines) explica cómo.

## Muelles

neato imagina un muelle entre cada dos nodos. Cuantas más aristas haya que recorrer para
ir de uno a otro, más largo es el muelle. Después mueve los nodos hasta que los muelles
estén lo más relajados posible. Así, los nodos que están cerca en el grafo quedan cerca en
el dibujo, y las aristas tienen más o menos la misma longitud.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Aristas más largas y más cortas

`len` es la longitud que debe tener una arista, en pulgadas. Sin él, es `1`. Aquí, una
arista es el doble de larga que las demás:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato se acerca todo lo que puede, pero los demás muelles también tiran.

Una arista con `style=invis` no se dibuja, pero su muelle está ahí. Usa una para mantener
dos nodos juntos, o separados. El `weight` de una arista no hace nada aquí, a menos que
además definas `mode=KK`. Consulta [Longitud y peso de las aristas](./edge-length).

## Otro inicio

neato parte de lugares que parecen aleatorios, pero que son los mismos cada vez. Por eso el
mismo texto da el mismo dibujo. Si se cruzan aristas que no tienen por qué, prueba otro
inicio: un número, o `self`, que primero calcula un diseño rápido. Quita aquí
`start=self`, y dos aristas se cruzan:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Es normal probar unos cuantos números y quedarse con el mejor dibujo.
[Más sobre `start`](./positions#start).

## Lugares fijos

`pos` indica dónde está un nodo, en pulgadas, primero hacia la derecha y luego hacia
arriba. Con un `!` al final, el nodo se queda ahí. neato busca lugares para los demás.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Úsalo para un mapa, o para mantener los nodos importantes donde los lectores los esperan.
[Tus propias posiciones](./positions) tiene más información.

## Nodos unos encima de otros

neato se fija en el centro de cada nodo, no en su tamaño. Por eso las etiquetas grandes
pueden taparse unas a otras. `overlap=false` separa los nodos después, y `sep` indica
cuánto espacio dejar a su alrededor.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Eliminar solapamientos](./overlap) enumera las demás maneras.

## Aristas que rodean los nodos

Las aristas son líneas rectas, también donde hay un nodo en medio. Con `splines=true` lo
rodean. Para eso los nodos no deben solaparse: si se solapan, define además
`overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Enrutamiento de aristas](./routing) muestra las demás clases de líneas.

## Todo junto

Este dibujo muestra lo que una escuela guarda en su base de datos: los rectángulos son
cosas, las elipses son lo que se sabe de ellas, y los rombos indican cómo se relacionan.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Siguientes pasos

- **¿Más de unos cientos de nodos?** [sfdp](./sfdp) está hecho para grafos grandes.
- **¿Un anillo, o anillos alrededor de un centro?** Consulta
  [circo y twopi](./circo-twopi).
- **Control más fino:** [neato](./neato) tiene los ajustes de cómo busca, y de cuándo se
  detiene.
- **En tu propio sitio:** [Elegir un plugin](./plugins).

El método se describe en
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Este tutorial está adaptado de
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf), de Stephen C. North,
parte de la documentación de Graphviz, publicado bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
