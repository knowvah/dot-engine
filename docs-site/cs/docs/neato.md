---
description: Vylaďte kresbu sítě
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: pružiny

neato zachází s každou dvojicí uzlů, jako by mezi nimi byla pružina. Čím víc hran leží mezi
dvěma uzly, tím delší je jejich pružina. Potom hledá kresbu, ve které jsou pružiny nejméně
napnuté.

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

Uzly mohou ležet na sobě. Chcete-li tomu zabránit, nastavte [`overlap=false`](./overlap). Jak
dlouhá má být hrana, se nastavuje atributem [`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Jak se hledá nejlepší kresba.

- **`major`** je obvyklý způsob.
- **`KK`** je starší a pomalejší způsob. `Damping` funguje jen zde.
- **`sgd`** je novější způsob.
- **`hier`** nechá hrany víceméně směřovat dolů, jako to dělá dot.
- **`ipsep`** je pro [`diredgeconstraints`](#diredgeconstraints) a umí také držet uzly od sebe,
  s `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Neznámá hodnota vyvolá varování a platí jako `major`. Na velikosti písmen záleží: je to `KK`,
ne `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Jak se zjišťuje vzdálenost mezi dvěma uzly.

- **`shortpath`**: po nejkratší cestě přes hrany.
- **`circuit`**: více cest mezi dvěma uzly je přibližuje k sobě, jako u elektrického odporu.
- **`subset`**: hrany jsou delší mezi uzly, které mají mnoho sousedů a málo z nich
  společných.
- **`mds`**: bere váš `len` jako skutečnou vzdálenost. Měla by ho mít každá hrana.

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

S `2` mají krátké vzdálenosti větší váhu než dlouhé. S `1` je rozdíl menší. Jiná čísla
vyvolají varování.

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

Funguje s `mode=ipsep`. S `diredgeconstraints=true` hrany směřují dolů. S
`diredgeconstraints=hier` se uzly navíc umisťují na úrovně. V dot-engine může tato hodnota
umístit uzel o několik bodů jinam, než kde ho má Graphviz.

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

Nejmenší vzdálenost mezi dvěma úrovněmi, pro `mode=hier` a pro `diredgeconstraints`,
v palcích.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Kdy nejpozději skončit. Malé číslo ukazuje, jak kresba vzniká:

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

Skončí, když krok udělá menší rozdíl, než je tato hodnota. Větší číslo je rychlejší a méně
přesné.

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

Jak daleko se uzel posune v každém kroku. Jen pro `mode=KK`.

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

Vzdálenost mezi uzly, které nespojují žádné hrany, v palcích. Jen pro `mode=KK`. Ostatní režimy
části grafu [skládají těsně k sobě](./packing), ať je zde uvedeno cokoli.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Více informací

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), k `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), k `mode=KK`

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/model/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
