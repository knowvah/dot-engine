---
description: Znajdź silnik, który pasuje do grafu
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Wybór silnika układu

Silnik układu decyduje, gdzie co trafia. Ten sam graf z innym silnikiem wygląda zupełnie
inaczej.

| Twój graf | Silnik |
|---|---|
| Ma kierunek: kroki, hierarchię, zależności | [`dot`](./dot) |
| Jest siecią bez kierunku, do kilkuset węzłów | [`neato`](./neato) |
| Jest siecią z klastrami | [`fdp`](./fdp) |
| Jest siecią z tysiącami węzłów | [`sfdp`](./sfdp) |
| Składa się z pierścieni | [`circo`](./circo-twopi#circo) |
| Ma środek, od którego wszystko wychodzi | [`twopi`](./circo-twopi#twopi) |
| Jest zbiorem prostokątów do ułożenia obok siebie | [`osage`](./osage-patchwork#osage) |
| Pokazuje wielkości jako pola powierzchni | [`patchwork`](./osage-patchwork#patchwork) |
| Ma już pozycje | [`nop`](./positions#nop) |

Jeśli nie wiesz, zacznij od `dot`. Jak wiernie każdy silnik podąża za Graphvizem, opisuje strona
[Silniki układu](/pl/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Wybiera silnik w samym grafie. Ma pierwszeństwo przed silnikiem, o który prosi program.
Nieznana nazwa to błąd.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
