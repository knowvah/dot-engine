---
description: Sæt etiket på en kant, eller kun på dens ender
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketter på kanter

En kants [`label`](./labels#label) står ved siden af midten af den. Der kan også være en i hver
ende.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot gør plads til `label`. Det gør ingen plads til etiketterne i enderne og heller ikke til en
[`xlabel`](./label-position#xlabel), så de kan dække andre ting.

## headlabel og taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Teksten, hvor kanten slutter, og hvor den starter. Hold den kort.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance og labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Flytter etiketterne i enderne. `labeldistance` er, hvor langt de er fra knuden: `2` er dobbelt
så langt som normalt. `labelangle` drejer dem omkring kantens ende, i grader mod uret; `0` er
på linjen.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Hvis kun nogle kanter i en dot-tegning sætter disse, kan en etiket på en anden kant blive
skåret af ved tegningens rand. Sæt dem på alle kanter for at undgå det. I Graphviz sker det
ikke.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Skrifttypen på etiketterne i enderne. `label` i midten beholder den fra
[`fontname`](./fonts#fontname), `fontsize` og `fontcolor`.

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

Lader etiketten ligge oven på andre kanter og knuder. Tegningen kan så blive smallere.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Understreger etiketten og forbinder den med dens kant med en linje, så det er tydeligt, hvilken
kant den hører til.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Skriver etiketten langs kanten. Den virker kun for `label` og ikke for HTML-lignende etiketter.
Graphviz-dokumentationen nævner den ikke.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
