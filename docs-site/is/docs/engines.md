---
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
description: Finndu vélina sem hentar grafinu
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Að velja uppsetningarvél

Uppsetningarvél ákveður hvar allt lendir. Sama grafið lítur allt öðruvísi út með annarri vél.

| Grafið þitt | Vél |
|---|---|
| Hefur stefnu: skref, stigveldi, hæði | [`dot`](./dot) |
| Er tengslanet án stefnu, upp að nokkur hundruð hnútum | [`neato`](./neato) |
| Er tengslanet með klösum | [`fdp`](./fdp) |
| Er tengslanet með þúsundum hnúta | [`sfdp`](./sfdp) |
| Er gert úr hringum | [`circo`](./circo-twopi#circo) |
| Hefur miðju sem allt byrjar frá | [`twopi`](./circo-twopi#twopi) |
| Er safn rétthyrninga sem á að raða hlið við hlið | [`osage`](./osage-patchwork#osage) |
| Sýnir stærðir sem flatarmál | [`patchwork`](./osage-patchwork#patchwork) |
| Hefur þegar staðsetningar | [`nop`](./positions#nop) |

Ef þú veist það ekki skaltu byrja á `dot`. Hversu náið hver vél fylgir Graphviz kemur fram á
síðunni [Uppsetningarvélar](/is/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Velur vélina í grafinu sjálfu. Hún hefur forgang fram yfir vélina sem forritið biður um. Óþekkt
nafn er villa.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
