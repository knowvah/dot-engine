---
description: Nakreslite sieť, ktorá má klastre
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: pružiny s klastrami

fdp priťahuje uzly pozdĺž hrán a všetky ostatné odtláča od seba. Z modulov pre siete je
jediný, ktorý drží [klastre](./clusters) pohromade.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Uzly sa neprekrývajú. V fdp môže hrana tiež
[končiť v klastri](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Dĺžka, ktorú má mať hrana, v palcoch, ak nemá vlastný
[`len`](./edge-length#len). Väčšie `K` tiež odtláča všetky uzly ďalej od seba, takže sa
predlžujú aj ostatné hrany. Platí pre celý graf; v klastri nerobí nič.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Ako ďaleko sa uzol môže posunúť v prvom kroku. S každým krokom je to menej, ako keď niečo
chladne. Ak kresba vyzerá zamotane, skúste väčšie číslo.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), počet krokov, funguje aj v fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Pevne určí rámček klastra: ľavý, dolný, pravý a horný okraj, v bodoch.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Viac informácií

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
