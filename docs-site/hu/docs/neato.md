---
description: Hangolja egy hálózat rajzát
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: rugók

A neato minden csúcspárt úgy kezel, mintha rugó lenne közöttük. Minél több él van két csúcs
között, annál hosszabb a rugójuk. Ezután azt a rajzot keresi, amelyben a rugók a legkevésbé
feszülnek.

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

A csúcsok egymáson fekhetnek. Ennek megakadályozásához állítsa be az
[`overlap=false`](./overlap) értéket. Azt, hogy egy él milyen hosszú legyen, a
[`len`](./edge-length#len) attribútummal állíthatja be.

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Hogyan keresi a legjobb rajzot.

- A **`major`** a szokásos módszer.
- A **`KK`** egy régebbi, lassabb módszer. A `Damping` csak itt működik.
- Az **`sgd`** egy újabb módszer.
- A **`hier`** hatására az élek többé-kevésbé lefelé mutatnak, mint a dot motorban.
- Az **`ipsep`** a [`diredgeconstraints`](#diredgeconstraints) attribútumhoz való, és az
  `overlap=ipsep` értékkel a csúcsokat is távol tudja tartani egymástól.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Az ismeretlen érték figyelmeztetést ad, és `major` értéknek számít. A nagybetűk számítanak:
`KK`, nem `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Hogyan állapítja meg két csúcs távolságát.

- **`shortpath`**: az éleken át vezető legrövidebb út mentén.
- **`circuit`**: ha két csúcs között több út van, közelebb kerülnek egymáshoz, mint az
  elektromos ellenállásnál.
- **`subset`**: hosszabbak az élek azok között a csúcsok között, amelyeknek sok szomszédjuk
  van, de kevés a közös.
- **`mds`**: az Ön által megadott `len` értéket veszi valódi távolságnak. Minden élnek legyen
  ilyenje.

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

A `2` értékkel a rövid távolságok fontosabbak, mint a hosszúak. Az `1` értékkel a különbség
kisebb. Más számok figyelmeztetést adnak.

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

A `mode=ipsep` beállítással működik. A `diredgeconstraints=true` beállítással az élek lefelé
mutatnak. A `diredgeconstraints=hier` beállítással a csúcsok szintekre is kerülnek. A
dot-engine-ben ez az érték egy csúcsot néhány ponttal máshová tehet, mint ahol a Graphvizben
van.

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

Két szint legkisebb távolsága a `mode=hier` értékhez és a `diredgeconstraints`
attribútumhoz, hüvelykben.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Mikor álljon meg legkésőbb. Egy kis szám megmutatja, hogyan alakul ki a rajz:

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

Megáll, ha egy lépés ennél kisebb változást okoz. A nagyobb szám gyorsabb és kevésbé
pontos.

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

Mennyit mozdul egy csúcs minden lépésben. Csak `mode=KK` esetén.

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

Az élekkel össze nem kötött csúcsok távolsága, hüvelykben. Csak `mode=KK` esetén. A többi mód
[szorosan elhelyezi](./packing) a gráf részeit, bármit mond is ez.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## További információ

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), a `mode=major` értékhez
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), a `mode=KK` értékhez

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attrs/model/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
