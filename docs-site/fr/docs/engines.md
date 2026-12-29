---
description: Trouver le moteur qui convient à un graphe
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Choisir un moteur de disposition

Un moteur de disposition décide où va chaque chose. Le même graphe a un tout autre aspect
avec un autre moteur.

| Votre graphe | Moteur |
|---|---|
| A un sens : des étapes, une hiérarchie, des dépendances | [`dot`](./dot) |
| Est un réseau sans sens, jusqu’à quelques centaines de nœuds | [`neato`](./neato) |
| Est un réseau avec des clusters | [`fdp`](./fdp) |
| Est un réseau avec des milliers de nœuds | [`sfdp`](./sfdp) |
| Se compose d’anneaux | [`circo`](./circo-twopi#circo) |
| A un centre d’où tout part | [`twopi`](./circo-twopi#twopi) |
| Est un ensemble de rectangles à placer côte à côte | [`osage`](./osage-patchwork#osage) |
| Montre des tailles sous forme de surfaces | [`patchwork`](./osage-patchwork#patchwork) |
| A déjà des positions | [`nop`](./positions#nop) |

Si vous ne savez pas, commencez par `dot`. La fidélité de chaque moteur à Graphviz est
décrite sur la page [Moteurs de disposition](/fr/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Choisit le moteur dans le graphe lui-même. Il l’emporte sur le moteur que le programme
demande. Un nom inconnu est une erreur.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
