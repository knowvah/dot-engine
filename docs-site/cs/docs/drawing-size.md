---
description: Vměstnejte kresbu do daného prostoru
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Velikost kresby

Kresba je tak velká, jak rozvržení potřebuje. Na webové stránce bývá nejjednodušší ji tak
ponechat a velikost SVG nastavit v CSS: SVG lze měnit v měřítku.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Největší šířka a výška v palcích. Větší kresba se zmenší jako celek, i s textem. Jedno číslo
platí pro obě.

Menší kresba zůstane, jak je, pokud na konci není `!`. Pak roste, dokud nedosáhne jedné z obou
hodnot:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Výška dělená šířkou. Číslo posouvá uzly od sebe, dokud kresba nemá tento tvar. Samotné uzly
nerostou.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Jsou tu také některá slova, která potřebují [`size`](#size):

- **`fill`** posouvá uzly od sebe, dokud kresba nemá tvar `size`.
- **`expand`** to dělá jen tehdy, když je kresba menší než `size`, a vyplní ji. V dot to
  dot-engine zatím neumí; Graphviz ano.
- **`compress`** a **`auto`** jsou pro kresby větší než `size` a zřídka něco změní.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Zobrazí jen část kresby. Hodnota je `"width,height,zoom,centre"`. Šířka a výška jsou rozměry
výsledku v bodech. Střed je název uzlu v jednoduchých uvozovkách, nebo dvě čísla. Bez
posledních dvou se nepřibližuje a středem je střed kresby.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi a resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Dva názvy pro jednu věc: kolik pixelů má palec. S `144` je SVG dvakrát větší. Nastavíte-li oba,
platí `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Zaokrouhlí šířku a výšku každého uzlu nahoru na násobek tohoto čísla v palcích. Uzly
s popisky přibližně stejné délky pak mají stejnou velikost.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/ratio/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
