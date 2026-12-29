---
description: Dolaďte kresbu siete
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: pružiny

neato zaobchádza s každou dvojicou uzlov tak, akoby medzi nimi bola pružina. Čím viac hrán
leží medzi dvoma uzlami, tým je ich pružina dlhšia. Potom hľadá kresbu, v ktorej sú pružiny
napnuté čo najmenej.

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

Uzly môžu ležať na sebe. Ak tomu chcete zabrániť, nastavte
[`overlap=false`](./overlap). Aká dlhá má byť hrana, sa nastavuje pomocou
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Ako hľadá najlepšiu kresbu.

- **`major`** je obvyklý spôsob.
- **`KK`** je starší spôsob, a pomalší. `Damping` funguje len tu.
- **`sgd`** je novší spôsob.
- **`hier`** spôsobí, že hrany smerujú viac-menej nadol, ako v dot.
- **`ipsep`** slúži pre [`diredgeconstraints`](#diredgeconstraints) a dokáže tiež držať
  uzly od seba, s `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Neznáma hodnota vyvolá varovanie a platí ako `major`. Na veľkosti písmen záleží: je to
`KK`, nie `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Ako zisťuje vzdialenosť medzi dvoma uzlami.

- **`shortpath`**: pozdĺž najkratšej cesty po hranách.
- **`circuit`**: viac ciest medzi dvoma uzlami ich približuje k sebe, ako pri
  elektrickom odpore.
- **`subset`**: hrany sú dlhšie medzi uzlami, ktoré majú veľa susedov, a z nich málo
  spoločných.
- **`mds`**: berie vašu hodnotu `len` ako skutočnú vzdialenosť. Mala by ju mať každá
  hrana.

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

S `2` majú krátke vzdialenosti väčšiu váhu ako dlhé. S `1` je rozdiel menší. Iné čísla
vyvolajú varovanie.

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

Funguje s `mode=ipsep`. S `diredgeconstraints=true` smerujú hrany nadol. S
`diredgeconstraints=hier` sa uzly navyše kladú na úrovne. V dot-engine môže táto
hodnota umiestniť uzol o niekoľko bodov inde, než ho má Graphviz.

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

Najmenšia vzdialenosť medzi dvoma úrovňami, pre `mode=hier` a pre
`diredgeconstraints`, v palcoch.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Kedy najneskôr prestať. Malé číslo ukazuje, ako kresba vzniká:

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

Zastaví, keď krok urobí menší rozdiel, než je táto hodnota. Väčšie číslo je rýchlejšie
a menej presné.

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

Ako ďaleko sa uzol posunie v každom kroku. Len pre `mode=KK`.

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

Vzdialenosť medzi uzlami, ktoré nespájajú žiadne hrany, v palcoch. Len pre `mode=KK`.
Ostatné režimy [poskladajú](./packing) časti grafu tesne k sebe bez ohľadu na to, čo tu
stojí.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Viac informácií

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), pre `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), pre `mode=KK`

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/model/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
