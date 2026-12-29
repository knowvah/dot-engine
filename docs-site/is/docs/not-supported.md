---
description: Athugaðu hvort eitthvað virkar hér og hvað má nota í staðinn
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Það sem ekki er stutt

dot-engine tekur við DOT-texta og skilar þér texta. Því sem Graphviz gerir með skrár, letur
og skjái er sleppt af ásettu ráði. Hver hluti hér fyrir neðan nefnir annan kost, ef hann er
til. Minni munur er á síðunni [Þekkt frávik](/is/divergences).

Ef graf notar eigind af þessari síðu er það samt teiknað. Eigindin hefur engin áhrif.

## Úttakssnið

Að biðja um eitt þessara er villa. Sniðin sem virka eru á síðunum [SVG](./svg),
[Gagnasnið](./formats) og [Myndakort](./image-maps).

### Myndir úr dílum {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Teiknaðu SVG og umbreyttu því. Í vafra skaltu teikna það á `<canvas>`; annars staðar
skaltu nota verkfæri eins og `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Fyrir prentun og teikniforrit {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Prentaðu SVG-skrána í PDF úr vafra, eða umbreyttu henni með teikniforriti.

```dot sample
digraph {
  a -> b
}
```

### Gluggar og skjáhermar {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Þessi sýna teikninguna á skjánum í stað þess að skrifa skrá.

```dot sample
digraph {
  a -> b
}
```

### Önnur nöfn á textasniðum {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Hvert þeirra á sér annað snið sem gerir það sama eða næstum því:

| Í stað | Notaðu |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` með [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` eða `imap` |
| `svgz` | `svg`, þjappað með gzip |
| `svg_inline` | `svg`, án þess sem kemur á undan `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Eigindir

### Blaðsíður {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Til að prenta eina teikningu á nokkur blöð.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Til að láta teikningu rúmast á blaðsíðu skaltu nota [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Texti í JavaScript hefur enga stafakóðun. Ef þú lest skrá sem er ekki í UTF-8 skaltu afkóða
hana fyrst, til dæmis með `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine les engar leturskrár. [Textamæling](/is/guide/text-measurement) segir þér hvernig
þú gefur henni stærð letursins þíns.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Stillingar fyrir annað úttak og til að finna villur {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` er fyrir myndir úr dílum. Hinar tvær sýna þróunaraðilum Graphviz hvað gerist
innra með.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz hefur hana ekki heldur lengur og skrifar viðvörun. Notaðu
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Forrit og söfn

| Í Graphviz | Hér |
|---|---|
| Valkostir skipunarinnar `dot` | [Flutningur frá skipanalínunni](/is/guide/migrate-from-c-cli) |
| Gluggar til að skoða og breyta gröfum: `gvedit`, `dotty`, `smyrna` | [Sandkassinn](/is/playground) teiknar meðan þú skrifar |
| Viðbætur fyrir uppsetningar, úttak og myndir | Engar. [Myndir](/is/guide/images) og textastærðir koma frá föllum sem þú stillir |
| C-söfnin og þau fyrir Python, Perl, Tcl og fleiri | [JavaScript API](/is/guide/api) |
| `gvpack`, til að sameina teikningar | [`pack`](./packing#pack) í einu grafi |
| `nop`, til að snyrta DOT-skrá | Úttakssniðið [`dot`](./formats#dot), sem bætir við staðsetningum |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` og önnur forrit sem breyta grafi | Keyrðu þau áður en þú sendir textann í dot-engine, eða breyttu grafinu [í kóða](/is/guide/build-a-graph) |
