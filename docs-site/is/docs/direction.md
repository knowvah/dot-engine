---
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
description: Teiknaðu frá vinstri til hægri
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Stefna

dot teiknar ofan frá og niður. Fyrir löng nöfn, eða skref í tíma, er oft betra að teikna frá
vinstri til hægri.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Fyrri stafurinn segir hvar teikningin byrjar, og sá seinni hvar hún endar: `T` er efst, `B`
neðst, `L` vinstri og `R` hægri.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Það sem þarf að vita:

- Eigindin gildir fyrir allt grafið. Í klasa gerir hún ekkert.
- Skrifaðu stafina sem hástafi. Öll önnur gildi teljast vera `TB`, án viðvörunar.
- Með `LR` og `RL` liggja reitir [færslu](./records) ofan frá og niður í stað þess að liggja
  frá vinstri til hægri.
- Breidd og hæð hnúts haldast óbreyttar, og það gera [hliðarnar](./ports) `n`, `e`, `s` og `w`
  líka.
- [`nodesep`](./spacing#nodesep) er alltaf bilið milli hnúta á sama þrepi, og
  [`ranksep`](./spacing#ranksep) bilið milli þrepanna.
