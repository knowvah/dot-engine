---
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
description: Láttu legg enda við jaðar klasa
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Leggir að klösum

Leggur tengir alltaf tvo hnúta. Til að láta hann líta út eins og hann tengi tvo klasa skaltu
teikna hann milli hnúts í hvorum og láta dot klippa hann af við jaðrana.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Þrennt þarf til:

1. `compound=true` á grafinu.
2. Legg milli tveggja raunverulegra hnúta, eins í hvorum klasa.
3. `lhead`, `ltail` eða bæði á þeim legg, með **nafni** klasans. Nafnið hér er `cluster_bank`;
   `Banki` er aðeins merkið hans.

Aðeins vélin dot gerir þetta. Hinar teikna legginn alla leið að hnútnum.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Kveikir á klippingunni fyrir allt grafið. Án þess gera `lhead` og `ltail` ekkert, og engin
viðvörun kemur. Taktu fyrstu línuna úr þessu dæmi til að sjá legginn halda áfram að `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Klasinn þar sem leggurinn endar. Örvaroddurinn færist á jaðar hans. Hnúturinn við haus leggsins
verður að vera í þeim klasa, og hnúturinn við halann má ekki vera í honum.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Ef nafnið er rangt, eða hnúturinn er ekki í klasanum, teiknar dot legginn alla leið að hnútnum
og skrifar viðvörun.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Klasinn þar sem leggurinn byrjar. Hnúturinn við hala leggsins verður að vera í þeim klasa, og
hnúturinn við hausinn má ekki vera í honum.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Í óstefndu grafi er halinn sá hnútur sem þú skrifar á undan: í `a -- b` er það `a`.

## Veldu hnútinn af kostgæfni

Fyrst er uppsetning leggsins reiknuð milli hnútanna tveggja, og svo er hann klipptur. Hnúturinn
sem þú velur ræður því hvar leggurinn mætir jaðrinum. Í breiðum klasa skaltu taka einn í
miðjunni. Hér enda báðir leggirnir við sama klasa, en á ólíkum stöðum.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/compound/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
