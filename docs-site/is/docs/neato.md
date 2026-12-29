---
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
description: Fínstilltu teikningu af tengslaneti
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: gormar

neato fer með öll pör hnúta eins og gormur væri á milli þeirra. Því fleiri leggir sem eru milli
tveggja hnúta, því lengri er gormurinn þeirra. Svo leitar það að teikningunni þar sem minnst
spenna er á gormunum.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Hnútar geta legið hver ofan á öðrum. Til að koma í veg fyrir það skaltu stilla
[`overlap=false`](./overlap). Hve langur leggur á að vera er stillt með
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Hvernig það leitar að bestu teikningunni.

- **`major`** er venjulega leiðin.
- **`KK`** er eldri leið, og hægari. `Damping` virkar aðeins hér.
- **`sgd`** er nýrri leið.
- **`hier`** lætur leggina vísa niður, nokkurn veginn, eins og dot gerir.
- **`ipsep`** er fyrir [`diredgeconstraints`](#diredgeconstraints), og getur líka haldið hnútum
  aðskildum, með `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Óþekkt gildi gefur viðvörun og telst vera `major`. Hástafir skipta máli: það er `KK`, ekki `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Hvernig það finnur fjarlægðina milli tveggja hnúta.

- **`shortpath`**: eftir stystu leiðinni um leggina.
- **`circuit`**: fleiri leiðir milli tveggja hnúta færa þá nær hvor öðrum, eins og með
  rafviðnám.
- **`subset`**: leggir eru lengri milli hnúta sem eiga marga nágranna, og fáa þeirra
  sameiginlega.
- **`mds`**: tekur `len` frá þér sem raunverulegu fjarlægðina. Hver leggur ætti að hafa slíka.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Með `2` vega stuttar fjarlægðir þyngra en langar. Með `1` er munurinn minni. Aðrar tölur gefa
viðvörun.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Virkar með `mode=ipsep`. Með `diredgeconstraints=true` vísa leggir niður. Með
`diredgeconstraints=hier` eru hnútar líka settir á stig. Í dot-engine getur það gildi sett
hnút nokkra punkta frá þeim stað þar sem Graphviz hefur hann.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

Minnsta fjarlægð milli tveggja stiga, fyrir `mode=hier` og fyrir `diredgeconstraints`, í
tommum.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Hvenær á að hætta, í síðasta lagi. Lág tala sýnir hvernig teikningin verður til:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Hættir þegar skref breytir minna en þessu. Hærri tala er hraðari og ónákvæmari.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Hve langt hnútur færist í hverju skrefi. Aðeins fyrir `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

Fjarlægðin milli hnúta sem engir leggir tengja, í tommum. Aðeins fyrir `mode=KK`. Hinir
hættirnir [raða hlutum grafsins saman](./packing), hvað sem þessi eigind segir.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Lesa meira

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), fyrir `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), fyrir `mode=KK`

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/model/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
