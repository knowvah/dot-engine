---
description: Kreslite zľava doprava
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Smer

dot kreslí zhora nadol. Pre dlhé názvy alebo pre kroky v čase býva často lepšie
zľava doprava.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Prvé písmeno je to, kde kresba začína, a druhé, kde končí: `T` je hore, `B` dole,
`L` vľavo a `R` vpravo.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Čo treba vedieť:

- Platí pre celý graf. V klastri nerobí nič.
- Písmená píšte veľké. Akákoľvek iná hodnota platí ako `TB`, bez varovania.
- S `LR` a `RL` idú polia [záznamu (record)](./records) zhora nadol, a nie
  zľava doprava.
- Šírka a výška uzla zostávajú, aké sú, a rovnako aj
  [strany](./ports) `n`, `e`, `s` a `w`.
- [`nodesep`](./spacing#nodesep) je vždy miesto medzi uzlami toho istého ranku
  a [`ranksep`](./spacing#ranksep) miesto medzi rankmi.
