---
description: Trova il motore adatto a un grafo
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Scegliere un motore di layout

Un motore di layout decide dove va ogni cosa. Con un altro motore, lo stesso grafo ha un
aspetto molto diverso.

| Il tuo grafo | Motore |
|---|---|
| Ha una direzione: passi, una gerarchia, dipendenze | [`dot`](./dot) |
| È una rete senza direzione, fino ad alcune centinaia di nodi | [`neato`](./neato) |
| È una rete con cluster | [`fdp`](./fdp) |
| È una rete con migliaia di nodi | [`sfdp`](./sfdp) |
| È fatto di anelli | [`circo`](./circo-twopi#circo) |
| Ha un centro da cui parte tutto | [`twopi`](./circo-twopi#twopi) |
| È un insieme di rettangoli da mettere uno accanto all'altro | [`osage`](./osage-patchwork#osage) |
| Mostra le grandezze come aree | [`patchwork`](./osage-patchwork#patchwork) |
| Ha già le posizioni | [`nop`](./positions#nop) |

Se non sai quale scegliere, comincia con `dot`. Quanto fedelmente ogni motore segue Graphviz
è indicato nella pagina [Motori di layout](/it/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Sceglie il motore nel grafo stesso. Prevale sul motore richiesto dal programma. Un nome
sconosciuto è un errore.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
