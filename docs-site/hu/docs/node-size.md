---
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
description: Tegye a csúcsokat nagyobbá, kisebbé vagy mind egyformává
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Csúcsok mérete

A csúcs akkora, amekkorát a szövege igényel, de nem kisebb a `width` és a `height` értékénél. Ha
minden csúcsnak azonos méretet akar adni, állítsa ezeket olyan nagyra, hogy minden szöveg
elférjen.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

A méretek **hüvelykben** vannak, és egy hüvelyk 72 pont. Ez a csúcsokra érvényes; a klaszterek
néhány beállítása pontot használ.

## width és height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

A legkisebb hely, amelyet a csúcs elfoglal. Ha a szövegnek több kell, akkor is nő. Kis csúcshoz
vegye kicsire a szöveget is, vagy hagyja el a `label=""` beállítással.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

A kör, a négyzet és a többi szabályos alakzat mindkét irányban a kettő közül a nagyobbat
használja.

Klaszteren csak akkor számítanak, ha a klaszterben nincs semmi, az fdp motorban. Ott pontban
vannak megadva.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

`true` értékkel a csúcs pontosan akkora, amekkorára beállította, akkor is, ha a szöveg nem fér
el benne. Ilyenkor a szöveg kilóg, és figyelmeztetést kap.

`fixedsize=shape` értékkel a körvonal is pontosan akkora, de az elrendezés helyet hagy a
szövegnek. Használja hosszú nevű kis szimbólumokhoz. Nincs figyelmeztetés.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

A szöveg és a körvonal közötti hely. Egyetlen szám minden oldalra érvényes. Két szám esetén,
mint a `"0.5,0.1"`, az első a bal és a jobb, a második a felső és az alsó oldalé.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

A kisebb margó csak akkor látszik, ha a `width` és a `height` engedi, ezért állítja a `c` a
`width=0` értéket.

Máshol mást jelent, más mértékegységben:

- **Klaszteren:** a csúcsai és a szegélye közötti hely, pontban. Csak a dot és az fdp
  használja, és csak az első szám számít.
- **A gráfon:** üres hely a rajz körül, hüvelykben.

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/docs/attrs/fixedsize/)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
