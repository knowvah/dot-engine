---
description: Najděte modul rozvržení, který se grafu hodí
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Výběr modulu rozvržení

Modul rozvržení rozhoduje, kam všechno přijde. Tentýž graf vypadá s jiným modulem úplně jinak.

| Váš graf | Modul rozvržení |
|---|---|
| Má směr: kroky, hierarchie, závislosti | [`dot`](./dot) |
| Je to síť bez směru, nejvýše několik set uzlů | [`neato`](./neato) |
| Je to síť s clustery | [`fdp`](./fdp) |
| Je to síť s tisíci uzlů | [`sfdp`](./sfdp) |
| Skládá se z prstenců | [`circo`](./circo-twopi#circo) |
| Má střed, ze kterého všechno vychází | [`twopi`](./circo-twopi#twopi) |
| Je to sada obdélníků, které se mají položit vedle sebe | [`osage`](./osage-patchwork#osage) |
| Zobrazuje velikosti jako plochy | [`patchwork`](./osage-patchwork#patchwork) |
| Už má pozice | [`nop`](./positions#nop) |

Pokud nevíte, začněte s `dot`. Jak věrně se každý modul drží Graphvizu, popisuje stránka
[Moduly rozvržení](/cs/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Vybírá modul rozvržení přímo v grafu. Má přednost před modulem, o který žádá program. Neznámý
název je chyba.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
