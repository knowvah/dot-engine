---
description: Finjuster en tegning af et netværk
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: fjedre

neato behandler hvert par af knuder, som om der var en fjeder mellem dem. Jo flere kanter der
ligger mellem to knuder, jo længere er deres fjeder. Derefter leder det efter den tegning,
hvor fjedrene er mindst spændt.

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

Knuder kan ligge oven på hinanden. Sæt [`overlap=false`](./overlap) for at undgå det. Hvor
lang en kant bør være, indstilles med [`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Hvordan det leder efter den bedste tegning.

- **`major`** er den sædvanlige måde.
- **`KK`** er en ældre måde og langsommere. `Damping` virker kun her.
- **`sgd`** er en nyere måde.
- **`hier`** får kanterne til at pege nedad, mere eller mindre, sådan som dot gør.
- **`ipsep`** er til [`diredgeconstraints`](#diredgeconstraints) og kan også holde knuder
  adskilt, med `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

En ukendt værdi giver en advarsel og tæller som `major`. Store og små bogstaver betyder noget:
det er `KK`, ikke `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Hvordan det finder afstanden mellem to knuder.

- **`shortpath`**: ad den korteste vej over kanterne.
- **`circuit`**: flere veje mellem to knuder bringer dem tættere på hinanden, som ved
  elektrisk modstand.
- **`subset`**: kanter er længere mellem knuder, der har mange naboer og få af dem til fælles.
- **`mds`**: tager din `len` som den virkelige afstand. Hver kant bør have en.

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

Med `2` betyder korte afstande mere end lange. Med `1` er forskellen mindre. Andre tal giver
en advarsel.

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

Virker med `mode=ipsep`. Med `diredgeconstraints=true` peger kanterne nedad. Med
`diredgeconstraints=hier` sættes knuderne også på niveauer. I dot-engine kan den værdi sætte
en knude nogle få punkter væk fra, hvor Graphviz har den.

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

Den mindste afstand mellem to niveauer, for `mode=hier` og for `diredgeconstraints`, i tommer.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Hvornår det senest skal stoppe. Et lille tal viser, hvordan tegningen bliver til:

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

Stopper, når et skridt gør en mindre forskel end dette. Et større tal er hurtigere og mindre
nøjagtigt.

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

Hvor langt en knude flytter sig i hvert skridt. Kun for `mode=KK`.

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

Afstanden mellem knuder, som ingen kanter forbinder, i tommer. Kun for `mode=KK`. De andre
tilstande [pakker](./packing) en grafs dele sammen, uanset hvad der står her.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Læs mere

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), om `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), om `mode=KK`

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/model/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
