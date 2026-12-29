---
description: Sätt en etikett på en kant, eller bara vid dess ändar
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketter på kanter

Kantens [`label`](./labels#label) står bredvid dess mitt. Det kan också finnas en i varje ände.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot gör plats för `label`. Den gör ingen plats för etiketterna vid ändarna, och inte heller för
en [`xlabel`](./label-position#xlabel), så dessa kan täcka andra saker.

## headlabel och taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Texten där kanten slutar och där den börjar. Håll den kort.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance och labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Flyttar etiketterna vid ändarna. `labeldistance` är hur långt de är från noden: `2` är dubbelt
så långt som vanligt. `labelangle` vrider dem runt kantens ände, i grader moturs; `0` är på
linjen.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Om bara några kanter i en dot-ritning anger dessa kan etiketten på en annan kant skäras av vid
ritningens yttre gräns. Ange dem för alla kanter för att undvika det. I Graphviz händer inte detta.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Typsnittet för etiketterna vid ändarna. `label` i mitten behåller det från
[`fontname`](./fonts#fontname), `fontsize` och `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Låter etiketten ligga ovanpå andra kanter och noder. Ritningen kan då bli smalare.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Stryker under etiketten och förbinder den med dess kant med en linje, så att det är tydligt
vilken kant den hör till.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Skriver etiketten längs kanten. Det fungerar bara för `label`, och inte för HTML-liknande
etiketter. Graphviz-dokumentationen nämner det inte.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
