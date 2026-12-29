---
description: Controleer of iets hier werkt, en wat u in plaats daarvan kunt gebruiken
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Wat niet wordt ondersteund

dot-engine neemt DOT-tekst aan en geeft u tekst terug. Wat Graphviz met bestanden, lettertypen
en schermen doet, is met opzet weggelaten. Elk onderdeel hieronder noemt een alternatief, als
er een is. Kleinere verschillen staan op de pagina
[Bekende afwijkingen](/nl/divergences).

Als een graaf een attribuut van deze pagina gebruikt, wordt hij toch getekend. Het attribuut
heeft geen effect.

## Uitvoerformaten

Een van deze opvragen is een fout. De formaten die werken, staan op de pagina's [SVG](./svg),
[Gegevensformaten](./formats) en [Image maps](./image-maps).

### Afbeeldingen van pixels {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Teken een SVG en converteer die. Teken hem in een browser op een `<canvas>`; gebruik elders
een hulpmiddel zoals `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Voor afdrukken en tekenprogramma's {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Druk de SVG vanuit een browser af naar een PDF, of converteer hem met een tekenprogramma.

```dot sample
digraph {
  a -> b
}
```

### Vensters en terminals {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Deze tonen de tekening op het scherm in plaats van een bestand te schrijven.

```dot sample
digraph {
  a -> b
}
```

### Andere namen voor tekstformaten {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Elk heeft een ander formaat dat hetzelfde of bijna hetzelfde doet:

| In plaats van | Gebruik |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` met [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` of `imap` |
| `svgz` | `svg`, gecomprimeerd met gzip |
| `svg_inline` | `svg`, zonder wat vóór `<svg` komt |

```dot sample
digraph {
  a -> b
}
```

## Attributen

### Pagina's {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Voor het afdrukken van één tekening op meerdere vellen papier.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Om een tekening op een pagina te laten passen, gebruikt u [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Tekst in JavaScript heeft geen codering. Als u een bestand leest dat niet in UTF-8 is, decodeer
het dan eerst, bijvoorbeeld met `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine leest geen lettertypebestanden. [Tekstmeting](/nl/guide/text-measurement) vertelt u
hoe u het de grootte van uw lettertypen geeft.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Instellingen voor andere uitvoer, en om fouten te zoeken {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` is voor afbeeldingen van pixels. De andere twee laten de ontwikkelaars van Graphviz
zien wat er binnenin gebeurt.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz heeft het ook niet meer, en schrijft een waarschuwing. Gebruik
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programma's en bibliotheken

| In Graphviz | Hier |
|---|---|
| Opties van de opdracht `dot` | [Migreren vanaf de opdrachtregel](/nl/guide/migrate-from-c-cli) |
| Vensters om grafen te bekijken en te bewerken: `gvedit`, `dotty`, `smyrna` | De [playground](/nl/playground) tekent terwijl u typt |
| Plugins voor lay-outs, uitvoer en afbeeldingen | Geen. [Afbeeldingen](/nl/guide/images) en tekstgroottes komen van functies die u instelt |
| De C-bibliotheken, en die voor Python, Perl, Tcl en andere | De [JavaScript-API](/nl/guide/api) |
| `gvpack`, om tekeningen samen te voegen | [`pack`](./packing#pack) in één graaf |
| `nop`, om een DOT-bestand op te schonen | Het uitvoerformaat [`dot`](./formats#dot), dat posities toevoegt |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` en andere programma's die een graaf veranderen | Voer ze uit voordat u de tekst aan dot-engine geeft, of verander de graaf [in code](/nl/guide/build-a-graph) |
