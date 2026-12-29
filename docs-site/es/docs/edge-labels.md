---
description: Etiqueta una arista, o solo sus extremos
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiquetas de aristas

La [`label`](./labels#label) de una arista va junto a la mitad de ella. También puede
haber una en cada extremo.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot deja espacio para `label`. No deja ninguno para las etiquetas de los extremos, ni
para una [`xlabel`](./label-position#xlabel), así que estas pueden tapar otras cosas.

## headlabel y taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

El texto donde la arista termina y donde empieza. Que sea corto.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance y labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Mueven las etiquetas de los extremos. `labeldistance` es lo lejos que están del nodo:
`2` es el doble de lo habitual. `labelangle` las gira alrededor del extremo de la arista,
en grados en sentido contrario a las agujas del reloj; `0` está sobre la línea.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Si solo algunas aristas de un dibujo de dot definen estos atributos, una etiqueta de otra
arista puede quedar cortada en el borde del dibujo. Defínelos para todas las aristas para
evitarlo. En Graphviz esto no ocurre.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

La fuente de las etiquetas de los extremos. La `label` del medio conserva la de
[`fontname`](./fonts#fontname), `fontsize` y `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Permite que la etiqueta quede encima de otras aristas y nodos. Así el dibujo puede ser
más estrecho.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Subraya la etiqueta y la une a su arista con una línea, para que quede claro a qué arista
pertenece.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Escribe la etiqueta a lo largo de la arista. Funciona solo con `label`, y no con las
etiquetas de tipo HTML. La documentación de Graphviz no lo menciona.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
