---
description: Finjustera en ritning av ett nätverk
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: fjädrar

neato behandlar varje par av noder som om det fanns en fjäder mellan dem. Ju fler kanter som
ligger mellan två noder, desto längre är deras fjäder. Sedan letar den efter den ritning där
fjädrarna är minst spända.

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

Noder kan hamna ovanpå varandra. För att förhindra det, ange [`overlap=false`](./overlap). Hur
lång en kant ska vara anges med [`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Hur den letar efter den bästa ritningen.

- **`major`** är det vanliga sättet.
- **`KK`** är ett äldre sätt, och långsammare. `Damping` fungerar bara här.
- **`sgd`** är ett nyare sätt.
- **`hier`** får kanterna att peka nedåt, mer eller mindre, som dot gör.
- **`ipsep`** är till för [`diredgeconstraints`](#diredgeconstraints), och kan också hålla
  isär noder, med `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Ett okänt värde ger en varning och räknas som `major`. Versaler spelar roll: det heter `KK`,
inte `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Hur den hittar avståndet mellan två noder.

- **`shortpath`**: längs den kortaste vägen över kanterna.
- **`circuit`**: fler vägar mellan två noder för dem närmare varandra, som med elektrisk
  resistans.
- **`subset`**: kanterna är längre mellan noder som har många grannar, och få av dem
  gemensamma.
- **`mds`**: tar ditt `len` som det verkliga avståndet. Varje kant bör ha ett.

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

Med `2` betyder korta avstånd mer än långa. Med `1` är skillnaden mindre. Andra tal ger en
varning.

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

Fungerar med `mode=ipsep`. Med `diredgeconstraints=true` pekar kanterna nedåt. Med
`diredgeconstraints=hier` placeras noderna också på nivåer. I dot-engine kan det värdet
placera en nod några punkter från där Graphviz har den.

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

Det minsta avståndet mellan två nivåer, för `mode=hier` och för `diredgeconstraints`, i tum.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

När den senast ska sluta. Ett litet tal visar hur ritningen växer fram:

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

Slutar när ett steg gör mindre skillnad än så här. Ett större tal är snabbare och mindre
exakt.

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

Hur långt en nod flyttas i varje steg. Bara för `mode=KK`.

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

Avståndet mellan noder som inga kanter förbinder, i tum. Bara för `mode=KK`. De andra lägena
[packar ihop](./packing) en grafs delar, vad det här än säger.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Läs mer

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), för `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), för `mode=KK`

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/model/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
