---
description: Obtén las posiciones y los pasos de dibujo como texto
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formatos de datos

Además de SVG, dot-engine escribe formatos para otros programas. Cómo elegir uno en el
código se explica en la página [Renderizar a otros formatos](/es/guide/render-formats). En
JavaScript rara vez los necesitas: [`getLayout`](/es/guide/geometry) te da las posiciones
como un objeto.

Los ejemplos de esta página son la salida para este grafo:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

El propio grafo, con las posiciones y los tamaños añadidos. Puedes volver a dibujarlo con
el motor [`nop`](./positions#nop). Lo que significan los atributos añadidos se explica en
la página [Lo que escribe el diseño](./results).

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

Lo mismo que `dot`, con los pasos para dibujar cada elemento, para programas que dibujan
por su cuenta. [Renderizado propio](/es/guide/xdot-drawops) muestra cómo leerlos, y
[Dibujar en el fondo](./background#type-xdot), qué significan las letras.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Para un programa antiguo que lee `xdot`. Con `1.2`, por ejemplo, los degradados se escriben
como colores lisos.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json y json0 {#json}

<KeywordFacts ids="format:json format:json0" />

El mismo contenido como JSON. `json` tiene los pasos de dibujo de `xdot`, `json0` los
omite. Los nombres pueden aparecer en un orden distinto del de Graphviz.

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain y plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Una línea por cada elemento, fácil de leer con un script pequeño. Los números son pulgadas.
`plain-ext` da además los [puertos](./ports) de las aristas.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

Las líneas son:

- `graph` escala anchura altura
- `node` nombre x y anchura altura etiqueta estilo forma color color_de_relleno
- `edge` cola cabeza n x₁ y₁ … xₙ yₙ [etiqueta x y] estilo color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Dónde la salida `dot` y `xdot` corta los textos largos, en caracteres. `0` significa que no
lo hace nunca. Los demás números menores que 60 se ignoran.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/outputs/plain/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
