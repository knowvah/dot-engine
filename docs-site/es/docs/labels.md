---
description: Escribe el texto de un nodo, una arista o un grafo
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiquetas

Una etiqueta es el texto que ves. Un nodo muestra su nombre hasta que le das una. Las
aristas, los clústeres y el grafo no tienen ninguna propia.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Así los nodos pueden tener nombres cortos, fáciles de escribir, y etiquetas largas.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

El texto puede tener una de dos formas. Entre comillas, es texto sin formato, con los
códigos que se describen más abajo. Entre `<` y `>`, es [de tipo HTML](./html-text), y
algunas partes pueden ir en negrita o tener otro color.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` deja el nodo vacío. En un [registro](./records), la etiqueta además divide el
nodo en campos.

## Saltos de línea {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Hay tres códigos para un salto de línea. También indican dónde queda la línea que
**termina** ahí: `\n` en el centro, `\l` a la izquierda y `\r` a la derecha.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Para un texto que quede todo a la izquierda, termina también la última línea con `\l`.
Sin él, la última línea queda en el centro.

El texto nunca se divide en líneas por ti. Una etiqueta larga hace un nodo ancho.

## Nombres en el texto {#type-escstring}

<KeywordFacts ids="type:escString" />

Algunos códigos representan un nombre. Define una etiqueta así una sola vez, para todos
los nodos o las aristas, y cada uno mostrará el suyo. Funcionan tal cual en etiquetas
y enlaces; en una información emergente, escribe dos barras invertidas. Apunta a un nodo para ver su información emergente.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Para escribir una barra invertida, usa dos: `"C:\\temp"`.

## \N, \G y \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` es el nombre del nodo. Solo funciona en los nodos.
- `\G` es el nombre del grafo, o del clúster, al que pertenece una etiqueta.
- `\L` es la propia etiqueta. Es para los enlaces y la información emergente, no para las
  etiquetas.

En una [información emergente](./links#tooltip), estos códigos y `\E`, `\T` y `\H`
necesitan dos barras invertidas: `\\N`. Con una, solo obtienes la letra. También es así en
Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T y \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Para las aristas: `\T` es el nombre del nodo de la cola, `\H` el del nodo de la cabeza, y
`\E` es los dos, con el operador entre ellos.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Caracteres especiales {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Puedes teclear cualquier carácter tal cual. O escribirlo como lo hace HTML, por nombre o
por número: `&eacute;`, `&#945;`, `&#x3b1;`. Un nombre que no existe se queda como lo
escribiste.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Indica desde dónde miden `\l` y `\r`. De forma predeterminada es el borde del nodo. Con
`true`, es la línea más ancha del texto, así que las líneas se mantienen juntas.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

La documentación de Graphviz también lo incluye para las aristas, los clústeres y el
grafo. Ahí no hace nada.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attr-types/escString/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
