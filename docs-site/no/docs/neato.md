---
description: Juster en tegning av et nettverk
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: fjærer

neato behandler hvert par av noder som om det var en fjær mellom dem. Jo flere kanter som
ligger mellom to noder, desto lengre er fjæren deres. Deretter leter den etter tegningen der
fjærene har minst spenning.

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

Noder kan ligge oppå hverandre. For å hindre dette, sett [`overlap=false`](./overlap). Hvor
lang en kant bør være, settes med [`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Hvordan den leter etter den beste tegningen.

- **`major`** er den vanlige måten.
- **`KK`** er en eldre måte, og tregere. `Damping` virker bare her.
- **`sgd`** er en nyere måte.
- **`hier`** får kantene til å peke nedover, mer eller mindre, slik dot gjør.
- **`ipsep`** er for [`diredgeconstraints`](#diredgeconstraints), og kan også holde noder fra
  hverandre, med `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

En ukjent verdi gir en advarsel og regnes som `major`. Store bokstaver betyr noe: det er `KK`,
ikke `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Hvordan den finner avstanden mellom to noder.

- **`shortpath`**: langs den korteste veien over kantene.
- **`circuit`**: flere veier mellom to noder bringer dem nærmere hverandre, som ved elektrisk
  motstand.
- **`subset`**: kantene er lengre mellom noder som har mange naboer, og få av dem felles.
- **`mds`**: tar din `len` som den virkelige avstanden. Hver kant bør ha en.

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

Med `2` betyr korte avstander mer enn lange. Med `1` er forskjellen mindre. Andre tall gir en
advarsel.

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

Virker med `mode=ipsep`. Med `diredgeconstraints=true` peker kantene nedover. Med
`diredgeconstraints=hier` settes nodene også på nivåer. I dot-engine kan den verdien sette en
node noen punkter unna der Graphviz har den.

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

Den minste avstanden mellom to nivåer, for `mode=hier` og for `diredgeconstraints`, i tommer.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Når den senest skal stoppe. Et lite tall viser hvordan tegningen blir til:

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

Stopper når et steg gjør en mindre forskjell enn dette. Et større tall er raskere og mindre
nøyaktig.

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

Hvor langt en node flytter seg i hvert steg. Bare for `mode=KK`.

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

Avstanden mellom noder som ingen kanter forbinder, i tommer. Bare for `mode=KK`. De andre
modusene [pakker sammen](./packing) delene av en graf, uansett hva dette sier.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Les mer

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), for `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), for `mode=KK`

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/model/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
