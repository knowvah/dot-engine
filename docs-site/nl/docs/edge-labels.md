---
description: Een label op een kant zetten, of alleen op zijn uiteinden
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kantlabels

Het [`label`](./labels#label) van een kant staat naast het midden ervan. Er kan er ook een
aan elk uiteinde staan.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot maakt ruimte voor `label`. Het maakt er geen voor de labels aan de uiteinden, en ook
niet voor een [`xlabel`](./label-position#xlabel), dus die kunnen andere dingen bedekken.

## headlabel en taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

De tekst waar de kant eindigt en waar hij begint. Houd hem kort.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance en labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Verplaatsen de labels aan de uiteinden. `labeldistance` is hoe ver ze van de knoop staan:
`2` is twee keer zo ver als gewoonlijk. `labelangle` draait ze om het uiteinde van de kant,
in graden tegen de klok in; `0` is op de lijn.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Als alleen enkele kanten van een dot-tekening deze instellen, kan een label van een andere
kant bij de rand van de tekening worden afgesneden. Stel ze voor alle kanten in om dat te
voorkomen. In Graphviz gebeurt dit niet.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Het lettertype van de labels aan de uiteinden. Het `label` in het midden behoudt dat van
[`fontname`](./fonts#fontname), `fontsize` en `fontcolor`.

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

Laat toe dat het label boven op andere kanten en knopen ligt. De tekening kan dan smaller
zijn.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Onderstreept het label en verbindt het met een lijn aan zijn kant, zodat duidelijk is bij
welke kant het hoort.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Schrijft het label langs de kant. Het werkt alleen voor `label`, en niet voor HTML-achtige
labels. De Graphviz-documentatie vermeldt het niet.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
