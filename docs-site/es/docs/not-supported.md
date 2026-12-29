---
description: Comprueba si algo funciona aquí, y qué usar en su lugar
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lo que no se admite

dot-engine recibe texto DOT y te devuelve texto. Lo que Graphviz hace con archivos, fuentes
y pantallas se ha dejado fuera a propósito. Cada parte de más abajo nombra una alternativa,
si existe. Las diferencias menores están en la página
[Divergencias conocidas](/es/divergences).

Si un grafo usa un atributo de esta página, se dibuja igualmente. El atributo no tiene
ningún efecto.

## Formatos de salida

Pedir uno de estos es un error. Los formatos que funcionan están en las páginas
[SVG](./svg), [Formatos de datos](./formats) y [Mapas de imagen](./image-maps).

### Imágenes hechas de píxeles {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Dibuja un SVG y conviértelo. En un navegador, dibújalo en un `<canvas>`; en otros sitios,
usa una herramienta como `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Para imprimir y para programas de dibujo {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Imprime el SVG a un PDF desde un navegador, o conviértelo con un programa de dibujo.

```dot sample
digraph {
  a -> b
}
```

### Ventanas y terminales {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Estos muestran el dibujo en la pantalla en lugar de escribir un archivo.

```dot sample
digraph {
  a -> b
}
```

### Otros nombres para formatos de texto {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Cada uno tiene otro formato que hace lo mismo o casi:

| En lugar de | Usa |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` con [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` o `imap` |
| `svgz` | `svg`, comprimido con gzip |
| `svg_inline` | `svg`, sin lo que va antes de `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Atributos

### Páginas {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Para imprimir un dibujo en varias hojas de papel.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Para que un dibujo quepa en una página, usa [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

El texto en JavaScript no tiene codificación. Si lees un archivo que no está en UTF-8,
descodifícalo primero, con `TextDecoder` por ejemplo.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine no lee archivos de fuentes. [Medición de texto](/es/guide/text-measurement)
explica cómo darle el tamaño de tus fuentes.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Ajustes para otra salida, y para encontrar errores {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` es para imágenes hechas de píxeles. Los otros dos muestran a los
desarrolladores de Graphviz lo que ocurre por dentro.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz tampoco lo tiene ya, y escribe una advertencia. Usa
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programas y bibliotecas

| En Graphviz | Aquí |
|---|---|
| Opciones del comando `dot` | [Migrar desde la línea de comandos](/es/guide/migrate-from-c-cli) |
| Ventanas para ver y editar grafos: `gvedit`, `dotty`, `smyrna` | La [zona de pruebas](/es/playground) dibuja mientras escribes |
| Plugins para diseños, salida e imágenes | Ninguno. Las [imágenes](/es/guide/images) y los tamaños de texto vienen de funciones que defines tú |
| Las bibliotecas de C, y las de Python, Perl, Tcl y otras | La [API de JavaScript](/es/guide/api) |
| `gvpack`, para unir dibujos | [`pack`](./packing#pack) en un solo grafo |
| `nop`, para ordenar un archivo DOT | El formato de salida [`dot`](./formats#dot), que añade posiciones |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` y otros programas que cambian un grafo | Ejecútalos antes de pasar el texto a dot-engine, o cambia el grafo [en código](/es/guide/build-a-graph) |
