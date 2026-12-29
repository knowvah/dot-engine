---
description: Knopen op hetzelfde niveau zetten
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rangen

dot zet elke knoop op een niveau, dat een rang heet. Een kant loopt van zijn rang naar een
lagere. Met deze attributen kunt u veranderen waar een knoop terechtkomt.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Schrijf het in een [subgraaf](./attributes#syntax-subgraph) met de knopen waarvoor het
bedoeld is; `{ … }` is genoeg. Op een knoop doet het niets.

- **`same`**: deze knopen staan op één rang.
- **`min`**, **`max`**: op de eerste rang, of op de laatste.
- **`source`**, **`sink`**: hetzelfde, maar op een rang waarop geen andere knoop staat.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Als twee van de knopen in verschillende clusters zitten, stel dan ook
[`newrank`](#newrank) in.

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Met `false` wordt de kant wel getekend, maar bepaalt hij de rangen niet. Zonder dit zou `c`
hier onder `b` staan:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Standaard bepaalt dot de rangen van elk cluster afzonderlijk. Een `rank=same` met knopen uit
twee clusters trekt dan een knoop uit zijn cluster. Met `newrank=true` bepaalt het de rangen
voor de hele graaf in één keer, en blijven de knopen erin.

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

Waar een knoop komt die een keuze heeft. Met `min` gaat een knoop waar geen kant naartoe
leidt naar de eerste rang. Met `max` gaat een knoop waar geen kant vertrekt naar de
laatste.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attr-types/rankType/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
