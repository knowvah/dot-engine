---
description: Muestra partes de un dibujo, o dibuja nodos sobre las aristas
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Capas y orden de dibujo

Con las capas, un solo grafo da varios dibujos que encajan uno encima de otro. Cada uno
muestra solo una parte, y todo conserva su sitio.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Cambia `layerselect` a `machines` en este ejemplo para ver la otra capa.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Los nombres de las capas, de abajo arriba. Sin esta lista en el grafo, `layer` no hace
nada.

El SVG tiene un grupo por cada capa, con la clase `layer`, de modo que un script puede
mostrarlas y ocultarlas. Un navegador las muestra todas, una encima de otra. Cada una
tiene su propio fondo, así que define `bgcolor=transparent` para ver algo más que la
última.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

La capa en la que está un nodo, una arista o un clúster. El valor puede ser:

- un nombre, o su número en la lista, empezando por 1
- un intervalo, como en `one:three`
- una lista, como en `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Defínelo en cada nodo: un valor predeterminado, como en `node [layer=one]`, todavía no
funciona en dot-engine. En Graphviz sí.

Lo que no tiene `layer` está en todas. Hay una excepción: un nodo se omite si todas sus
aristas están en otras capas. Los nodos de un clúster no heredan su capa.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Qué capas dibujar, escritas de la misma manera que `layer`. Las demás ni siquiera están
en el SVG.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep y layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Otros signos entre los nombres, por si los propios nombres contienen un espacio, dos
puntos o una coma. `layersep` es para `layers` y los intervalos, y `layerlistsep` para
las listas.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Qué se dibuja primero. Lo que viene después lo tapa.

- **`breadthfirst`** dibuja un nodo y luego sus aristas, a medida que recorre el grafo.
- **`nodesfirst`** dibuja las aristas encima de todos los nodos.
- **`edgesfirst`** dibuja los nodos encima de todas las aristas. Es bueno para nodos con
  relleno en un dibujo abarrotado.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attr-types/layerRange/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
