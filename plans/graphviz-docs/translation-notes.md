<!-- SPDX-License-Identifier: EPL-2.0 -->
# Notes for translating the Graphviz docs

For T12 (Spanish) and T13 (the other languages). The rules of
`plans/docs-site-localization/translation-spec.md` apply; this adds to them.

## Rules for every language

1. **Same structure.** Same headings, in the same order and at the same level. `{#id}`
   stays as it is and ends the heading line. `<KeywordFacts … />` lines, HTML comments,
   `<script setup>` and `<template>` blocks do not change, except visible text in them.
   One more exception: a translated page lies one folder deeper, so an `import` from
   `../.vitepress/` becomes `../../.vitepress/`. Only `docs:build` finds that error.
2. **Samples are byte-identical**: every fence, also `graphviz`, `ts`, `bash`. The words
   that a graph shows (`dot`, `dot sample` and `graphviz` fences in `docs/` and `guide/`)
   are translated when the site is built, from
   `docs-site/.vitepress/sample-words/<language>.ts`. When the text speaks of such a word
   (`Bank`, `draft`), use the translated one. Words in other fences stay English.
3. **Code words** in backticks stay as they are, and all of them stay. The one exception
   is a word that the page itself repeats for the English sentence only.
4. **A heading that is a keyword stays** (`## lhead {#lhead}`); one in words is translated.
5. **Links:** `./clusters#cluster` stays. `/guide/…` gets the prefix: `/es/guide/…`.
   Links to other sites stay. For a link whose text is the title of a page, use the title
   from the list below.
6. **Front matter:** translate `description`, keep other keys, and add `sourceHash`.
7. **Translate the meaning, sentence by sentence.** Short sentences stay short. Do not add
   an explanation, and do not leave a condition out: each sentence was tested.
8. **Names in English that a reader must type or see** are not translated: warnings of
   the engine, menu names, package names.
9. The credit line at the end: translate it, keep names and licence.
10. Numbers: the decimal sign of DOT is always a point in code. In text, use that of the
    language. Thousands with the separator of the language, but on the known divergences
    with a no-break space: that page has decimal points too.
11. **No title equals an entry of its page.** `# Cluster` and `{#cluster}` get the same
    anchor, and only `docs:build` finds that. Choose another title (`# Cluster zeichnen`,
    `# I cluster`). An anchor on the title does not help: the test of the structure
    refuses it.

## Other languages

Their terms and titles are in `terms/<language>.md`, one file each.

## Spanish

**Register:** tú, imperative (`Escribe`, `Usa`). Plain, technical Spanish that works in
Spain and in Latin America. British-style quotes become «…». No capital letters inside a
heading. A sentence that starts with an engine name keeps it in small letters.

### Terms

| English | Spanish |
|---|---|
| node, edge, graph | nodo, arista, grafo |
| directed, undirected graph | grafo dirigido, no dirigido |
| cluster, subgraph | clúster (clústeres), subgrafo |
| head / tail of an edge | cabeza / cola (el extremo final / inicial) |
| arrow, arrowhead | flecha, punta de flecha |
| rank | rango |
| layout (the result), to lay out | diseño, calcular el diseño |
| layout engine | motor de diseño |
| drawing, to draw | dibujo, dibujar |
| sample (live) | ejemplo |
| label, title | etiqueta, título |
| HTML-like label | etiqueta de tipo HTML |
| shape, outline, corner | forma, contorno, esquina |
| fill, filled, gradient | relleno, con relleno, degradado |
| line style: dashed, dotted, bold | discontinua, de puntos, gruesa |
| record, field | registro, campo |
| table, row, column, cell | tabla, fila, columna, celda |
| port, compass point | puerto, punto cardinal |
| spring, force | muelle, fuerza |
| overlap, to overlap | solapamiento, solaparse |
| edge routing, spline | enrutamiento de aristas, spline |
| margin, spacing, room | margen, espaciado, espacio |
| layer | capa |
| background | fondo |
| string, quoted string, name | cadena, cadena entre comillas, nombre |
| keyword | palabra clave |
| attribute, value, default | atributo, valor, valor predeterminado («de forma predeterminada») |
| warning, error | advertencia, error |
| ignored | se ignora |
| link, tooltip, image map | enlace, información emergente, mapa de imagen |
| font, font size | fuente, tamaño de la fuente |
| colour scheme | esquema de colores |
| inch, point | pulgada, punto |
| ring, circle | anillo, círculo |
| package, plugin | paquete, plugin (plugins) |
| browser, page, site | navegador, página, sitio |
| random start | inicio aleatorio |
| crossing | cruce |
| in Graphviz too | también en Graphviz |
| to pack (parts) | colocar, juntar las partes |
| treemap | mapa de árbol (treemap) |
| not connected (graph) | no es conexo |
| level (dot, neato) | nivel, where the English says level and not rank |
| tab (browser), pointer | pestaña, puntero |
| box, diamond (in a drawing) | rectángulo, rombo |
| piece of a curve | tramo |
| counterclockwise | en sentido contrario a las agujas del reloj |
| crashes | se cierra de forma inesperada (not `se bloquea`, that is to hang) |
| Read more, Where to go next | Más información, Siguientes pasos |
| box (node shape); box (around a cluster) | rectángulo; caja (not `recuadro`) |
| hue, saturation, brightness | tono, saturación, brillo |
| opacity, half transparent | opacidad, semitransparente |
| stripes, wedges, pie | franjas, sectores, gráfico circular |
| hollow (arrow shape) | hueca |
| pull (of an edge) | tracción |
| to merge (edges) | fusionar |
| tapered edge | arista que se va estrechando |
| range (of layers) | intervalo |
| control point | punto de control |
| web component, custom elements | componente web, elementos personalizados |
| plain HTML | HTML sin más |
| layout (page template) | diseño de página |
| statement (DOT) | instrucción |
| chain (of edges) | cadena de aristas (`cadena` alone is a string) |
| braces, square brackets, angle brackets | llaves, corchetes, paréntesis angulares |
| backslash | barra invertida |
| command (program); command (xdot) | orden; comando |
| primer (biology) | cebador |
| style sheet | hoja de estilos |
| low surrogate, unpaired | sustituto bajo, desparejado |
| handle (API) | manejador |
| allow-list | lista de permitidos |
| topological fisheye, focus | ojo de pez topológico, foco |
| carried oracle, carried patch | oráculo con parches, parche incorporado |
| pin (of a test row) | fijación (*pin*) |
| convex hull | envolvente convexa |

