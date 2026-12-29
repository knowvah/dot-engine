---
description: Rysuj od lewej do prawej
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kierunek

dot rysuje od góry do dołu. Przy długich nazwach albo krokach w czasie często lepiej jest od
lewej do prawej.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Pierwsza litera to miejsce, gdzie rysunek się zaczyna, a druga, gdzie się kończy: `T` to góra,
`B` dół, `L` lewa strona, a `R` prawa.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Co warto wiedzieć:

- Dotyczy całego grafu. W klastrze nic nie robi.
- Pisz te litery jako wielkie. Każda inna wartość liczy się jako `TB`, bez ostrzeżenia.
- Z `LR` i `RL` pola [rekordu](./records) idą od góry do dołu zamiast od lewej do prawej.
- Szerokość i wysokość węzła pozostają bez zmian, podobnie jak [strony](./ports) `n`, `e`, `s`
  i `w`.
- [`nodesep`](./spacing#nodesep) to zawsze odstęp między węzłami tej samej rangi,
  a [`ranksep`](./spacing#ranksep) to odstęp między rangami.
