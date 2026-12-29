---
description: Elige cómo terminan los extremos de una arista
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Puntas de flecha

En un `digraph`, cada arista termina en una flecha. Puedes elegir su forma y su tamaño,
y poner una también en el otro extremo.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Qué extremos llevan flecha. Solo cambia el dibujo: en `a -> b`, `a` sigue estando por
encima de `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Un `graph` no dirigido no tiene flechas hasta que defines `dir`.

## arrowhead y arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

La forma al final y al principio de la arista. `arrowtail` solo se ve con `dir=both` o
`dir=back`: esta es la razón habitual por la que parece no hacer nada.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Los nombres van en minúsculas. Para un nombre que no conoce, dot-engine dibuja la flecha
normal. Graphviz no dibuja ninguna y escribe una advertencia.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Hace las flechas más grandes o más pequeñas: `2` es el doble de grande. También crecen
con una línea gruesa.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Triángulos {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

La flecha normal y la misma al revés. `empty` e `invempty` son nombres antiguos de
`onormal` y `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Cajas, puntos y líneas {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Puntas y curvas {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` es un nombre antiguo de `vee`. `crow` es el signo de «muchos» en un diagrama de
una base de datos.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Sin flecha {#none}

<KeywordFacts ids="arrow:none" />

La línea llega hasta el nodo. Dentro de una [secuencia](#multiple), `none` es un tramo
corto de línea sin más.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Formas huecas y mitades {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Letras delante de un nombre:

- `o` deja la forma hueca. Para `normal`, `inv`, `box`, `diamond` y `dot`.
- `l` dibuja solo la mitad izquierda y `r` solo la derecha, vistas a lo largo de la
  arista. Para todas las formas excepto `dot`.

Puedes usar las dos: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Escribe siempre una forma detrás de ellas. Una letra sola significa la flecha normal en
Graphviz, pero dot-engine la ignora.

## Letras antiguas {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` es lo mismo que `o`, y `half` lo mismo que `l`. Puede que las veas en archivos
antiguos, como `ediamond` y `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Varias formas {#multiple}

<KeywordFacts ids="arrow:multiple" />

Escribe hasta cuatro nombres seguidos. El primero es el que queda junto al nodo.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/arrows.html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
