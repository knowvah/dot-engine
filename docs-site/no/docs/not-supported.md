---
description: Sjekk om noe virker her, og hva du kan bruke i stedet
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hva som ikke støttes

dot-engine tar imot DOT-tekst og gir deg tekst tilbake. Det Graphviz gjør med filer,
skrifttyper og skjermer, er utelatt med vilje. Hver del nedenfor nevner et alternativ, hvis
det finnes et. Mindre forskjeller står på siden [Kjente avvik](/no/divergences).

Hvis en graf bruker en attributt fra denne siden, tegnes den likevel. Attributten har ingen
virkning.

## Utdataformater

Å be om ett av disse er en feil. Formatene som virker, står på sidene [SVG](./svg),
[Dataformater](./formats) og [Bildekart](./image-maps).

### Bilder laget av piksler {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Tegn en SVG og konverter den. I en nettleser tegner du den på et `<canvas>`; ellers bruker du
et verktøy som `resvg`.

```dot sample
digraph {
  a -> b
}
```

### For utskrift og tegneprogrammer {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Skriv ut SVG-en til en PDF fra en nettleser, eller konverter den med et tegneprogram.

```dot sample
digraph {
  a -> b
}
```

### Vinduer og terminaler {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Disse viser tegningen på skjermen i stedet for å skrive en fil.

```dot sample
digraph {
  a -> b
}
```

### Andre navn på tekstformater {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Hvert av dem har et annet format som gjør det samme eller nesten det samme:

| I stedet for | Bruk |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` med [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` eller `imap` |
| `svgz` | `svg`, komprimert med gzip |
| `svg_inline` | `svg`, uten det som kommer før `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Attributter

### Sider {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

For å skrive ut én tegning på flere papirark.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

For å få en tegning til å passe på en side bruker du [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Tekst i JavaScript har ingen tegnkoding. Hvis du leser en fil som ikke er i UTF-8, dekod den
først, for eksempel med `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine leser ingen skriftfiler. [Tekstmåling](/no/guide/text-measurement) forteller
hvordan du gir den størrelsen på skrifttypene dine.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Innstillinger for andre utdata, og for å finne feil {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` er for bilder laget av piksler. De to andre viser utviklerne av Graphviz hva som
foregår inni.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz har den heller ikke lenger, og skriver en advarsel. Bruk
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
| Valgene til `dot`-kommandoen | [Migrering fra kommandolinjen](/no/guide/migrate-from-c-cli) |
| Vinduer for å vise og redigere grafer: `gvedit`, `dotty`, `smyrna` | [Lekeplassen](/no/playground) tegner mens du skriver |
| Programtillegg for layouter, utdata og bilder | Ingen. [Bilder](/no/guide/images) og tekststørrelser kommer fra funksjoner du setter |
| C-bibliotekene, og de for Python, Perl, Tcl og andre | [JavaScript-API-et](/no/guide/api) |
| `gvpack`, for å sette sammen tegninger | [`pack`](./packing#pack) i én graf |
| `nop`, for å rydde opp i en DOT-fil | Utdataformatet [`dot`](./formats#dot), som legger til posisjoner |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` og andre programmer som endrer en graf | Kjør dem før du sender teksten til dot-engine, eller endre grafen [i kode](/no/guide/build-a-graph) |
