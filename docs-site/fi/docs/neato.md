---
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
description: Säädä verkon piirrosta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: jouset

neato käsittelee jokaista solmuparia niin kuin niiden välillä olisi jousi. Mitä useampi kaari
kahden solmun välissä on, sitä pidempi niiden jousi. Sitten se etsii piirroksen, jossa jouset
ovat mahdollisimman vähän jännittyneitä.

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

Solmut voivat olla toistensa päällä. Estä se asettamalla [`overlap=false`](./overlap). Kaaren
halutun pituuden voi asettaa attribuutilla [`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Miten se etsii parasta piirrosta.

- **`major`** on tavallinen tapa.
- **`KK`** on vanhempi ja hitaampi tapa. `Damping` toimii vain tässä.
- **`sgd`** on uudempi tapa.
- **`hier`** saa kaaret osoittamaan enemmän tai vähemmän alaspäin, kuten dot tekee.
- **`ipsep`** on attribuuttia [`diredgeconstraints`](#diredgeconstraints) varten, ja se voi
  myös pitää solmut erillään, kun `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Tuntematon arvo antaa varoituksen ja tulkitaan arvoksi `major`. Kirjainkoolla on väliä: se on
`KK`, ei `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Miten se määrittää kahden solmun välisen etäisyyden.

- **`shortpath`**: lyhimmän kaaria pitkin kulkevan reitin mukaan.
- **`circuit`**: useammat reitit kahden solmun välillä tuovat ne lähemmäs toisiaan, kuten
  sähkövastuksessa.
- **`subset`**: kaaret ovat pidempiä sellaisten solmujen välillä, joilla on paljon naapureita
  ja niistä vain harvat yhteisiä.
- **`mds`**: ottaa `len`-arvosi todelliseksi etäisyydeksi. Jokaisella kaarella pitäisi olla
  sellainen.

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

Arvolla `2` lyhyet etäisyydet painavat enemmän kuin pitkät. Arvolla `1` ero on pienempi. Muut
luvut antavat varoituksen.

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

Toimii asetuksen `mode=ipsep` kanssa. Asetuksella `diredgeconstraints=true` kaaret osoittavat
alaspäin. Asetuksella `diredgeconstraints=hier` solmut myös sijoitetaan tasoille. dot-enginessä
tämä arvo voi sijoittaa solmun muutaman pisteen päähän siitä, missä se on Graphvizissä.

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

Kahden tason pienin etäisyys asetuksella `mode=hier` ja attribuutille `diredgeconstraints`,
tuumina.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Milloin viimeistään lopetetaan. Pieni luku näyttää, miten piirros syntyy:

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

Lopettaa, kun askel saa aikaan tätä pienemmän eron. Suurempi luku on nopeampi ja
epätarkempi.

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

Kuinka pitkälle solmu liikkuu joka askeleella. Vain asetuksella `mode=KK`.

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

Sellaisten solmujen etäisyys, joita mitkään kaaret eivät yhdistä, tuumina. Vain asetuksella
`mode=KK`. Muut tilat [pakkaavat](./packing) graafin osat tiiviisti, sanoi tämä mitä tahansa.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Lue lisää

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), tilasta `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), tilasta `mode=KK`

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/model/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
