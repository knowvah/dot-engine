---
description: Kreslete zleva doprava
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Směr

dot kreslí shora dolů. Pro dlouhé názvy nebo pro kroky v čase je často lepší směr zleva
doprava.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

První písmeno je místo, kde kresba začíná, a druhé, kde končí: `T` je nahoře, `B` dole, `L`
vlevo a `R` vpravo.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Co je dobré vědět:

- Platí pro celý graf. V clusteru nedělá nic.
- Písmena pište velká. Jakákoli jiná hodnota platí jako `TB`, bez varování.
- S `LR` a `RL` jdou pole [záznamu](./records) shora dolů místo zleva doprava.
- Šířka a výška uzlu zůstávají, jak jsou, a stejně tak [strany](./ports) `n`, `e`, `s` a `w`.
- [`nodesep`](./spacing#nodesep) je vždy místo mezi uzly téhož ranku
  a [`ranksep`](./spacing#ranksep) místo mezi ranky.
