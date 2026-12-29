---
description: Cambia la fuente, su tamaño y su color
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fuentes

El texto es negro, de 14 puntos de alto y en Times, salvo que digas otra cosa.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

El grafo, los nodos y las aristas se configuran por separado. Para usar una fuente en
todas partes, defínela tres veces:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Para cambiar solo una parte de una etiqueta, consulta
[texto de tipo HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

El nombre de una fuente. La fuente no forma parte del dibujo: quien lo mire tiene que
tenerla, o verá otra. Para una lista, pon comas entre los nombres, como en CSS. Se usa la
primera que esté.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` y `Oblique` después de un guion funcionan con las fuentes que tiene toda
impresora PostScript: Times, Helvetica y Courier entre ellas. Para otras fuentes, usa una
[etiqueta de tipo HTML](./html-text) con `<B>` o `<I>`.

El tamaño de los nodos se calcula según la anchura del texto en esa fuente. Cómo la mide
dot-engine se explica en [Medición de texto](/es/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

El tamaño en puntos. Los nodos crecen con él. Usa 1 o más: Graphviz toma un número menor
como 1, y dot-engine todavía no.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

El color del texto solamente. Usa un nombre, como `blue`, o un código, como `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Dos valores funcionan de otra manera aquí. `none` da texto negro, donde Graphviz no
dibuja ningún texto. Una lista de colores también da texto negro, con una advertencia.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Cómo se escriben en el SVG los nombres de tres fuentes antiguas: Times, Helvetica y
Courier. Con `svg`, Helvetica pasa a ser `sans-Serif` y Courier `monospace`. Sin él, o
con `ps` o `gd`, el nombre se conserva y se añade uno genérico: `Helvetica,sans-Serif`.
Las demás fuentes no cambian.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Rara vez lo necesitas.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/fontname/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
