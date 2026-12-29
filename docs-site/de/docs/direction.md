---
description: Von links nach rechts zeichnen
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Richtung

dot zeichnet von oben nach unten. Bei langen Namen oder bei Schritten in der Zeit ist von links
nach rechts oft besser.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Der erste Buchstabe ist, wo die Zeichnung beginnt, und der zweite, wo sie endet: `T` ist oben,
`B` unten, `L` links und `R` rechts.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Was man wissen sollte:

- Es gilt für den ganzen Graphen. In einem Cluster bewirkt es nichts.
- Schreiben Sie die Buchstaben groß. Jeder andere Wert zählt als `TB`, ohne Warnung.
- Mit `LR` und `RL` verlaufen die Felder eines [Records](./records) von oben nach unten statt von
  links nach rechts.
- Breite und Höhe eines Knotens bleiben, wie sie sind, und die
  [Seiten](./ports) `n`, `e`, `s` und `w` auch.
- [`nodesep`](./spacing#nodesep) ist immer der Abstand zwischen Knoten desselben Rangs, und
  [`ranksep`](./spacing#ranksep) der zwischen den Rängen.
