---
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
description: Tegyen képet egy csúcsba
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Képek csúcsokban

A csúcs megjeleníthet egy képet, rajta szöveggel vagy anélkül.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Az érték a kép címe, amely változtatás nélkül kerül az SVG-be. Két dolgot érdemes tudni, amikor
a dot-engine-t a saját oldalán használja:

- A dot-engine nem nyitja meg a képet, ezért a programjának kell megmondania, mekkora. Különben
  figyelmeztetést kap, és nem jelenik meg kép.
- Aki megnyitja az SVG-t, annak el kell tudnia érni azt a címet.

Az útmutató megmutatja, hogyan kell mindkettőt megtenni: [Képek](/hu/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

A csúcs akkorára nő, hogy a kép elférjen benne, és megtartja az alakzatát. A címke a kép fölé
rajzolódik; a `label=""` elhagyja. Kerek csúcsban a kép sarkai kilógnak. A rekordok és a pontok
nem mutatnak képet.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Ha a szöveget a kép mellé akarja tenni, használjon táblázatot egy
[`IMG`](./html-table-looks#img) elemmel.

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Mi történik a képpel a nála nagyobb csúcsban. Alapértelmezés szerint megtartja a méretét. `true`
értékkel addig nő, ameddig az arányai megváltoztatása nélkül tud.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

A `width`, a `height` és a `both` csak a képnek szánt helyet változtatja meg, egy irányban vagy
mindkettőben. Az SVG nem nyújtja meg a képet, ezért az a hely tetejére vagy bal szélére
kerülhet. Ez a Graphvizben is így van. Használja a `true` értéket.

Egy túl kicsi, [`fixedsize=true`](./node-size#fixedsize) beállítású csúcsban a kép mindig
lekicsinyedik. `imagescale=true` mellett középre is kerül.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Hova kerül a kép a nála nagyobb csúcsban: először `t`, `m` vagy `b` (fent, középen vagy lent),
majd `l`, `c` vagy `r` (balra, középre vagy jobbra).

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

A [`labelloc`](./label-position#labelloc) attribútummal együtt a szöveget a kép alá teszi:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

A Graphvizben azok a könyvtárak, amelyekben a képeket keresi. A dot-engine nem nyit meg fájlt,
ezért ez hatástalan: a teljes címet írja az `image` attribútumba. A Graphvizben az `image` ekkor
tartalmazhatja csupán egy fájl nevét, `/` nélkül.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile és custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

A régebbi módszer. A `shapefile` a képet teszi a csúcs alakzatává: akkora téglalap, amekkora a
kép, bármit mond is a `shape`. Az `image` attribútummal szemben is elsőbbséget élvez.

Ezt úgy éri el, hogy a `shape=custom` értéket állítja be. Önmagában ez az alakzat egy üres
téglalap, és figyelmeztetést kap.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

PostScript formátumú képekhez való alakzat. Az SVG nem tudja megjeleníteni őket, ezért a csúcs
helyén semmi sem rajzolódik ki. Az élek a közepéig vezetnek. A Graphvizben a szegélyénél érnek
véget.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
