---
description: Een tekening van een netwerk afstellen
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: veren

neato behandelt elk paar knopen alsof er een veer tussen zit. Hoe meer kanten er tussen twee
knopen liggen, hoe langer hun veer. Daarna zoekt het de tekening waarin de veren het minst
onder spanning staan.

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

Knopen kunnen boven op elkaar liggen. Stel [`overlap=false`](./overlap) in om dit te
voorkomen. Hoe lang een kant moet zijn, stelt u in met
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Hoe het naar de beste tekening zoekt.

- **`major`** is de gewone manier.
- **`KK`** is een oudere en tragere manier. `Damping` werkt alleen hier.
- **`sgd`** is een nieuwere manier.
- **`hier`** laat de kanten min of meer omlaag wijzen, zoals dot doet.
- **`ipsep`** is voor [`diredgeconstraints`](#diredgeconstraints), en kan ook knopen uit
  elkaar houden, met `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Een onbekende waarde geeft een waarschuwing en telt als `major`. Hoofdletters doen ertoe:
het is `KK`, niet `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Hoe het de afstand tussen twee knopen bepaalt.

- **`shortpath`**: langs de kortste weg over de kanten.
- **`circuit`**: meer wegen tussen twee knopen brengen ze dichter bij elkaar, zoals bij
  elektrische weerstand.
- **`subset`**: kanten zijn langer tussen knopen die veel buren hebben, en weinig daarvan
  gemeen.
- **`mds`**: neemt uw `len` als de werkelijke afstand. Elke kant zou er een moeten hebben.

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

Met `2` wegen korte afstanden zwaarder dan lange. Met `1` is het verschil kleiner. Andere
getallen geven een waarschuwing.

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

Werkt met `mode=ipsep`. Met `diredgeconstraints=true` wijzen kanten omlaag. Met
`diredgeconstraints=hier` worden de knopen ook op niveaus gezet. In dot-engine kan die waarde
een knoop een paar punten verwijderd zetten van waar Graphviz hem heeft.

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

De kleinste afstand tussen twee niveaus, voor `mode=hier` en voor `diredgeconstraints`, in
inches.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Wanneer het op zijn laatst moet stoppen. Een klein getal laat zien hoe de tekening tot stand
komt:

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

Stopt als een stap een kleiner verschil maakt dan dit. Een groter getal is sneller en minder
nauwkeurig.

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

Hoe ver een knoop bij elke stap verschuift. Alleen voor `mode=KK`.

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

De afstand tussen knopen die door geen kanten verbonden zijn, in inches. Alleen voor
`mode=KK`. De andere modi [plaatsen de delen](./packing) van een graaf dicht bijeen,
ongeacht deze waarde.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Meer lezen

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), voor `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), voor `mode=KK`

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/model/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
