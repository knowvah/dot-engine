---
description: Kontrollera om något fungerar här, och vad du kan använda i stället
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vad som inte stöds

dot-engine tar emot DOT-text och ger dig text tillbaka. Det Graphviz gör med filer, typsnitt
och skärmar är utelämnat med avsikt. Varje del nedan nämner ett alternativ, om det finns något.
Mindre skillnader finns på sidan [Kända avvikelser](/sv/divergences).

Om en graf använder ett attribut från den här sidan ritas den ändå. Attributet har ingen
effekt.

## Utdataformat

Att begära ett av dessa är ett fel. Formaten som fungerar finns på sidorna
[SVG](./svg), [Dataformat](./formats) och [Bildkartor](./image-maps).

### Bilder av pixlar {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Rita en SVG och konvertera den. I en webbläsare ritar du den på en `<canvas>`; på andra
ställen använder du ett verktyg som `resvg`.

```dot sample
digraph {
  a -> b
}
```

### För utskrift och ritprogram {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Skriv ut SVG:n till en PDF från en webbläsare, eller konvertera den med ett ritprogram.

```dot sample
digraph {
  a -> b
}
```

### Fönster och terminaler {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

De här visar ritningen på skärmen i stället för att skriva en fil.

```dot sample
digraph {
  a -> b
}
```

### Andra namn på textformat {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Vart och ett har ett annat format som gör samma sak eller nästan:

| I stället för | Använd |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` med [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` eller `imap` |
| `svgz` | `svg`, komprimerad med gzip |
| `svg_inline` | `svg`, utan det som kommer före `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Attribut

### Sidor {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

För att skriva ut en ritning på flera pappersark.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Om du vill få en ritning att få plats på en sida, använd [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript-text har ingen teckenkodning. Om du läser en fil som inte är i UTF-8, avkoda den
först, till exempel med `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine läser inga typsnittsfiler. [Textmätning](/sv/guide/text-measurement) berättar hur
du ger det storleken på dina typsnitt.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Inställningar för andra utdata, och för att hitta fel {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` är för bilder av pixlar. De andra två visar Graphviz utvecklare vad som sker
inuti.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz har det inte längre heller, och skriver en varning. Använd
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Program och bibliotek

| I Graphviz | Här |
|---|---|
| Flaggor till kommandot `dot` | [Migrera från kommandoraden](/sv/guide/migrate-from-c-cli) |
| Fönster för att visa och redigera grafer: `gvedit`, `dotty`, `smyrna` | [Lekplatsen](/sv/playground) ritar medan du skriver |
| Insticksmoduler för layouter, utdata och bilder | Inga. [Bilder](/sv/guide/images) och textstorlekar kommer från funktioner som du anger |
| C-biblioteken, och de för Python, Perl, Tcl och andra | [JavaScript-API:et](/sv/guide/api) |
| `gvpack`, för att foga samman ritningar | [`pack`](./packing#pack) i en enda graf |
| `nop`, för att snygga till en DOT-fil | Utdataformatet [`dot`](./formats#dot), som lägger till positioner |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` och andra program som ändrar en graf | Kör dem innan du skickar texten till dot-engine, eller ändra grafen [i kod](/sv/guide/build-a-graph) |
