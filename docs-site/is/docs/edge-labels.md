---
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
description: Merktu legg, eða aðeins enda hans
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Merki á leggjum

[`label`](./labels#label) leggs er við hliðina á miðju hans. Einnig getur verið eitt við hvorn
enda.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot gerir pláss fyrir `label`. Það gerir ekkert fyrir merkin við endana, né fyrir
[`xlabel`](./label-position#xlabel), svo þau geta hulið annað.

## headlabel og taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Textinn þar sem leggurinn endar og þar sem hann byrjar. Hafðu hann stuttan.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance og labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Færa merkin við endana. `labeldistance` er hve langt þau eru frá hnútnum: `2` er tvöfalt lengra
en venjulega. `labelangle` snýr þeim um enda leggsins, í gráðum rangsælis; `0` er á línunni.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Ef aðeins sumir leggir í dot-teikningu stilla þessar eigindir getur merki annars leggs klippst
af við jaðar teikningarinnar. Stilltu þær fyrir alla leggi til að forðast það. Í Graphviz gerist
þetta ekki.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Letur merkjanna við endana. `label` í miðjunni heldur letrinu úr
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

Leyfir merkinu að liggja ofan á öðrum leggjum og hnútum. Teikningin getur þá orðið mjórri.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Undirstrikar merkið og tengir það við legginn sinn með línu, svo ljóst sé hvaða legg það
tilheyrir.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Skrifar merkið meðfram leggnum. Það virkar aðeins fyrir `label`, og ekki fyrir HTML-leg merki.
Skjölun Graphviz nefnir það ekki.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
