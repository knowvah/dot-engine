---
description: Címkézzen fel egy élt, vagy csak a végeit
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Élek címkéi

Egy él [`label`](./labels#label) címkéje a közepe mellett van. Mindkét végén is lehet egy-egy.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

A dot helyet hagy a `label` címkének. A végeken lévő címkéknek és az
[`xlabel`](./label-position#xlabel) címkének nem hagy, ezért ezek eltakarhatnak más elemeket.

## headlabel és taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

A szöveg ott, ahol az él végződik, és ahol kezdődik. Legyen rövid.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance és labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

A végeken lévő címkéket mozgatják. A `labeldistance` azt adja meg, milyen messze vannak a
csúcstól: a `2` a szokásosnál kétszer messzebb. A `labelangle` az él vége körül forgatja el
őket, fokban, az óramutató járásával ellentétesen; a `0` a vonalon van.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Ha egy dot rajzon csak néhány élen állítja be ezeket, egy másik él címkéje levágódhat a rajz
szegélyénél. Ennek elkerülésére állítsa be őket minden élen. A Graphvizben ez nem történik
meg.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

A végeken lévő címkék betűtípusa. A középső `label` a
[`fontname`](./fonts#fontname), a `fontsize` és a `fontcolor` szerinti betűtípust tartja meg.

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

Engedi, hogy a címke más élek és csúcsok fölött legyen. A rajz így keskenyebb lehet.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Aláhúzza a címkét, és egy vonallal összeköti az élével, hogy egyértelmű legyen, melyik élhez
tartozik.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

A címkét az él mentén írja. Csak a `label` esetén működik, HTML-szerű címkéknél nem. A
Graphviz-dokumentáció nem említi.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
