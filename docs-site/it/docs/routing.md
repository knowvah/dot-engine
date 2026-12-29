---
description: Disegna archi curvi, retti o ad angolo retto
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Instradamento degli archi

Un solo attributo del grafo decide l'andamento di tutti gli archi.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Valore | Archi |
|---|---|
| `true`, `spline` | Curve che girano intorno ai nodi |
| `polyline` | Tratti retti che girano intorno ai nodi |
| `ortho` | Tratti che vanno solo in alto, in basso, a sinistra e a destra |
| `line`, `false` | Una sola linea retta, anche attraverso i nodi |
| `curved` | Una sola curva, anche attraverso i nodi |
| `none`, `""` | Non viene disegnato nessun arco |

dot parte con `true`, gli altri motori con `line`. Ecco che cosa guadagna un disegno di neato
con `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Buono a sapersi:

- **`ortho`** ignora le [porte](./ports), e non fa spazio per le etichette: usa
  [`xlabel`](./label-position#xlabel) invece di `label`.
- Tranne che in dot, le curve intorno ai nodi richiedono nodi che non si sovrappongono.
- **`compound`** è per fdp: archi che girano anche intorno ai cluster.
- In twopi, gli archi di un ciclo possono essere curve dove Graphviz disegna linee rette.
- Per un valore che non conosce, c'è un avviso, e non cambia nulla.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Arrotonda gli angoli di un arco, in punti. Funziona solo con `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) su un arco fa lo stesso, con un raggio di 12, ma
scrive anche un avviso.
