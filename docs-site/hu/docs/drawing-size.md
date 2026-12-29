---
description: Illessze a rajzot egy adott helyre
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# A rajz mérete

A rajz akkora, amekkorát az elrendezés igényel. Weboldalon sokszor az a legkönnyebb, ha így
hagyja, és az SVG méretét CSS-ben állítja be: az SVG méretezhető.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

A legnagyobb szélesség és magasság, hüvelykben. Az ennél nagyobb rajz egészében kisebb lesz, a
szövegével együtt. Egy szám mindkettőre érvényes.

A kisebb rajz olyan marad, amilyen, hacsak nem áll `!` a végén. Ekkor addig nő, amíg el nem
éri a kettő egyikét:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

A magasság osztva a szélességgel. Egy szám széttolja a csúcsokat, amíg a rajz fel nem veszi
ezt az alakot. Maguk a csúcsok nem nőnek.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Van néhány szó is, amelyekhez [`size`](#size) kell:

- A **`fill`** széttolja a csúcsokat, amíg a rajz fel nem veszi a `size` alakját.
- Az **`expand`** ezt csak akkor teszi meg, ha a rajz kisebb a `size` értéknél, és kitölti
  azt. A dot motorban a dot-engine ezt még nem teszi meg; a Graphviz igen.
- A **`compress`** és az **`auto`** a `size` értéknél nagyobb rajzokhoz való, és ritkán
  változtat bármit.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

A rajznak csak egy részét mutatja. Az érték `"width,height,zoom,centre"`. A szélesség és a
magasság az eredményé, pontban. A középpont egy csúcs neve aposztrófok között, vagy két szám.
Az utolsó kettő nélkül nincs nagyítás, és a középpont a rajzé.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi és resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Egy dolog két neve: hány képpont van egy hüvelykben. A `144` értékkel az SVG kétszer akkora.
Ha mindkettőt beállítja, a `dpi` számít.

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

Minden csúcs szélességét és magasságát felkerekíti ennek a számnak a többszörösére,
hüvelykben. A körülbelül egyforma hosszú címkéjű csúcsok így egyforma méretűek lesznek.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attrs/ratio/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