The credit at the end of a page always reads: *Algunas partes de esta página están
adaptadas de la [documentación de Graphviz](…), publicada bajo la licencia
[EPL-2.0](…).*

### Titles of the pages

| Page | Title |
|---|---|
| a-z | Palabras clave de la A a la Z |
| arrows | Puntas de flecha |
| attributes | Definir atributos |
| background | Dibujar en el fondo |
| biology-shapes | Formas de biología sintética |
| circo-twopi | circo y twopi: círculos |
| cluster-edges | Aristas hacia clústeres |
| clusters | Clústeres |
| color-schemes | Esquemas de colores |
| colors | Colores |
| direction | Dirección |
| dot | dot: niveles |
| drawing-size | Tamaño del dibujo |
| edge-labels | Etiquetas de aristas |
| edge-length | Longitud y peso de las aristas |
| engines | Elegir un motor de diseño |
| fdp | fdp: muelles con clústeres |
| fills | Rellenos y degradados |
| fonts | Fuentes |
| formats | Formatos de datos |
| graphs | Grafos, nodos y aristas |
| html-table-looks | Etiquetas de tipo HTML: bordes, colores, enlaces |
| html-tables | Etiquetas de tipo HTML: tablas |
| html-text | Etiquetas de tipo HTML: texto |
| image-maps | Mapas de imagen |
| images | Imágenes en nodos |
| index | Documentación de Graphviz |
| label-position | Dónde van las etiquetas |
| labels | Etiquetas |
| layers | Capas y orden de dibujo |
| line-styles | Líneas y esquinas |
| links | Enlaces e información emergente |
| math | Fórmulas en LaTeX |
| names | Nombres, cadenas y comentarios |
| neato | neato: muelles |
| node-order | Orden dentro de un rango |
| node-size | Tamaño de los nodos |
| not-supported | Lo que no se admite |
| osage-patchwork | osage y patchwork: cajas |
| overlap | Eliminar solapamientos |
| packing | Colocar partes separadas |
| parallel-edges | Aristas paralelas y compartidas |
| plugins | Elegir un plugin |
| polygons | Tus propios polígonos |
| ports | Dónde tocan las aristas un nodo |
| positions | Tus propias posiciones |
| ranks | Rangos |
| records | Registros |
| results | Lo que escribe el diseño |
| rotation | Rotación |
| routing | Enrutamiento de aristas |
| sfdp | sfdp: grafos grandes |
| shapes | Formas de los nodos |
| spacing | Espaciado |
| svg | SVG, CSS e identificadores |
| symbol-shapes | Símbolos: archivos, bases de datos, componentes |
| tutorial-dot | Tutorial: tus primeros dibujos |
| tutorial-neato | Tutorial: dibujar redes |

The word for a level of dot is `rango`; `capa` is only for `layers`.

## Corrections by the maintainer

None. The maintainer read and approved the Spanish on 2026-12-29.
