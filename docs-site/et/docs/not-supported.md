---
description: Kontrollige, kas miski siin töötab, ja mida kasutada selle asemel
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mida ei toetata

dot-engine võtab DOT-teksti ja annab teile teksti tagasi. See, mida Graphviz teeb failide,
fontide ja ekraanidega, on meelega välja jäetud. Iga allpool olev osa nimetab alternatiivi,
kui see on olemas. Väiksemad erinevused on lehel
[Teadaolevad erinevused](/et/divergences).

Kui graaf kasutab selle lehe atribuuti, joonistatakse see siiski. Atribuudil ei ole mõju.

## Väljundvormingud

Mõne sellise küsimine on viga. Töötavad vormingud on lehtedel
[SVG](./svg), [Andmevormingud](./formats) ja [Pildikaardid](./image-maps).

### Pikslitest koosnevad pildid {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Joonistage SVG ja teisendage see. Brauseris joonistage see elemendile `<canvas>`; mujal
kasutage tööriista nagu `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Trükkimiseks ja joonistusprogrammidele {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Trükkige SVG brauserist PDF-i või teisendage see joonistusprogrammiga.

```dot sample
digraph {
  a -> b
}
```

### Aknad ja terminalid {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Need näitavad joonist ekraanil, selle asemel et kirjutada faili.

```dot sample
digraph {
  a -> b
}
```

### Tekstivormingute teised nimed {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Igaühe jaoks on teine vorming, mis teeb sama või peaaegu sama:

| Selle asemel | Kasutage |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` koos atribuudiga [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` või `imap` |
| `svgz` | `svg`, mis on pakitud gzipiga |
| `svg_inline` | `svg`, ilma selleta, mis on enne teksti `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Atribuudid

### Leheküljed {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Ühe joonise trükkimiseks mitmele paberilehele.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Et joonis mahuks leheküljele, kasutage atribuuti [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScripti tekstil ei ole kodeeringut. Kui loete faili, mis ei ole UTF-8 kodeeringus,
dekodeerige see esmalt, näiteks `TextDecoder`-iga.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine ei loe fondifaile. [Teksti mõõtmine](/et/guide/text-measurement) ütleb, kuidas
anda sellele teie fontide suurus.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Muu väljundi ja vigade leidmise sätted {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` on pikslitest koosnevate piltide jaoks. Ülejäänud kaks näitavad Graphvizi
arendajatele, mis sees toimub.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Seda pole enam ka Graphvizis, mis annab hoiatuse. Kasutage atribuuti
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programmid ja teegid

| Graphvizis | Siin |
|---|---|
| Käsu `dot` valikud | [Üleminek käsurealt](/et/guide/migrate-from-c-cli) |
| Aknad graafide vaatamiseks ja muutmiseks: `gvedit`, `dotty`, `smyrna` | [Mänguväljak](/et/playground) joonistab, kui te tipite |
| Pluginad paigutuste, väljundi ja piltide jaoks | Puuduvad. [Pildid](/et/guide/images) ja teksti suurused tulevad funktsioonidest, mille te määrate |
| C teegid ning Pythoni, Perli, Tcl-i ja teiste teegid | [JavaScripti API](/et/guide/api) |
| `gvpack` jooniste ühendamiseks | [`pack`](./packing#pack) ühes graafis |
| `nop` DOT-faili korrastamiseks | Väljundvorming [`dot`](./formats#dot), mis lisab asukohad |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` ja muud graafi muutvad programmid | Käivitage need enne teksti andmist dot-engine'ile või muutke graafi [koodis](/et/guide/build-a-graph) |
