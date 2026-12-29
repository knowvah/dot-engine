---
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
description: Fínstilltu lagskipta teikningu
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: stig

dot setur hnútana á stig þannig að leggirnir vísi í sömu átt. Það vinnur í fjórum skrefum:
finnur [þrep](./ranks) hvers hnúts, finnur [röðina](./node-order) innan hvers þreps, ákveður
staðsetningarnar og teiknar leggina.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Það sem þú vilt fyrst breyta er á þessum síðum: [Stefna](./direction), [Þrep](./ranks),
[Bil](./spacing) og [Hvernig leggir liggja](./routing). Stillingarnar hér fyrir neðan segja hve
mikið dot leggur á sig. Þú þarft sjaldan á þeim að halda.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Hve lengi dot leitar að röð með fáum skurðpunktum. Með `2` reynir það tvöfalt lengur, og með
lágri tölu hættir það snemma:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot raðar fyrst hnútunum í hverjum klasa og fer svo einu sinni enn yfir allt grafið. Með `false`
sleppir það seinni hlutanum.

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

dot bætir þrepin og staðsetningarnar í litlum skrefum. Þetta er hve marga möguleika það ber
saman fyrir hvert skref. Hærri tala getur gefið styttri leggi, og tekur lengri tíma.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit og nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Mesti fjöldi skrefa, á hvern hnút grafsins: `nslimit` fyrir staðsetningarnar, `nslimit1` fyrir
þrepin. Sjálfgefið eru engin mörk. Settu mörk ef mjög stórt graf tekur of langan tíma.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Stoppar eftir skref: `1` eftir þrepin, `2` eftir röðina, `3` eftir staðsetningarnar. Þetta er
fyrir fólk sem vill sjá hvernig dot virkar. Með `1` og `2` liggja allir hnútar á sama punkti;
með `3` vantar aðeins leggina.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Lesa meira

Aðferðinni er lýst í
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
