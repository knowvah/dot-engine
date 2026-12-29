---
description: Tegn fra venstre mod højre
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Retning

dot tegner oppefra og ned. Til lange navne, eller til trin i tid, er venstre mod højre ofte
bedre.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Det første bogstav er, hvor tegningen starter, og det andet, hvor den slutter: `T` er top,
`B` bund, `L` venstre og `R` højre.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Værd at vide:

- Den gælder for hele grafen. I et cluster gør den ingenting.
- Skriv bogstaverne stort. Enhver anden værdi tæller som `TB`, uden en advarsel.
- Med `LR` og `RL` går felterne i en [record](./records) oppefra og ned i stedet for fra
  venstre mod højre.
- En knudes bredde og højde forbliver, som de er, og det samme gør
  [siderne](./ports) `n`, `e`, `s` og `w`.
- [`nodesep`](./spacing#nodesep) er altid afstanden mellem knuder i samme rang, og
  [`ranksep`](./spacing#ranksep) afstanden mellem rangene.
