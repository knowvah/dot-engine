---
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
description: Löydä graafille sopiva moottori
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Asettelumoottorin valinta

Asettelumoottori päättää, mihin kaikki sijoitetaan. Sama graafi näyttää toisella moottorilla
aivan erilaiselta.

| Graafisi | Moottori |
|---|---|
| Sillä on suunta: vaiheet, hierarkia, riippuvuudet | [`dot`](./dot) |
| Se on suuntaamaton verkko, enintään joitakin satoja solmuja | [`neato`](./neato) |
| Se on verkko, jossa on klustereita | [`fdp`](./fdp) |
| Se on verkko, jossa on tuhansia solmuja | [`sfdp`](./sfdp) |
| Se koostuu renkaista | [`circo`](./circo-twopi#circo) |
| Sillä on keskipiste, josta kaikki alkaa | [`twopi`](./circo-twopi#twopi) |
| Se on joukko suorakulmioita, jotka asetetaan vierekkäin | [`osage`](./osage-patchwork#osage) |
| Se näyttää koot pinta-aloina | [`patchwork`](./osage-patchwork#patchwork) |
| Sillä on jo sijainnit | [`nop`](./positions#nop) |

Jos et tiedä, aloita moottorilla `dot`. Se, miten tarkasti kukin moottori seuraa Graphvizia,
on sivulla [Asettelumoottorit](/fi/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Valitsee moottorin itse graafissa. Se menee ohjelman pyytämän moottorin edelle. Tuntematon nimi
on virhe.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
