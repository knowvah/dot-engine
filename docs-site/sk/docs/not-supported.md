---
description: Zistite, či tu niečo funguje, a čo použiť namiesto toho
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Čo nie je podporované

dot-engine prijíma text DOT a vracia vám text. To, čo Graphviz robí so súbormi, písmami
a obrazovkami, je zámerne vynechané. Každá časť nižšie uvádza náhradu, ak nejaká existuje.
Menšie rozdiely sú na stránke
[Známe odchýlky](/sk/divergences).

Ak graf používa atribút z tejto stránky, aj tak sa nakreslí. Atribút nemá žiadny účinok.

## Výstupné formáty

Vyžiadanie niektorého z nich je chyba. Formáty, ktoré fungujú, sú na stránkach
[SVG](./svg), [Formáty údajov](./formats) a [Obrázkové mapy](./image-maps).

### Obrázky zložené z pixelov {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Nakreslite SVG a skonvertujte ho. V prehliadači ho nakreslite na `<canvas>`; inde použite
nástroj ako `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Pre tlač a kresliace programy {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Vytlačte SVG z prehliadača do PDF alebo ho skonvertujte kresliacim programom.

```dot sample
digraph {
  a -> b
}
```

### Okná a terminály {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Tieto formáty kresbu zobrazia na obrazovke namiesto zapísania súboru.

```dot sample
digraph {
  a -> b
}
```

### Iné názvy pre textové formáty {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Ku každému existuje iný formát, ktorý robí to isté alebo takmer to isté:

| Namiesto | Použite |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` s [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` alebo `imap` |
| `svgz` | `svg`, komprimovaný pomocou gzip |
| `svg_inline` | `svg`, bez toho, čo je pred `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Atribúty

### Strany {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Na tlač jednej kresby na viacero listov papiera.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Ak chcete, aby sa kresba zmestila na stranu, použite [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Text v JavaScripte nemá kódovanie. Ak čítate súbor, ktorý nie je v UTF-8, najprv ho dekódujte,
napríklad pomocou `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine nečíta žiadne súbory písem. Stránka [Meranie textu](/sk/guide/text-measurement)
hovorí, ako mu dodať rozmery vašich písem.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Nastavenia pre iný výstup a na hľadanie chýb {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` je pre obrázky zložené z pixelov. Ostatné dva ukazujú vývojárom Graphvizu, čo sa
deje vnútri.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Ani Graphviz ho už nemá a vypíše varovanie. Použite
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programy a knižnice

| V Graphvize | Tu |
|---|---|
| Voľby príkazu `dot` | [Z nástroja dot v C](/sk/guide/migrate-from-c-cli) |
| Okná na prezeranie a úpravu grafov: `gvedit`, `dotty`, `smyrna` | [Ihrisko](/sk/playground) kreslí, kým píšete |
| Pluginy pre rozloženia, výstup a obrázky | Žiadne. [Obrázky](/sk/guide/images) a veľkosti textu pochádzajú z funkcií, ktoré nastavíte |
| Knižnice pre C a tie pre Python, Perl, Tcl a iné | [JavaScriptové API](/sk/guide/api) |
| `gvpack` na spájanie kresieb | [`pack`](./packing#pack) v jednom grafe |
| `nop` na upratanie súboru DOT | Výstupný formát [`dot`](./formats#dot), ktorý pridáva pozície |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` a ďalšie programy, ktoré menia graf | Spustite ich skôr, než text odovzdáte dot-engine, alebo graf zmeňte [v kóde](/sk/guide/build-a-graph) |
