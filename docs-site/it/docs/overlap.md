---
description: Impedisci ai nodi di coprirsi a vicenda
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eliminare le sovrapposizioni

neato, circo e twopi non si preoccupano se i nodi si coprono a vicenda. La causa abituale sono
le etichette grandi. `overlap=false` allontana i nodi.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** lascia i nodi dove sono.
- **`false`** o **`prism`** li allontana e mantiene la forma del disegno. La scelta migliore
  per la maggior parte dei grafi.
- **`scale`** ingrandisce tutte le distanze finché nulla si sovrappone. **`scalexy`** lo fa
  separatamente per larghezza e altezza.
- **`compress`** rende il disegno il più piccolo possibile senza sovrapposizioni.
- **`vpsc`** e **`ortho`** spostano i nodi il meno necessario, di lato o in alto e in basso.
- **`voronoi`** dà a ogni nodo un'area propria. Veloce, ma perde la forma.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot non ne ha bisogno e lo ignora. Una parola sconosciuta dà un avviso e conta come `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Quanto spazio lasciare intorno a ogni nodo quando si eliminano le sovrapposizioni. Scrivi un
`+` e un numero di punti. Due numeri, come in `"+20,5"`, sono per i lati e per sopra e sotto.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Senza il `+`, il numero dice di quanto i nodi vengono ingranditi: `0.5` aggiunge metà della
loro dimensione. Con `overlap=false`, un numero senza il
`+` non ha effetto.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Lo spazio tra un nodo e gli archi che gli girano intorno, scritto come `sep`. Tienilo più
piccolo di `sep`, altrimenti gli archi non trovano un passaggio. Richiede
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Moltiplica le distanze, prima che le sovrapposizioni vengano eliminate. I nodi mantengono le
loro dimensioni. Due numeri, come in `"2,1"`, sono per larghezza e altezza.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Per `prism`, che prima scala il disegno e poi elimina le sovrapposizioni. Un numero sopra lo zero
è la scala stessa. Uno sotto lo zero viene moltiplicato per la dimensione media di un nodo. Con `0`
non viene scalato nulla, il che dà un risultato più stretto.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Dopo `prism`, il disegno viene reso il più piccolo possibile. `false` salta questo passaggio.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Per `voronoi`: di quanto cresce a ogni passo l'area intorno al disegno. `0.05` è il cinque per
cento.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/overlap/), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
