---
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
description: Nézze meg, működik-e itt valami, és mit használjon helyette
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ami nem támogatott

A dot-engine DOT-szöveget kap, és szöveget ad vissza. Amit a Graphviz fájlokkal, betűtípusokkal
és képernyőkkel tesz, az szándékosan kimaradt. Az alábbi részek mindegyike megnevez egy
alternatívát, ha van ilyen. A kisebb eltérések az [Ismert eltérések](/hu/divergences) oldalon
találhatók.

Ha egy gráf ezen az oldalon szereplő attribútumot használ, akkor is kirajzolódik. Az attribútum
hatástalan.

## Kimeneti formátumok

Ezek bármelyikének kérése hiba. A működő formátumok az [SVG, CSS és azonosítók](./svg), az
[Adatformátumok](./formats) és a [Képtérképek](./image-maps) oldalon szerepelnek.

### Képpontokból álló képek {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Rajzoljon SVG-t, és alakítsa át. Böngészőben rajzolja egy `<canvas>` elemre; máshol használjon
olyan eszközt, mint a `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Nyomtatáshoz és rajzolóprogramokhoz {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Nyomtassa az SVG-t PDF-be böngészőből, vagy alakítsa át egy rajzolóprogrammal.

```dot sample
digraph {
  a -> b
}
```

### Ablakok és terminálok {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Ezek fájlírás helyett a képernyőn jelenítik meg a rajzot.

```dot sample
digraph {
  a -> b
}
```

### Szöveges formátumok más nevei {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Mindegyikhez van egy másik formátum, amely ugyanazt vagy majdnem ugyanazt teszi:

| Ehelyett | Használja ezt |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` az [`xdotversion`](./formats#xdotversion) attribútummal |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` vagy `imap` |
| `svgz` | `svg`, gzip-pel tömörítve |
| `svg_inline` | `svg`, a `<svg` előtti rész nélkül |

```dot sample
digraph {
  a -> b
}
```

## Attribútumok

### Lapok {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Egy rajz több papírlapra nyomtatásához.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Ha azt szeretné, hogy a rajz elférjen egy lapon, használja a [`size`](./drawing-size#size)
attribútumot.

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

A JavaScript-szövegnek nincs kódolása. Ha olyan fájlt olvas be, amely nem UTF-8 kódolású, előbb
dekódolja, például a `TextDecoder` segítségével.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

A dot-engine nem olvas betűtípusfájlokat. A [Szövegmérés](/hu/guide/text-measurement) oldal
megmondja, hogyan adhatja meg neki a betűtípusai méreteit.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Beállítások más kimenethez és hibakereséshez {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

A `truecolor` a képpontokból álló képekhez való. A másik kettő a Graphviz fejlesztőinek mutatja
meg, mi történik belül.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

A Graphvizben sincs már meg, és figyelmeztetést ír ki. Használja a
[`ratio`](./drawing-size#ratio) attribútumot.

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programok és könyvtárak

| A Graphvizben | Itt |
|---|---|
| A `dot` parancs kapcsolói | [Átállás a parancssorról](/hu/guide/migrate-from-c-cli) |
| Ablakok gráfok megtekintéséhez és szerkesztéséhez: `gvedit`, `dotty`, `smyrna` | A [Játszótér](/hu/playground) gépelés közben rajzol |
| Bővítmények elrendezésekhez, kimenethez és képekhez | Nincs. A [képek](/hu/guide/images) és a szövegméretek az Ön által beállított függvényekből származnak |
| A C könyvtárak, valamint a Python, Perl, Tcl és más nyelvekhez készültek | A [JavaScript API](/hu/guide/api) |
| `gvpack`, rajzok egyesítésére | [`pack`](./packing#pack) egyetlen gráfban |
| `nop`, DOT-fájl rendbetételére | A [`dot`](./formats#dot) kimeneti formátum, amely pozíciókat ad hozzá |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` és más, gráfot módosító programok | Futtassa őket, mielőtt a szöveget átadja a dot-engine-nek, vagy módosítsa a gráfot [kódból](/hu/guide/build-a-graph) |
