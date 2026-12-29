---
description: Gør en kant længere, kortere eller mere lige
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kanters længde og vægt

dot og motorerne med fjedre måler en kant på forskellige måder, så de har hver sin attribut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Du bruger | Til længden | Til trækket |
|---|---|---|
| dot | [`minlen`](#minlen), i range | [`weight`](#weight) |
| neato, fdp | [`len`](#len), i tommer | [`weight`](#weight) |

I de andre motorer kan du ikke indstille længden af en kant.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Det mindste antal range mellem de to knuder. Med `0` må de være i samme rang. En brøkdel
skæres væk: `1.7` er `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Det er et minimum: kanten bliver længere, hvis andre kanter skubber knuderne fra hinanden.

## len {#len}

<KeywordFacts ids="attribute:len" />

Den længde, motoren prøver at give kanten, fra midten af den ene knude til midten af den
anden. Den passer sjældent præcist, fordi kanterne trækker i hinanden.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Hvor vigtig kanten er. I **dot** bliver en kant med en høj vægt kortere og mere lige. Her
sætter den `c` lige under `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

I dot skal den være et helt tal; `0` virker også og betyder, at kanten ikke har betydning for
layoutet.

I **fdp** trækker en højere vægt knuderne hen til den afstand, `len` beder om. I **neato**
gælder det kun med [`mode=KK`](./neato#mode). I dets andre tilstande, og i circo, osage og
sfdp, gør `weight` ingenting.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

I **twopi** tæller en kant med `weight=0` ikke, når motoren leder efter vejen til centrum.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/weight/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
