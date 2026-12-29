---
description: Desenați de la stânga la dreapta
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Direcție

dot desenează de sus în jos. Pentru nume lungi sau pentru pași în timp, de la stânga la
dreapta este adesea mai bine.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Prima literă este locul unde începe desenul, iar a doua unde se termină: `T` este sus, `B`
jos, `L` stânga și `R` dreapta.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Ce trebuie să știți:

- Este pentru întregul graf. Într-un cluster nu face nimic.
- Folosiți litere mari. Orice altă valoare contează ca `TB`, fără avertisment.
- Cu `LR` și `RL`, câmpurile unei [înregistrări](./records) merg de sus în jos în loc de la
  stânga la dreapta.
- Lățimea și înălțimea unui nod rămân cum sunt, la fel și
  [laturile](./ports) `n`, `e`, `s` și `w`.
- [`nodesep`](./spacing#nodesep) este întotdeauna spațiul dintre nodurile aceluiași rang,
  iar [`ranksep`](./spacing#ranksep) cel dintre ranguri.
