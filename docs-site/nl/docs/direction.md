---
description: Van links naar rechts tekenen
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Richting

dot tekent van boven naar beneden. Bij lange namen, of bij stappen in de tijd, is van links
naar rechts vaak beter.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

De eerste letter is waar de tekening begint, en de tweede waar ze eindigt: `T` is boven,
`B` onder, `L` links en `R` rechts.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Goed om te weten:

- Het geldt voor de hele graaf. In een cluster doet het niets.
- Schrijf de letters als hoofdletters. Elke andere waarde telt als `TB`, zonder
  waarschuwing.
- Met `LR` en `RL` lopen de velden van een [record](./records) van boven naar beneden in
  plaats van van links naar rechts.
- De breedte en hoogte van een knoop blijven zoals ze zijn, en de
  [zijden](./ports) `n`, `e`, `s` en `w` ook.
- [`nodesep`](./spacing#nodesep) is altijd de ruimte tussen knopen van dezelfde rang, en
  [`ranksep`](./spacing#ranksep) die tussen de rangen.
