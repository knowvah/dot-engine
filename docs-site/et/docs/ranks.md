---
description: Pange sõlmed samale tasandile
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Astmed

dot paneb iga sõlme tasandile, mida nimetatakse astmeks. Serv viib oma astmelt madalamale.
Nende atribuutidega saate muuta, kuhu sõlm läheb.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Kirjutage see [alamgraafi](./attributes#syntax-subgraph) koos sõlmedega, mille jaoks see on;
piisab `{ … }`-st. Sõlmel ei tee see midagi.

- **`same`**: need sõlmed on samal astmel.
- **`min`**, **`max`**: esimesel või viimasel astmel.
- **`source`**, **`sink`**: sama, kuid astmel, millel pole ühtegi teist sõlme.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Kui kaks neist sõlmedest on eri klastrites, määrake ka [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Väärtusega `false` serv joonistatakse, kuid see ei otsusta astmete üle. Ilma selleta oleks
`c` siin allpool kui `b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Vaikimisi leiab dot iga klastri astmed eraldi. `rank=same`, milles on kahe klastri sõlmed,
tõmbab siis sõlme klastrist välja. Kui on `newrank=true`, leiab ta astmed korraga kogu graafi
jaoks ja sõlmed jäävad sisse.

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

Kuhu panna sõlm, millel on valik. Väärtusega `min` läheb esimesele astmele sõlm, milleni ei
vii ühtegi serva. Väärtusega `max` läheb viimasele astmele sõlm, millest ei alga ühtegi
serva.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attr-types/rankType/), mis on
avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
