---
description: Da estilo a las celdas de una tabla, enlázalas y une aristas a ellas
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Etiquetas de tipo HTML: bordes, colores, enlaces

Cómo dar a una [tabla](./html-tables) el aspecto que quieres, y cómo usan sus celdas las
aristas y los enlaces.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

Merece la pena recordar esa primera línea de ajustes: da una tabla con líneas sencillas.

## Bordes

### BORDER y CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

El grosor de las líneas, en puntos; `0` es ninguna línea. El `BORDER` de una tabla es la
línea que la rodea, y también vale para las celdas. Para dar a las celdas una línea
distinta de la de la tabla, usa `CELLBORDER` para todas ellas, o `BORDER` en una.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

Qué lados llevan línea: cualquiera de `L`, `T`, `R` y `B`, para izquierda, arriba,
derecha y abajo.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Un valor vacío da los cuatro lados. Para no tener ninguno, usa `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` redondea las esquinas. `DASHED` y `DOTTED` cambian la línea, e `INVIS` la
oculta. `RADIAL` es para los [degradados](#table-gradientangle). Usa comas para más de
uno, como en `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

La documentación de Graphviz solo nombra `ROUNDED` y `RADIAL`. Los demás también
funcionan allí.

## Colores

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

El color de las líneas. Una celda sin él toma el de su tabla, y una tabla, el de su nodo.
Para el texto, usa [`FONT`](./html-text#font).

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

El color de detrás de la tabla o de la celda.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Degradados {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Con dos colores en `BGCOLOR`, uno se funde con el otro, de izquierda a derecha.
`GRADIENTANGLE` gira eso, en grados, en sentido contrario a las agujas del reloj. Con
`STYLE="RADIAL"`, el primer color está en el centro.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## Imágenes {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Una celda puede contener una imagen en lugar de texto. `SRC` es su dirección; lo que dice
de ella la página sobre [imágenes en nodos](./images) también vale aquí. El texto va en
una celda aparte: una celda con las dos cosas es un error.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` hace la imagen tan grande como permita la celda. Los demás valores son los
de [`imagescale`](./images#imagescale), con el mismo inconveniente. Sin `SCALE`, cuenta
el `imagescale` del nodo.

## Aristas hacia una celda {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` da un nombre a una tabla o a una celda. Una arista va a ella como `node:name`.
Para elegir también el lado, añade una dirección: `node:name:e` es su lado derecho.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## Enlaces

### HREF y TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Convierte la tabla o la celda en un enlace. `TARGET="_blank"` lo abre en una pestaña
nueva. `TARGET` no hace nada sin un `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE y TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Dos nombres para una misma cosa: el texto que aparece cuando apuntas a la tabla o a la
celda. No necesita ningún `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

Usa solo uno de ellos. Con los dos, dot-engine muestra `TITLE`, y Graphviz el último.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

El id del enlace en el SVG, para un script o una hoja de estilos. Solo se escribe si hay
un `HREF`, un `TITLE` o un `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/shapes.html#html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
