---
description: Divide un nodo en campos
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Registros

Un registro es un rectángulo dividido en campos, todos escritos en una sola etiqueta. Es
rápido de escribir, lo que lo hace bueno para tablas sencillas y estructuras de datos.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Para poner colores, bordes o estilos de texto en campos concretos, usa en su lugar una
[tabla](./html-tables). Puede hacer todo lo que hace un registro, y más.

## record y Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Los dos solo se diferencian en las esquinas, que son redondeadas en un `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Un registro es siempre este rectángulo. `sides`, `peripheries` y los demás
[ajustes de polígonos](./polygons) no hacen nada.

## Campos {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` separa dos campos.
- `{ … }` cambia la dirección. Los campos que van uno al lado del otro pasan a estar uno
  encima del otro, y al revés. Puedes poner llaves dentro de llaves.
- `<name>` al principio de un campo le da un nombre. Así las aristas pueden ir a él, como
  `node:name`. El nombre no se muestra.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Con [`rankdir=LR`](./direction), todo queda girado: los campos empiezan uno encima del
otro.

Para escribir como texto uno de los caracteres `| { } < >`, ponle delante una `\`. Varios
espacios cuentan como uno, salvo que cada uno lleve delante una `\`. Si falta una llave,
hay un error, y el nodo muestra su nombre en su lugar. En ese caso, la orden `dot` de
Graphviz no dibuja nada.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/shapes.html#record), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
