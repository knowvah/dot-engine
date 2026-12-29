---
description: Häälestage kihilist joonist
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: tasandid

dot paneb sõlmed tasanditele, nii et servad on suunatud samale poole. Ta töötab neljas
sammus: leiab iga sõlme [astme](./ranks), leiab [järjekorra](./node-order) igas astmes,
määrab asukohad ja joonistab servad.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

See, mida soovite kõigepealt muuta, on nendel lehtedel: [Suund](./direction),
[Astmed](./ranks), [Vahed](./spacing) ja [servade kulgemine](./routing). Allpool olevad
seaded ütlevad, kui kõvasti dot pingutab. Neid on harva vaja.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Kui kaua dot otsib järjekorda, milles on vähe ristumisi. Väärtusega `2` püüab ta kaks korda
kauem ja väikese arvuga lõpetab varakult:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot järjestab kõigepealt iga klastri sõlmed ja käib seejärel veel kord üle kogu graafi.
Väärtusega `false` jätab ta teise osa ära.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot parandab astmeid ja asukohti väikeste sammudega. Nii mitut võimalust ta enne iga
sammu võrdleb. Suurem arv võib anda lühemad servad ja võtab rohkem aega.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit ja nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Suurim sammude arv graafi iga sõlme kohta: `nslimit` asukohtade jaoks, `nslimit1` astmete
jaoks. Vaikimisi piirangut ei ole. Määrake see, kui väga suur graaf võtab liiga kaua aega.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Peatub pärast sammu: `1` pärast astmeid, `2` pärast järjekorda, `3` pärast asukohti. See on
inimestele, kes tahavad näha, kuidas dot töötab. Väärtustega `1` ja `2` asuvad kõik sõlmed
ühes punktis; väärtusega `3` puuduvad ainult servad.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Loe lisaks

Meetodit kirjeldab artikkel
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
