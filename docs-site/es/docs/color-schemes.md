---
description: Usa colores que combinan bien
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Esquemas de colores

Un esquema de colores es un conjunto de colores elegidos para combinar bien. Escoges un
esquema y usas números en lugar de nombres.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Estos son los esquemas de ColorBrewer, creados para mapas. El nombre tiene dos partes: la
de la familia y cuántos colores quieres. El mínimo es 3; el máximo es 8, 9, 11 o 12, según
la familia. Así, `blues3` tiene tres azules y `blues9` tiene nueve. Toma el más pequeño que
tenga suficientes: sus colores son los más fáciles de distinguir.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

El esquema para todos los colores de un nodo, una arista, un clúster o el grafo.
Defínelo donde uses los números: en el grafo, no cuenta para los nodos ni las aristas.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` toma un color de otro esquema. Los nombres como `red` siguen funcionando junto
a los números. Un número que el esquema no tiene da negro y una advertencia.

## Un color, de claro a oscuro {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Para cantidades: cuanto más oscuro, mayor la cantidad.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## Dos o tres colores, de claro a oscuro {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

También para cantidades. Las letras representan los colores: `bugn` va del azul al verde,
`ylorrd` del amarillo al rojo pasando por el naranja.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### Más de estos {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## De un color a otro {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Para valores con un punto medio, como «menos» y «más» de lo habitual: claro en el medio,
oscuro en los dos extremos.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### Más de estos {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## Cosas distintas {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Para grupos que no tienen un orden. En `paired`, los colores van de dos en dos, uno claro
y uno oscuro.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### Más de estos {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

Este producto incluye especificaciones de color y diseños desarrollados por Cynthia
Brewer (<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower y The
Pennsylvania State University.
