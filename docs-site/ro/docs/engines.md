---
description: Găsiți motorul potrivit pentru un graf
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Alegerea unui motor de aranjare

Un motor de aranjare decide unde ajunge fiecare lucru. Același graf arată foarte diferit cu
alt motor.

| Graful dumneavoastră | Motor |
|---|---|
| Are o direcție: pași, o ierarhie, dependențe | [`dot`](./dot) |
| Este o rețea fără direcție, de până la câteva sute de noduri | [`neato`](./neato) |
| Este o rețea cu clustere | [`fdp`](./fdp) |
| Este o rețea cu mii de noduri | [`sfdp`](./sfdp) |
| Este format din inele | [`circo`](./circo-twopi#circo) |
| Are un centru de la care pornește totul | [`twopi`](./circo-twopi#twopi) |
| Este un set de dreptunghiuri de pus unul lângă altul | [`osage`](./osage-patchwork#osage) |
| Arată mărimi ca arii | [`patchwork`](./osage-patchwork#patchwork) |
| Are deja poziții | [`nop`](./positions#nop) |

Dacă nu știți, începeți cu `dot`. Cât de fidel urmează fiecare motor Graphviz se află pe
pagina [Motoare de aranjare](/ro/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Alege motorul chiar în graf. Are prioritate față de motorul pe care îl cere programul. Un
nume necunoscut este o eroare.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
