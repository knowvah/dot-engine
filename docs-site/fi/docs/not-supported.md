---
description: Tarkista, toimiiko jokin asia täällä ja mitä käyttää sen sijaan
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mitä ei tueta

dot-engine ottaa vastaan DOT-tekstiä ja antaa takaisin tekstiä. Se, mitä Graphviz tekee
tiedostoilla, fonteilla ja näytöillä, on jätetty pois tarkoituksella. Jokainen alla oleva osa
nimeää vaihtoehdon, jos sellainen on. Pienemmät erot ovat sivulla
[Tunnetut poikkeamat](/fi/divergences).

Jos graafi käyttää jotakin tämän sivun attribuuttia, se piirretään silti. Attribuutilla ei
ole vaikutusta.

## Tulostemuodot

Jonkin näistä pyytäminen on virhe. Toimivat muodot ovat sivuilla [SVG](./svg),
[Tietomuodot](./formats) ja [Kuvakartat](./image-maps).

### Pikseleistä koostuvat kuvat {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Piirrä SVG ja muunna se. Selaimessa piirrä se `<canvas>`-elementille; muualla käytä
työkalua, kuten `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Tulostus- ja piirto-ohjelmille {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Tulosta SVG PDF-tiedostoksi selaimesta tai muunna se piirto-ohjelmalla.

```dot sample
digraph {
  a -> b
}
```

### Ikkunat ja päätteet {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Nämä näyttävät piirroksen näytöllä sen sijaan, että kirjoittaisivat tiedoston.

```dot sample
digraph {
  a -> b
}
```

### Tekstimuotojen muut nimet {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Jokaiselle on toinen muoto, joka tekee saman tai lähes saman:

| Muodon sijaan | Käytä |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` ja [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` tai `imap` |
| `svgz` | `svg`, gzip-pakattuna |
| `svg_inline` | `svg`, ilman sitä, mikä tulee ennen merkintää `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Attribuutit

### Sivut {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Yhden piirroksen tulostamiseen usealle paperiarkille.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Jos haluat piirroksen mahtuvan sivulle, käytä attribuuttia [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScriptin tekstillä ei ole merkistökoodausta. Jos luet tiedoston, joka ei ole UTF-8:aa,
dekoodaa se ensin, esimerkiksi `TextDecoder`-luokalla.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine ei lue fonttitiedostoja. [Tekstin mittaus](/fi/guide/text-measurement) kertoo,
miten annat sille fonttiesi koon.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Muun tulosteen ja virheenetsinnän asetukset {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` on pikseleistä koostuvia kuvia varten. Kaksi muuta näyttävät Graphvizin
kehittäjille, mitä sen sisällä tapahtuu.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphvizissäkään sitä ei enää ole, ja se kirjoittaa varoituksen. Käytä attribuuttia
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Ohjelmat ja kirjastot

| Graphvizissä | Täällä |
|---|---|
| `dot`-komennon valitsimet | [Siirtyminen komentoriviltä](/fi/guide/migrate-from-c-cli) |
| Ikkunat graafien katseluun ja muokkaamiseen: `gvedit`, `dotty`, `smyrna` | [Leikkikenttä](/fi/playground) piirtää kirjoittaessasi |
| Liitännäiset asetteluille, tulosteille ja kuville | Ei ole. [Kuvat](/fi/guide/images) ja tekstin koot tulevat asettamistasi funktioista |
| C-kirjastot sekä Pythonin, Perlin, Tcl:n ja muiden kirjastot | [JavaScript-rajapinta](/fi/guide/api) |
| `gvpack` piirrosten yhdistämiseen | [`pack`](./packing#pack) yhdessä graafissa |
| `nop` DOT-tiedoston siistimiseen | Tulostemuoto [`dot`](./formats#dot), joka lisää sijainnit |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` ja muut graafia muuttavat ohjelmat | Aja ne ennen kuin annat tekstin dot-enginelle, tai muuta graafia [koodissa](/fi/guide/build-a-graph) |
