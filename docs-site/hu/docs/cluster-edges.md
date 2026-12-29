---
description: Végződjön egy él egy klaszter szegélyénél
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Élek klaszterekhez

Egy él mindig két csúcsot köt össze. Hogy úgy látsszon, mintha két klasztert kötne össze,
rajzolja mindkettőben egy-egy csúcs közé, és hagyja, hogy a dot a szegélyeknél levágja.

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

Három dolog kell hozzá:

1. `compound=true` a gráfon.
2. Egy él két valódi csúcs között, klaszterenként egy.
3. `lhead`, `ltail` vagy mindkettő ezen az élen, a klaszter **nevével**. A név itt
   `cluster_bank`; a `Bank` csak a címkéje.

Ezt csak a dot motor tudja. A többi a csúcsig rajzolja az élt.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Az egész gráfra bekapcsolja a levágást. Nélküle az `lhead` és az `ltail` nem csinál semmit,
és figyelmeztetés sincs. Vegye ki ebből a példából az első sort, és látni fogja, hogy az él
egészen a `b` csúcsig fut.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

A klaszter, ahol az él végződik. A nyílhegy annak szegélyére kerül. Az él fejénél lévő
csúcsnak abban a klaszterben kell lennie, a faroknál lévőnek pedig nem szabad benne lennie.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Ha a név hibás, vagy a csúcs nincs a klaszterben, a dot a csúcsig rajzolja az élt, és
figyelmeztetést ír ki.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

A klaszter, ahol az él kezdődik. Az él faránál lévő csúcsnak abban a klaszterben kell lennie,
a fejnél lévőnek pedig nem szabad benne lennie.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Irányítatlan gráfban a farok az elsőként írt csúcs: az `a -- b` élben ez az `a`.

## Gondosan válassza ki a csúcsot

Az él előbb a két csúcs között kap elrendezést, és utána vágják le. Ezért az Ön által
választott csúcs dönti el, hol éri el az él a szegélyt. Széles klaszterben egy középen lévőt
válasszon. Itt mindkét él ugyanannál a klaszternél végződik, de más helyen.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attrs/compound/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
