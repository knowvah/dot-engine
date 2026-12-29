---
description: Controlla se qualcosa funziona qui, e che cosa usare al suo posto
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Che cosa non è supportato

dot-engine riceve un testo DOT e ti restituisce del testo. Ciò che Graphviz fa con file, font
e schermi è escluso di proposito. Ogni parte qui sotto indica un'alternativa, se ce n'è una.
Le differenze minori sono nella pagina [Divergenze note](/it/divergences).

Se un grafo usa un attributo di questa pagina, viene comunque disegnato. L'attributo non ha
effetto.

## Formati di output

Chiederne uno è un errore. I formati che funzionano sono nelle pagine [SVG](./svg),
[Formati di dati](./formats) e [Mappe immagine](./image-maps).

### Immagini fatte di pixel {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Disegna un SVG e convertilo. In un browser, disegnalo su un `<canvas>`; altrove, usa uno
strumento come `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Per la stampa e i programmi di disegno {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Stampa l'SVG in PDF da un browser, o convertilo con un programma di disegno.

```dot sample
digraph {
  a -> b
}
```

### Finestre e terminali {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Questi mostrano il disegno sullo schermo invece di scrivere un file.

```dot sample
digraph {
  a -> b
}
```

### Altri nomi per i formati di testo {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Per ciascuno c'è un altro formato che fa lo stesso o quasi:

| Invece di | Usa |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` con [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` o `imap` |
| `svgz` | `svg`, compresso con gzip |
| `svg_inline` | `svg`, senza ciò che precede `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Attributi

### Pagine {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Per stampare un disegno su più fogli di carta.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Per far stare un disegno in una pagina, usa [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Il testo in JavaScript non ha una codifica. Se leggi un file che non è in UTF-8, prima
decodificalo, per esempio con `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine non legge file di font. [Misurazione del testo](/it/guide/text-measurement) ti
dice come fornirgli le dimensioni dei tuoi font.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Impostazioni per altri output e per trovare errori {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` serve per le immagini fatte di pixel. Gli altri due mostrano agli sviluppatori di
Graphviz che cosa succede all'interno.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Non ce l'ha più neppure Graphviz, che scrive un avviso. Usa
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programmi e librerie

| In Graphviz | Qui |
|---|---|
| Opzioni del comando `dot` | [Migrare dalla riga di comando](/it/guide/migrate-from-c-cli) |
| Finestre per vedere e modificare grafi: `gvedit`, `dotty`, `smyrna` | L'[area di prova](/it/playground) disegna mentre scrivi |
| Plugin per layout, output e immagini | Nessuno. [Immagini](/it/guide/images) e dimensioni del testo vengono da funzioni che imposti tu |
| Le librerie C, e quelle per Python, Perl, Tcl e altri | L'[API JavaScript](/it/guide/api) |
| `gvpack`, per unire disegni | [`pack`](./packing#pack) in un solo grafo |
| `nop`, per riordinare un file DOT | Il formato di output [`dot`](./formats#dot), che aggiunge le posizioni |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` e altri programmi che modificano un grafo | Eseguili prima di passare il testo a dot-engine, o modifica il grafo [nel codice](/it/guide/build-a-graph) |
