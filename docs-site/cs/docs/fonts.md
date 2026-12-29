---
description: Změňte písmo, jeho velikost a barvu
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Písma

Text je černý, vysoký 14 bodů a v písmu Times, pokud neřeknete jinak.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Graf, uzly a hrany se nastavují odděleně. Chcete-li všude jedno písmo, nastavte ho třikrát:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Chcete-li změnit jen část popisku, viz [text ve stylu HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Název písma. Písmo není součástí kresby: kdo se na ni dívá, musí to písmo mít, jinak uvidí
jiné. Pro seznam dejte mezi názvy čárky, jako v CSS. Použije se první, které je k dispozici.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` a `Oblique` za spojovníkem fungují u písem, která má každá tiskárna
PostScript: mimo jiné Times, Helvetica a Courier. Pro jiná písma použijte
[popisek ve stylu HTML](./html-text) s `<B>` nebo `<I>`.

Velikost uzlů se určuje podle šířky textu v daném písmu. Jak ji dot-engine měří, popisuje
[Měření textu](/cs/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Velikost v bodech. Uzly rostou s ní. Použijte 1 nebo více: Graphviz bere menší číslo jako 1
a dot-engine zatím ne.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Barva pouze textu. Použijte název, například `blue`, nebo kód, například `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Dvě hodnoty zde fungují jinak. `none` dá černý text, kdežto Graphviz nenakreslí vůbec žádný.
Seznam barev dá také černý text a varování.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Jak se do SVG zapisují názvy tří starých písem: Times, Helvetica a Courier. S `svg` se z
Helvetica stane `sans-Serif` a z Courier `monospace`. Bez toho, nebo s `ps` či `gd`, se
název zachová a přidá se obecný: `Helvetica,sans-Serif`. Ostatní písma se nemění.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Budete to potřebovat jen zřídka.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/fontname/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
