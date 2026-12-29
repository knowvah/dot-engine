---
description: Mezcla negrita, colores y tamaños en una sola etiqueta
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiquetas de tipo HTML: texto

Una etiqueta entre `<` y `>` en lugar de comillas puede cambiar de aspecto de una palabra
a otra.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Cosas que debes vigilar:

- Solo se parece a HTML. Solo existen los elementos de esta página,
  los de las [tablas](./html-tables) y [`MATH`](./math#math) para las fórmulas.
- Cierra todos los elementos: `<BR/>`, no `<BR>`.
- Escribe `&`, `<` y `>` en el texto como `&amp;`, `&lt;` y `&gt;`.
- `\n` y los demás códigos con barra invertida no funcionan. Usa `<BR/>`.

Si hay una equivocación, el nodo se dibuja sin su etiqueta y se notifica un error. La orden
`dot` de Graphviz no dibuja nada en absoluto.

## Negrita, cursiva y líneas {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Negrita, cursiva, una línea debajo, encima o a través del texto. Puedes meter una dentro
de otra.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Texto bajo y alto {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Mueve el texto hacia abajo o hacia arriba. No se hace más pequeño. Para eso, rodéalo con
un `FONT`.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Saltos de línea {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` indica dónde queda la línea que **termina** ahí. Así que pon uno también al final
de la última línea.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Un salto de línea en el propio archivo DOT no se muestra, pero los espacios al principio
de la línea siguiente sí. Así que no sangres el texto.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Cambia el color, la fuente o el tamaño de lo que contiene. Lo que omites se queda como
está a su alrededor.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Comentarios {#comment}

<KeywordFacts ids="html:comment" />

El texto entre `<!--` y `-->` se omite.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/shapes.html#html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
