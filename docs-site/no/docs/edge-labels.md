---
description: Sett etikett på en kant, eller bare på endene
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketter på kanter

[`label`](./labels#label) til en kant står ved siden av midten av den. Det kan også stå en i
hver ende.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot gir plass til `label`. Den gir ingen plass til etikettene i endene, og heller ikke til en
[`xlabel`](./label-position#xlabel), så disse kan dekke andre ting.

## headlabel og taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Teksten der kanten ender og der den starter. Hold den kort.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance og labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Flytter etikettene i endene. `labeldistance` er hvor langt de er fra noden: `2` er dobbelt så
langt som vanlig. `labelangle` dreier dem rundt enden av kanten, i grader mot klokken; `0` er på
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

Hvis bare noen kanter i en dot-tegning setter disse, kan en etikett til en annen kant bli kuttet
ved rammen rundt tegningen. Sett dem for alle kanter for å unngå det. I Graphviz skjer ikke dette.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Skrifttypen til etikettene i endene. `label` i midten beholder den fra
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

Lar etiketten ligge oppå andre kanter og noder. Tegningen kan da bli smalere.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Streker under etiketten og knytter den til kanten sin med en linje, slik at det er klart hvilken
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

Skriver etiketten langs kanten. Det virker bare for `label`, og ikke for HTML-lignende
etiketter. Graphviz-dokumentasjonen nevner den ikke.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
