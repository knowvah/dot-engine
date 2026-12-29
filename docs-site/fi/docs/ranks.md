---
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
description: Sijoita solmut samalle tasolle
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tasot (rank)

dot sijoittaa jokaisen solmun tasolle (rank). Kaari johtaa omalta tasoltaan alemmalle. Näillä
attribuuteilla voit muuttaa, mihin solmu sijoittuu.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Kirjoita se [aligraafiin](./attributes#syntax-subgraph) niiden solmujen kanssa, joita se
koskee; `{ … }` riittää. Solmussa se ei tee mitään.

- **`same`**: nämä solmut ovat samalla tasolla.
- **`min`**, **`max`**: ensimmäisellä tasolla tai viimeisellä.
- **`source`**, **`sink`**: samat, mutta tasolla, jolla ei ole muita solmuja.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Jos kaksi solmuista on eri klustereissa, aseta myös [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Arvolla `false` kaari piirretään, mutta se ei vaikuta tasoihin. Ilman sitä `c` olisi tässä
solmun `b` alapuolella:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Oletuksena dot etsii kunkin klusterin tasot erikseen. `rank=same`, jossa on kahden klusterin
solmuja, vetää silloin solmun ulos klusteristaan. Kun `newrank=true`, se etsii tasot koko
graafille kerralla, ja solmut pysyvät sisällä.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Mihin sijoitetaan solmu, jolla on valinnanvaraa. Arvolla `min` solmu, johon ei johda yhtään
kaarta, menee ensimmäiselle tasolle. Arvolla `max` solmu, josta ei lähde yhtään kaarta, menee
viimeiselle.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attr-types/rankType/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
