---
description: Lisage silt servale või ainult selle otstele
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Servade sildid

Serva [`label`](./labels#label) on selle keskosa kõrval. Silt võib olla ka kummaski otsas.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot teeb ruumi atribuudile `label`. Ta ei tee ruumi otstes olevatele siltidele ega
atribuudile [`xlabel`](./label-position#xlabel), seega võivad need muid asju katta.

## headlabel ja taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Tekst seal, kus serv lõpeb ja kus see algab. Hoidke see lühike.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance ja labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Nihutavad otstes olevaid silte. `labeldistance` on see, kui kaugel need sõlmest on: `2` on
tavalisest kaks korda kaugemal. `labelangle` pöörab neid ümber serva otsa, kraadides
vastupäeva; `0` on joonel.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Kui ainult mõned dot-i joonise servad neid määravad, võib mõne teise serva silt joonise
ääres ära lõigatud saada. Selle vältimiseks määrake need kõigile servadele. Graphvizis seda
ei juhtu.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Otstes olevate siltide font. Keskel olev `label` säilitab fondi, mis tuleb atribuutidest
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

Laseb sildil lebada teiste servade ja sõlmede peal. Joonis võib siis olla kitsam.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Tõmbab sildile joone alla ja ühendab selle joonega oma servaga, nii et on selge, millisele
servale see kuulub.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Kirjutab sildi piki serva. See toimib ainult `label` puhul, mitte HTML-laadsete siltide
puhul. Graphvizi dokumentatsioon seda ei maini.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
