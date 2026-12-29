---
description: Rita från vänster till höger
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Riktning

dot ritar uppifrån och ned. För långa namn, eller för steg i tiden, är vänster till höger
ofta bättre.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Den första bokstaven är var ritningen börjar, och den andra var den slutar: `T` är överst,
`B` nederst, `L` vänster och `R` höger.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Bra att veta:

- Det gäller hela grafen. I ett kluster gör det ingenting.
- Skriv bokstäverna som versaler. Alla andra värden räknas som `TB`, utan varning.
- Med `LR` och `RL` går fälten i en [record](./records) uppifrån och ned i stället för från
  vänster till höger.
- En nods bredd och höjd förblir som de är, och det gör även
  [sidorna](./ports) `n`, `e`, `s` och `w`.
- [`nodesep`](./spacing#nodesep) är alltid avståndet mellan noder på samma rang, och
  [`ranksep`](./spacing#ranksep) det mellan rangerna.
