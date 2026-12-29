---
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
description: Kerro, mihin solmut tulevat, ja pelkästään piirrä
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Omat sijainnit

Voit kiinnittää joitakin solmuja ja antaa moottorin sijoittaa muut. Tai voit antaa kaikki
sijainnit, jolloin dot-engine vain piirtää.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Missä solmun keskipiste on: `x,y`, ja `y` kasvaa ylöspäin. Yksikkö riippuu moottorista.

- **neatossa** ja **fdp:ssä** se on tuumia. Solmu aloittaa siitä mutta liikkuu. Kun lopussa on
  `!`, se pysyy siinä.
- **nop**-moottorissa se on pisteitä, eikä solmu liiku koskaan.

Muut moottorit ohittavat sen. Piirros siirretään niin, että se alkaa vasemmasta alakulmasta,
joten vain etäisyyksillä on väliä.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Kaarella `pos` sisältää sen viivan pisteet. Vain `nop2` lukee ne.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Sama kuin `!`, mutta monelle solmulle kerralla.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Montako yksikköäsi on yksi tuuma. Arvolla `72` voit kirjoittaa pisteitä.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop ja nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Kaksi nimeä yhdelle moottorille. Se pitää kaikki solmut paikoillaan ja etsii vain kaarten
viivat. Käytä sitä graafille, jolla on jo asettelu, kuten [`dot`](./formats#dot)-muodon
tulosteessa. Jos solmulla ei ole `pos`-arvoa, se on virhe.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Sama Graphvizissä on `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Säilyttää myös kaarten viivat ja nimiöiden paikat, jos graafissa on ne. Sama kuin `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Jättää luvut ennalleen eikä siirrä piirrosta vasempaan alakulmaan. dot-enginessä se toimii vain
`nop`-moottorin kanssa. Graphvizissä se toimii myös neaton kanssa. Näet sen tekstimuodoissa,
joissa sijainnit ovat.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Missä solmut ovat ennen kuin moottori aloittaa. Toinen aloitus voi antaa toisen piirroksen.
Jos omasi näyttää sotkuiselta, kokeile muutamaa lukua.

- **Luku** sirottelee solmut. Sama luku antaa saman piirroksen.
- **`regular`** sijoittaa ne ympyrälle.
- **`self`** saa neaton etsimään aloituksen itse.
- **`random`**: Graphvizissä joka kerta toinen piirros. dot-enginessä se on aina sama.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Kääntää piirrosta niin, että ensimmäinen kaari on vaakasuorassa ja ensimmäinen solmu
vasemmalla. Luku on kulma, jonka kaari saa sen sijaan.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim ja dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Montako ulottuvuutta asettelussa on. Arvolla `3` moottorilla on enemmän tilaa selvittää
graafin vyyhtiä, ja näet tuloksen ylhäältä. `dimen` kertoo, montako niistä säilytetään
tulosteeseen. Jos asetat vain attribuutin `dimen`, se koskee molempia.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

Kolmas koordinaatti, kun `dim=3`. Se kirjoitetaan tulosteeseen, mutta piirros ei näytä sitä.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/pos/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
