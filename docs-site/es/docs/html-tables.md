---
description: Organiza un nodo como una tabla
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiquetas de tipo HTML: tablas

Una etiqueta entre `<` y `>` en lugar de comillas se lee como un pequeño lenguaje que se
parece a HTML. Con una tabla dentro, un nodo puede tener filas, columnas y celdas de
distintos tamaños.

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

Tres cosas que debes saber antes de empezar:

- Define `shape=plain`. Así la tabla es todo el nodo. Con otras formas, la tabla queda
  dentro de la forma.
- No es HTML. Solo existen los elementos y atributos de estas páginas, y todos los
  elementos deben cerrarse: `<HR/>`, no `<HR>`.
- Los nombres pueden ir en mayúsculas o no. Estas páginas usan mayúsculas.

Todos los tamaños van en puntos: 72 por pulgada.

## Tablas, filas y celdas {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Un `TABLE` contiene filas, un `TR` contiene celdas y un `TD` contiene texto, una imagen u
otra tabla. Una celda contiene una de estas cosas, no una mezcla de ellas.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

Otro nombre de `TR`. **No** es una celda de encabezado, como lo es en HTML. Para un
encabezado, usa un `TD` con texto en negrita.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## Celdas que se extienden {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

El número de columnas o de filas que cubre una celda. Una fila solo enumera las celdas
que empiezan en ella, así que la segunda fila de aquí tiene dos celdas y no tres.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## Líneas entre celdas

### HR y VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Una línea entre dos filas, o entre dos celdas de una fila. Se ven mejor sin los bordes de
las celdas.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS y COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Las mismas líneas entre todas las filas, o entre todas las columnas. El único valor es
`*`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## Tamaño

### Tamaño de una tabla {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` y `HEIGHT` son lo mínimo que ocupa la tabla. Aun así crece cuando su contenido
necesita más. Cuando necesita menos, las celdas conservan su tamaño y se quedan arriba a
la izquierda. Para hacer las celdas más grandes, define el tamaño en ellas.

Con `FIXEDSIZE="TRUE"` no crece. Para eso hacen falta tanto un `WIDTH` como un `HEIGHT`.
El contenido que no cabe sobresale, con una advertencia.

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### Tamaño de una celda {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

Lo mismo para una sola celda. El resto de su columna queda igual de ancho, y el resto de
su fila igual de alto. Una celda con `FIXEDSIZE="TRUE"` no tiene en cuenta el tamaño de
su contenido, pero aun así llena su columna y su fila.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## Alineación

### En una celda {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Dónde va el contenido en una celda que es más grande que él.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

Las líneas de un texto se mueven juntas, como un solo bloque. Con `ALIGN="TEXT"`, cada
línea se coloca por su cuenta en toda la anchura de la celda, según indique su `BR`.

### Líneas de texto {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Dónde van las líneas dentro del bloque de texto. Vale para todas las líneas de la celda
salvo las que terminan en un `BR` con un `ALIGN` propio.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Una tabla en una celda {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Dónde va una tabla en la celda que la rodea. Esto solo funciona con una tabla que tenga
`FIXEDSIZE="TRUE"`; cualquier otra tabla crece hasta llenar la celda. En una tabla que no
está en una celda, ninguno de los dos hace nada.

Dos valores de `ALIGN` son raros. Con `RIGHT` la tabla se dibuja demasiado ancha, más
allá del borde de la celda, también en Graphviz. Con `LEFT` aquí conserva su propia
anchura, pero Graphviz la dibuja tan ancha como alta.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## Espacio

### Dentro de las celdas {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

El espacio entre el borde de una celda y su contenido. Defínelo en la tabla para todas
las celdas, o en una sola celda.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Entre las celdas {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

El espacio entre dos celdas, y entre las celdas y el borde de la tabla. Con
`CELLSPACING="0"`, los bordes de las celdas se tocan.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING en una celda {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Una celda admite `CELLSPACING`, pero no cambia nada, tampoco en Graphviz. Defínelo en la
tabla.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/shapes.html#html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
