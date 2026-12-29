---
description: Vtesnajte kresbu do priestoru
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Veľkosť kresby

Kresba je taká veľká, ako rozloženie potrebuje. Na webovej stránke je často najjednoduchšie
nechať to tak a veľkosť SVG nastaviť v CSS: SVG sa dá škálovať.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Najväčšia šírka a výška, v palcoch. Väčšia kresba sa zmenší ako celok, aj so svojím textom.
Jedno číslo platí pre oboje.

Menšia kresba zostáva taká, aká je, ak na konci nie je `!`. Potom rastie, kým nedosiahne
jeden z týchto dvoch rozmerov:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Výška vydelená šírkou. Číslo odsúva uzly od seba, kým kresba nemá tento tvar. Samotné uzly
nerastú.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Sú tu aj niektoré slová, ktoré potrebujú [`size`](#size):

- **`fill`** odsúva uzly od seba, kým kresba nemá tvar daný atribútom `size`.
- **`expand`** to robí len vtedy, keď je kresba menšia ako `size`, a vyplní ho.
  V dot to dot-engine zatiaľ nerobí; Graphviz áno.
- **`compress`** a **`auto`** sú pre kresby väčšie ako `size` a zriedka niečo
  zmenia.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Ukazuje len časť kresby. Hodnota je `"width,height,zoom,centre"`. Šírka a výška sú rozmery
výsledku, v bodoch. Stred je názov uzla v jednoduchých úvodzovkách alebo dve čísla. Bez
posledných dvoch sa nepribližuje a stredom je stred kresby.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi a resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Dva názvy pre jednu vec: koľko pixelov má palec. S `144` je SVG dvakrát také veľké. Ak
nastavíte oboje, platí `dpi`.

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

Zaokrúhli šírku a výšku každého uzla nahor na násobok tohto čísla, v palcoch. Uzly
s približne rovnako dlhými popiskami potom majú rovnakú veľkosť.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/ratio/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
