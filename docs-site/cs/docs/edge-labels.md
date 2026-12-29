---
description: Popište hranu, nebo jen její konce
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky hran

Atribut [`label`](./labels#label) hrany je vedle jejího středu. Po jednom může být také na
každém konci.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot dělá místo pro `label`. Nedělá ho pro popisky na koncích ani pro
[`xlabel`](./label-position#xlabel), takže ty mohou zakrývat jiné věci.

## headlabel a taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Text tam, kde hrana končí, a tam, kde začíná. Pište ho krátký.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance a labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Posouvají popisky na koncích. `labeldistance` udává, jak daleko jsou od uzlu: `2` je dvakrát
dál než obvykle. `labelangle` je otáčí kolem konce hrany, ve stupních proti směru hodinových
ručiček; `0` je na čáře.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Pokud je v kresbě z dot nastaví jen některé hrany, může být popisek jiné hrany uříznut na
okraji kresby. Abyste tomu předešli, nastavte je pro všechny hrany. V Graphvizu se to neděje.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Písmo popisků na koncích. `label` uprostřed si ponechá písmo z atributů
[`fontname`](./fonts#fontname), `fontsize` a `fontcolor`.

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

Dovolí popisku ležet na jiných hranách a uzlech. Kresba pak může být užší.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Podtrhne popisek a spojí ho čarou s jeho hranou, aby bylo jasné, ke které hraně patří.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Píše popisek podél hrany. Funguje jen pro `label`, a ne pro popisky ve stylu HTML. Dokumentace
Graphvizu ho nezmiňuje.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
