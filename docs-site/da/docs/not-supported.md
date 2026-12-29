---
description: Tjek, om noget virker her, og hvad du kan bruge i stedet
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvad der ikke understøttes

dot-engine tager DOT-tekst og giver dig tekst tilbage. Det, Graphviz gør med filer,
skrifttyper og skærme, er udeladt med vilje. Hver del nedenfor nævner et alternativ, hvis der
er et. Mindre forskelle står på siden [Kendte afvigelser](/da/divergences).

Bruger en graf en attribut fra denne side, tegnes den stadig. Attributten har ingen virkning.

## Outputformater

At bede om et af disse er en fejl. De formater, der virker, står på siderne
[SVG](./svg), [Dataformater](./formats) og [Billedkort](./image-maps).

### Billeder lavet af pixels {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Tegn en SVG, og konvertér den. I en browser skal du tegne den på et `<canvas>`; andre steder
bruger du et værktøj som `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Til udskrift og tegneprogrammer {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Udskriv SVG'en til en PDF fra en browser, eller konvertér den med et tegneprogram.

```dot sample
digraph {
  a -> b
}
```

### Vinduer og terminaler {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Disse viser tegningen på skærmen i stedet for at skrive en fil.

```dot sample
digraph {
  a -> b
}
```

### Andre navne for tekstformater {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Hver har et andet format, der gør det samme eller næsten det samme:

| I stedet for | Brug |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` med [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` eller `imap` |
| `svgz` | `svg`, komprimeret med gzip |
| `svg_inline` | `svg` uden det, der står før `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Attributter

### Sider {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Til udskrift af én tegning på flere ark papir.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Vil du have en tegning til at passe på en side, så brug [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript-tekst har ingen tegnkodning. Læser du en fil, der ikke er i UTF-8, så afkod den
først, for eksempel med `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine læser ingen skrifttypefiler. [Tekstmåling](/da/guide/text-measurement) fortæller,
hvordan du giver den størrelsen på dine skrifttyper.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Indstillinger til andet output og til at finde fejl {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` er til billeder lavet af pixels. De to andre viser udviklerne af Graphviz, hvad
der foregår indeni.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz har den heller ikke længere og skriver en advarsel. Brug
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programmer og biblioteker

| I Graphviz | Her |
|---|---|
| Valgmuligheder til kommandoen `dot` | [Migrering fra kommandolinjen](/da/guide/migrate-from-c-cli) |
| Vinduer til at se og redigere grafer: `gvedit`, `dotty`, `smyrna` | [Legepladsen](/da/playground) tegner, mens du skriver |
| Plugins til layout, output og billeder | Ingen. [Billeder](/da/guide/images) og tekststørrelser kommer fra funktioner, du angiver |
| C-bibliotekerne og dem til Python, Perl, Tcl og andre | [JavaScript-API'en](/da/guide/api) |
| `gvpack` til at samle tegninger | [`pack`](./packing#pack) i én graf |
| `nop` til at rydde op i en DOT-fil | Outputformatet [`dot`](./formats#dot), som tilføjer positioner |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` og andre programmer, der ændrer en graf | Kør dem, før du giver teksten til dot-engine, eller ændr grafen [i kode](/da/guide/build-a-graph) |
