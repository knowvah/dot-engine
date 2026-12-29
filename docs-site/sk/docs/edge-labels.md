---
description: Označte popiskom hranu alebo len jej konce
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky hrán

[`label`](./labels#label) hrany je vedľa jej stredu. Po jednom môže byť aj na každom
konci.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot robí miesto pre `label`. Nerobí ho pre popisky na koncoch ani pre
[`xlabel`](./label-position#xlabel), takže tie môžu zakrývať iné veci.

## headlabel a taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Text tam, kde hrana končí, a tam, kde začína. Nech je krátky.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance a labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Posúvajú popisky na koncoch. `labeldistance` je, ako ďaleko sú od uzla: `2` je dvakrát tak
ďaleko ako obvykle. `labelangle` ich otáča okolo konca hrany, v stupňoch proti smeru
hodinových ručičiek; `0` je na čiare.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Ak tieto atribúty nastavia len niektoré hrany kresby z dot, popisok inej hrany môže byť
odrezaný na ohraničení kresby. Aby ste tomu predišli, nastavte ich pre všetky hrany.
V Graphvize sa to nestáva.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Písmo popiskov na koncoch. `label` v strede si ponecháva písmo z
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

Dovolí, aby popisok ležal na iných hranách a uzloch. Kresba potom môže byť
užšia.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Podčiarkne popisok a spojí ho čiarou s jeho hranou, aby bolo jasné, ku ktorej hrane
patrí.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Píše popisok pozdĺž hrany. Funguje len pre `label`, a nie pre popisky v štýle HTML.
Dokumentácia Graphvizu ho nespomína.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
