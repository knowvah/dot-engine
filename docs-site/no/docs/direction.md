---
description: Tegn fra venstre mot høyre
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Retning

dot tegner ovenfra og ned. For lange navn, eller for steg i tid, er venstre mot høyre ofte
bedre.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Den første bokstaven er der tegningen starter, og den andre der den slutter: `T` er topp, `B`
bunn, `L` venstre og `R` høyre.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Dette bør du vite:

- Det gjelder hele grafen. I en klynge gjør det ingenting.
- Skriv bokstavene store. Alle andre verdier regnes som `TB`, uten advarsel.
- Med `LR` og `RL` går feltene i en [record](./records) ovenfra og ned i stedet for fra
  venstre mot høyre.
- Bredden og høyden til en node blir som de er, og det samme gjør
  [sidene](./ports) `n`, `e`, `s` og `w`.
- [`nodesep`](./spacing#nodesep) er alltid avstanden mellom noder i samme rang, og
  [`ranksep`](./spacing#ranksep) avstanden mellom rangene.
