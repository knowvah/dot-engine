---
description: Zet een afbeelding in een knoop
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Afbeeldingen in knopen

Een knoop kan een afbeelding tonen, met of zonder tekst erbovenop.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

De waarde is het adres van de afbeelding, dat ongewijzigd in de SVG wordt geschreven. Twee
dingen om te weten wanneer u dot-engine op uw eigen pagina gebruikt:

- dot-engine opent de afbeelding niet, dus uw programma moet zeggen hoe groot ze is. Anders
  is er een waarschuwing, en geen afbeelding.
- Wie de SVG opent, moet dat adres kunnen bereiken.

De gids laat zien hoe u beide doet: [Afbeeldingen](/nl/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

De knoop groeit zodat de afbeelding past en houdt zijn vorm. Het label wordt over de
afbeelding getekend; `label=""` laat het weg. In een ronde knoop steken de hoeken van de
afbeelding uit. Records en punten tonen geen afbeelding.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Om de tekst naast de afbeelding te zetten, gebruikt u een tabel met een
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Wat er met de afbeelding gebeurt in een knoop die groter is. Standaard houdt ze haar
grootte. Met `true` groeit ze zo ver als kan zonder haar verhoudingen te veranderen.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Met `width`, `height` of `both` als waarde groeit alleen de ruimte voor de afbeelding: in de
breedte, in de hoogte, of in beide. Een SVG rekt een afbeelding niet uit, dus ze kan bovenaan of links in die ruimte
terechtkomen. Dat is ook in Graphviz zo. Gebruik `true`.

In een knoop met [`fixedsize=true`](./node-size#fixedsize) die te klein is, krimpt de
afbeelding altijd. Met `imagescale=true` wordt ze ook gecentreerd.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Waar de afbeelding komt in een knoop die groter is: `t`, `m` of `b` voor boven, midden of
onder, dan `l`, `c` of `r` voor links, centrum of rechts.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Samen met [`labelloc`](./label-position#labelloc) zet het de tekst onder de afbeelding:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Een lijst met mappen waarin Graphviz naar een afbeelding zoekt als `image` alleen de naam van
een bestand is, zonder `/`. dot-engine opent geen bestanden, dus dit doet hier niets: schrijf
het hele adres in `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile en custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

De oudere manier. `shapefile` maakt de afbeelding tot de vorm van de knoop: een rechthoek zo
groot als de afbeelding, wat `shape` ook zegt. Het wint ook van `image`.

Het doet dat door `shape=custom` in te stellen. Op zichzelf is die vorm een lege rechthoek,
en is er een waarschuwing.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Een vorm voor afbeeldingen in PostScript. Een SVG kan die niet tonen, dus er wordt niets
getekend waar de knoop is. Kanten gaan naar zijn middelpunt. In Graphviz eindigen ze bij zijn
rand.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
