---
description: Reglați un desen al unei rețele
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: arcuri

neato tratează fiecare pereche de noduri ca și cum între ele ar fi un arc. Cu cât sunt mai
multe muchii între două noduri, cu atât arcul lor este mai lung. Apoi caută desenul în care
arcurile sunt cel mai puțin tensionate.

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

Nodurile pot sta unele peste altele. Ca să împiedicați acest lucru, setați
[`overlap=false`](./overlap). Cât de lungă ar trebui să fie o muchie se stabilește cu
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Cum caută cel mai bun desen.

- **`major`** este modul obișnuit.
- **`KK`** este un mod mai vechi și mai lent. `Damping` funcționează doar aici.
- **`sgd`** este un mod mai nou.
- **`hier`** face ca muchiile să indice în jos, mai mult sau mai puțin, cum face dot.
- **`ipsep`** este pentru [`diredgeconstraints`](#diredgeconstraints) și poate, de asemenea,
  să țină nodurile depărtate, cu `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

O valoare necunoscută dă un avertisment și contează ca `major`. Majusculele contează: este
`KK`, nu `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Cum găsește distanța dintre două noduri.

- **`shortpath`**: de-a lungul celui mai scurt drum pe muchii.
- **`circuit`**: mai multe drumuri între două noduri le apropie, ca în cazul rezistenței
  electrice.
- **`subset`**: muchiile sunt mai lungi între noduri care au mulți vecini și puțini în
  comun.
- **`mds`**: ia atributul `len` al dumneavoastră drept distanța reală. Fiecare muchie ar trebui să
  aibă unul.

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

Cu `2`, distanțele scurte contează mai mult decât cele lungi. Cu `1`, diferența este mai
mică. Alte numere dau un avertisment.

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

Funcționează cu `mode=ipsep`. Cu `diredgeconstraints=true`, muchiile indică în jos. Cu
`diredgeconstraints=hier`, nodurile sunt puse și pe niveluri. În dot-engine, această valoare
poate pune un nod la câteva puncte distanță de locul în care îl are Graphviz.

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

Distanța minimă dintre două niveluri, pentru `mode=hier` și pentru `diredgeconstraints`, în
inchi.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Când să se oprească, cel târziu. Un număr mic arată cum ia naștere desenul:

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

Se oprește când un pas face o diferență mai mică decât aceasta. Un număr mai mare este mai
rapid și mai puțin exact.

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

Cât de departe se mută un nod la fiecare pas. Doar pentru `mode=KK`.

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

Distanța dintre nodurile pe care nu le leagă nicio muchie, în inchi. Doar pentru `mode=KK`.
Celelalte moduri [împachetează](./packing) părțile unui graf, orice ar spune acesta.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Citiți mai multe

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), pentru `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), pentru `mode=KK`

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attrs/model/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
