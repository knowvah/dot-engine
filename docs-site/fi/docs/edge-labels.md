---
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
description: Anna nimiö kaarelle tai vain sen päille
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kaarten nimiöt

Kaaren [`label`](./labels#label) on sen keskikohdan vieressä. Myös kummassakin päässä voi olla
sellainen.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot tekee tilaa attribuutille `label`. Se ei tee tilaa päiden nimiöille eikä
[`xlabel`](./label-position#xlabel)-nimiölle, joten ne voivat peittää muita asioita.

## headlabel ja taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Teksti siellä, mihin kaari päättyy, ja siellä, mistä se alkaa. Pidä se lyhyenä.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance ja labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Siirtävät päiden nimiöitä. `labeldistance` on se, kuinka kaukana ne ovat solmusta: `2` on
kaksi kertaa tavallisen verran. `labelangle` kääntää niitä kaaren pään ympäri, asteina
vastapäivään; `0` on viivalla.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Jos vain jotkin dot-piirroksen kaaret asettavat nämä, toisen kaaren nimiö voi leikkautua
piirroksen reunasta. Vältä se asettamalla ne kaikille kaarille. Graphvizissä näin ei käy.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Päiden nimiöiden fontti. Keskellä oleva `label` pitää fontin, joka tulee attribuuteista
[`fontname`](./fonts#fontname), `fontsize` ja `fontcolor`.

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

Antaa nimiön olla muiden kaarten ja solmujen päällä. Piirros voi silloin olla kapeampi.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Alleviivaa nimiön ja yhdistää sen viivalla kaareensa, jotta on selvää, mille kaarelle se
kuuluu.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Kirjoittaa nimiön kaaren suuntaisesti. Se toimii vain attribuutille `label`, eikä
HTML-tyylisille nimiöille. Graphvizin dokumentaatio ei mainitse sitä.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
