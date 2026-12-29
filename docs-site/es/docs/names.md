---
description: Escribe nombres con espacios, cadenas largas y comentarios
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nombres, cadenas y comentarios

Los nombres de los nodos y los valores de los atributos siguen las mismas reglas. Una
palabra simple puede ir tal cual. Todo lo demás va entre comillas.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Poner comillas nunca es un error. Si no estás seguro, o si los nombres los escribe un
programa, ponlos todos entre comillas.

## Palabras simples {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Letras, dígitos y `_`, pero sin un dígito al principio. Las letras de otros idiomas
cuentan como letras.

```dot sample
digraph {
  first_step -> café
}
```

El guion no es una de ellas: `a-b` es un error, y `"a-b"` es un nombre.

## Números {#syntax-number}

<KeywordFacts ids="syntax:number" />

Un número no necesita comillas. Puede tener un signo menos y un punto decimal.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Los nombres se comparan como texto, así que `1` y `1.0` son dos nodos. Una letra justo
después de un número lo parte: `1a` produce una advertencia y dos nodos, `1` y `a`.

## Entre comillas {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Entre comillas dobles se permite todo. Escribe una comilla dentro de ellas como `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` y `"a"` son el mismo nodo: las comillas no forman parte del nombre. En una
[etiqueta](./labels#type-escstring), otras combinaciones con `\` también tienen un
significado.

## De tipo HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Un valor entre `<` y `>` se lee como texto de tipo HTML. Está pensado para las etiquetas.
Consulta [texto](./html-text) y [tablas](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Los paréntesis angulares forman parte de lo que es: `<a>` y `"a"` son dos nodos.

## Cadenas largas {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Hay dos formas de repartir una cadena en varias líneas. Une cadenas entre comillas con
`+`, o termina una línea con `\` dentro de las comillas. Ninguna de las dos añade un
salto de línea al texto.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Los espacios al principio de la línea siguiente pasan a formar parte de la cadena, así
que con `+` es más fácil mantener el orden.

## Comentarios para el lector {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Los mismos que en C y en los scripts de shell. `//` y `#` llegan hasta el final de la
línea, y `/* … */` puede tener cualquier longitud.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Dentro de las comillas son texto corriente, así que una dirección web en una cadena no da
problemas.

## Comentarios en la salida {#comment}

<KeywordFacts ids="attribute:comment" />

El texto pasa al SVG como un comentario XML, junto al nodo o la arista. No lo ves en el
dibujo. Te ayuda a encontrar un sitio en el archivo.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/lang.html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
