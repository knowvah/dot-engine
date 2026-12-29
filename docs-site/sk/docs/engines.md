---
description: Nájdite modul rozloženia, ktorý sa hodí ku grafu
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Výber modulu rozloženia

Modul rozloženia rozhoduje, kam čo príde. Ten istý graf vyzerá s iným modulom úplne
inak.

| Váš graf | Modul rozloženia |
|---|---|
| Má smer: kroky, hierarchiu, závislosti | [`dot`](./dot) |
| Je sieť bez smeru, do niekoľko sto uzlov | [`neato`](./neato) |
| Je sieť s klastrami | [`fdp`](./fdp) |
| Je sieť s tisíckami uzlov | [`sfdp`](./sfdp) |
| Skladá sa z prstencov | [`circo`](./circo-twopi#circo) |
| Má stred, z ktorého všetko vychádza | [`twopi`](./circo-twopi#twopi) |
| Je súbor obdĺžnikov, ktoré treba uložiť vedľa seba | [`osage`](./osage-patchwork#osage) |
| Ukazuje veľkosti ako plochy | [`patchwork`](./osage-patchwork#patchwork) |
| Už má pozície | [`nop`](./positions#nop) |

Ak neviete, začnite s `dot`. Ako presne sa každý modul drží Graphvizu, je na stránke
[Moduly rozloženia](/sk/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Vyberá modul rozloženia priamo v grafe. Má prednosť pred modulom, o ktorý žiada program.
Neznámy názov je chyba.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
