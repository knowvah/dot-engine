---
description: Rajzoljon balról jobbra
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Irány

A dot fentről lefelé rajzol. Hosszú nevekhez vagy időben egymás utáni lépésekhez gyakran jobb
a balról jobbra haladó irány.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Az első betű az, ahol a rajz kezdődik, a második az, ahol végződik: `T` a felső, `B` az alsó,
`L` a bal és `R` a jobb oldal.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Amit tudni érdemes:

- Az egész gráfra vonatkozik. Klaszterben nem csinál semmit.
- A betűket nagybetűvel írja. Minden más érték `TB`-nek számít, figyelmeztetés nélkül.
- `LR` és `RL` esetén egy [rekord](./records) mezői fentről lefelé haladnak, nem balról
  jobbra.
- A csúcs szélessége és magassága változatlan marad, ahogy az `n`, `e`, `s` és `w`
  [oldalak](./ports) is.
- A [`nodesep`](./spacing#nodesep) mindig az azonos rangú csúcsok közötti hely, a
  [`ranksep`](./spacing#ranksep) pedig a rangok közötti.
