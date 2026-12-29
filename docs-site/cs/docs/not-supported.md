---
description: Zjistěte, zda tu něco funguje a co použít místo toho
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Co není podporováno

dot-engine přijímá text v jazyce DOT a vrací vám text. To, co Graphviz dělá se soubory,
písmy a obrazovkami, je vynecháno záměrně. Každá část níže uvádí náhradu, pokud nějaká je.
Menší rozdíly jsou na stránce [Známé odchylky](/cs/divergences).

Používá-li graf atribut z této stránky, přesto se nakreslí. Atribut nemá žádný účinek.

## Výstupní formáty

Vyžádat si některý z nich je chyba. Formáty, které fungují, jsou na stránkách
[SVG](./svg), [Formáty dat](./formats) a [Obrázkové mapy](./image-maps).

### Obrázky složené z pixelů {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Nakreslete SVG a převeďte ho. V prohlížeči ho nakreslete na `<canvas>`; jinde použijte
nástroj, například `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Pro tisk a kreslicí programy {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Vytiskněte SVG z prohlížeče do PDF, nebo ho převeďte kreslicím programem.

```dot sample
digraph {
  a -> b
}
```

### Okna a terminály {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Tyto formáty zobrazují kresbu na obrazovce místo zápisu do souboru.

```dot sample
digraph {
  a -> b
}
```

### Jiné názvy textových formátů {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Ke každému existuje jiný formát, který dělá totéž nebo téměř totéž:

| Místo | Použijte |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` s [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` nebo `imap` |
| `svgz` | `svg`, komprimované pomocí gzip |
| `svg_inline` | `svg`, bez toho, co je před `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Atributy

### Stránky {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Pro tisk jedné kresby na několik listů papíru.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Chcete-li, aby se kresba vešla na stránku, použijte [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Text v JavaScriptu nemá kódování. Čtete-li soubor, který není v UTF-8, nejprve ho dekódujte,
například pomocí `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine nečte žádné soubory s písmy. Jak mu předat velikost vašich písem, říká
[Měření textu](/cs/guide/text-measurement).

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Nastavení pro jiný výstup a pro hledání chyb {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` je pro obrázky složené z pixelů. Ostatní dva ukazují vývojářům Graphvizu, co se
děje uvnitř.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz ho už také nemá a zapíše varování. Použijte [`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programy a knihovny

| V Graphvizu | Zde |
|---|---|
| Volby příkazu `dot` | [Migrace z příkazové řádky](/cs/guide/migrate-from-c-cli) |
| Okna pro prohlížení a úpravu grafů: `gvedit`, `dotty`, `smyrna` | [Hřiště](/cs/playground) kreslí, zatímco píšete |
| Pluginy pro rozvržení, výstup a obrázky | Žádné. [Obrázky](/cs/guide/images) a velikosti textu pocházejí z funkcí, které nastavíte |
| Knihovny C a knihovny pro Python, Perl, Tcl a další | [JavaScriptové API](/cs/guide/api) |
| `gvpack` pro spojování kreseb | [`pack`](./packing#pack) v jednom grafu |
| `nop` pro úpravu souboru DOT do úhledné podoby | Výstupní formát [`dot`](./formats#dot), který přidá pozice |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` a další programy, které mění graf | Spusťte je, než text předáte do dot-engine, nebo graf změňte [v kódu](/cs/guide/build-a-graph) |
