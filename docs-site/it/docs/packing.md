---
description: Disponi le parti di un grafo non connesso
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Disporre parti separate

Un grafo può avere parti che nessun arco collega. dot le mette una accanto all'altra. Gli
altri motori calcolano il layout di ogni parte separatamente e poi le spingono insieme.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Con `true`, anche dot compatta le parti. Un numero è lo spazio intorno a ogni parte, in punti,
e attiva anche la compattazione.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Come vengono messe insieme le parti. In dot attiva anche la compattazione.

- **`node`** incastra le forme delle parti l'una nell'altra.
- **`clust`** inoltre mantiene interi i cluster.
- **`graph`** tratta ogni parte come un rettangolo.
- **`array`** mette le parti in una tabella.

Scrivi `"node"` e `"graph"` tra virgolette, perché queste due sono parole chiave.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Dopo `array_` puoi scrivere delle lettere e poi un numero:

| Segno | Significato |
|---|---|
| un numero | Quel numero di colonne, o di righe con `c` |
| `c` | Riempi la tabella colonna per colonna |
| `t`, `b` | Allinea in alto o in basso in una riga |
| `l`, `r` | Allinea a sinistra o a destra in una colonna |
| `u` | Usa l'ordine di `sortv` |
| `i` | Mantieni l'ordine dell'input |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Il posto nella tabella, per `packmode=array_u`. I numeri più piccoli vengono prima. In osage,
scrivilo sui nodi e sui cluster.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attr-types/packMode/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
