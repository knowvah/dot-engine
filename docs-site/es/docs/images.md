---
description: Pon una imagen en un nodo
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Imágenes en nodos

Un nodo puede mostrar una imagen, con o sin un texto encima.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

El valor es la dirección de la imagen, que se escribe en el SVG tal cual. Dos cosas que
debes saber cuando usas dot-engine en tu propia página:

- dot-engine no abre la imagen, así que tu programa tiene que indicar qué tamaño tiene.
  Si no, hay una advertencia y ninguna imagen.
- Quien abra el SVG tiene que poder llegar a esa dirección.

La guía muestra cómo hacer las dos cosas: [Imágenes](/es/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

El nodo crece para que quepa la imagen y conserva su forma. La etiqueta se dibuja sobre
la imagen; `label=""` la quita. En un nodo redondo, las esquinas de la imagen sobresalen.
Los registros y los puntos no muestran ninguna imagen.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Para poner el texto al lado de la imagen, usa una tabla con un
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Qué le pasa a la imagen en un nodo más grande. De forma predeterminada conserva su
tamaño. Con `true` crece todo lo que puede sin cambiar sus proporciones.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

`width`, `height` y `both` solo cambian el espacio para la imagen, en una dirección o en
las dos. Un SVG no estira una imagen, así que puede quedar arriba o a la izquierda de ese
espacio. También es así en Graphviz. Usa `true`.

En un nodo con [`fixedsize=true`](./node-size#fixedsize) que es demasiado pequeño, la
imagen siempre se reduce. Con `imagescale=true` además queda centrada.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Dónde va la imagen en un nodo más grande: `t`, `m` o `b` para arriba, el medio o abajo, y
después `l`, `c` o `r` para la izquierda, el centro o la derecha.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Junto con [`labelloc`](./label-position#labelloc), pone el texto debajo de la imagen:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

En Graphviz, los directorios en los que busca las imágenes. dot-engine no abre archivos,
así que esto no hace nada: escribe la dirección completa en `image`. En Graphviz, `image`
puede contener entonces únicamente el nombre de un archivo, sin ninguna `/`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile y custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

La forma antigua. `shapefile` convierte la imagen en la forma del nodo: un rectángulo tan
grande como la imagen, diga lo que diga `shape`. También tiene prioridad sobre `image`.

Lo hace definiendo `shape=custom`. Por sí sola, esa forma es un rectángulo vacío, y hay
una advertencia.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Una forma para imágenes en PostScript. Un SVG no puede mostrarlas, así que no se dibuja
nada donde está el nodo. Las aristas van a su centro. En Graphviz terminan en su borde.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
