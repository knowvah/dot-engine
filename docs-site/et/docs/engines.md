---
description: Leidke graafile sobiv mootor
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Paigutusmootori valimine

Paigutusmootor otsustab, kuhu kõik läheb. Sama graaf näeb teise mootoriga üsna teistsugune
välja.

| Teie graaf | Mootor |
|---|---|
| Sellel on suund: sammud, hierarhia, sõltuvused | [`dot`](./dot) |
| See on suunata võrk, kuni mõnesaja sõlmega | [`neato`](./neato) |
| See on klastritega võrk | [`fdp`](./fdp) |
| See on tuhandete sõlmedega võrk | [`sfdp`](./sfdp) |
| See koosneb rõngastest | [`circo`](./circo-twopi#circo) |
| Sellel on keskpunkt, millest kõik algab | [`twopi`](./circo-twopi#twopi) |
| See on kogum ristkülikuid, mis tuleb kõrvuti panna | [`osage`](./osage-patchwork#osage) |
| See näitab suurusi pindaladena | [`patchwork`](./osage-patchwork#patchwork) |
| Sellel on asukohad juba olemas | [`nop`](./positions#nop) |

Kui te ei tea, alustage mootoriga `dot`. Kui täpselt iga mootor Graphvizi järgib, on kirjas
lehel [Paigutusmootorid](/et/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Valib mootori graafis endas. See on ülimuslik mootori suhtes, mida programm küsib. Tundmatu
nimi on viga.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
