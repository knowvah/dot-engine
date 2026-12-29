---
description: Gjør en kant lengre, kortere eller rettere
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lengde og vekt for kanter

dot og motorene med fjærer måler en kant på forskjellige måter, så hver har sitt eget
attributt.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Du bruker | For lengden | For trekket |
|---|---|---|
| dot | [`minlen`](#minlen), i ranger | [`weight`](#weight) |
| neato, fdp | [`len`](#len), i tommer | [`weight`](#weight) |

I de andre motorene kan du ikke sette lengden på en kant.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Det minste antallet ranger mellom de to nodene. Med `0` kan de være i samme rang. En brøkdel
kuttes bort: `1.7` er `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Det er et minimum: kanten blir lengre hvis andre kanter skyver nodene fra hverandre.

## len {#len}

<KeywordFacts ids="attribute:len" />

Lengden motoren prøver å gi kanten, fra midten av én node til midten av den andre. Den passer
sjelden nøyaktig, fordi kantene trekker i hverandre.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Hvor viktig kanten er. I **dot** blir en kant med høy vekt kortere og rettere. Her setter den
`c` rett under `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

I dot må det være et heltall; `0` virker også, og betyr at kanten ikke har noe å si for
layouten.

I **fdp** trekker en høyere vekt nodene til avstanden `len` ber om. I **neato** er det slik
bare med [`mode=KK`](./neato#mode). I de andre modusene, og i circo, osage og sfdp, gjør
`weight` ingenting.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

I **twopi** teller ikke en kant med `weight=0` når motoren leter etter veien til sentrum.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/weight/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
