---
description: Disegna linee tratteggiate, spesse o invisibili
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linee e angoli

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

L'aspetto delle linee e dell'interno. Per più di uno stile, scrivi un elenco con virgole e
virgolette.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Un nuovo elenco sostituisce il vecchio. Dopo `node [style=filled]`, `a [style=bold]` è
  spesso, ma non riempito.
- Sul grafo, uno stile vale per i suoi cluster, non per nodi e archi.
- Per una parola che non conosce, c'è un avviso.

Le parole che riempiono una forma sono nella pagina
[Riempimenti e sfumature](./fills#filled).

## solid, dashed e dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` è il valore predefinito. Ti serve solo per annullare un altro stile.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

Lo stesso di `penwidth=2`. Non cambia il testo; per quello, vedi
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Lo spessore delle linee, in punti. Con `0`, un browser non disegna nessuna linea. Prevale su
`bold` e `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis e invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Non viene disegnato, ma il suo posto resta vuoto. Un arco invisibile conta comunque per i
[ranghi](./ranks), quindi puoi usarne uno per mettere un nodo sotto un altro.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Su un arco, scrivi `invis`: con `invisible` la punta di freccia resta, anche in Graphviz. Su un
cluster, scompare solo il riquadro; i suoi nodi restano.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Angoli arrotondati, per i nodi con angoli e per i cluster.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Per gli archi con angoli, usa [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Una breve linea attraverso ogni angolo. Solo per i nodi.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Un arco che si assottiglia dall'inizio alla fine. `penwidth` è la larghezza all'inizio.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Con `dir=back`, l'estremità spessa è alla testa. Con `dir=both` o `none`, è spesso nel mezzo.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Il vecchio modo di scrivere [`penwidth`](#penwidth), come parte dello stile. Richiede le
virgolette.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
