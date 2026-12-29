---
description: Rendi i nodi più grandi, più piccoli o tutti uguali
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dimensioni dei nodi

Un nodo è grande quanto richiede il suo testo, ma non più piccolo di `width` e `height`. Per
dare a tutti i nodi la stessa dimensione, imposta questi valori abbastanza grandi perché ci
stia ogni testo.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Le dimensioni sono in **pollici**, e un pollice è 72 punti. Questo vale per i nodi; alcune
impostazioni dei cluster usano i punti.

## width e height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Il minimo che il nodo occupa. Cresce comunque quando il testo ha bisogno di più spazio. Per
ottenere un nodo piccolo, rendi piccolo anche il testo, oppure omettilo con `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Un cerchio, un quadrato e le altre forme regolari usano il maggiore dei due per entrambi.

Su un cluster, contano solo per uno che non contiene nulla, in fdp. Lì sono espressi in
punti.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Con `true`, il nodo ha esattamente la dimensione che imposti, anche se il testo non ci sta.
Allora il testo sporge, con un avviso.

Con `fixedsize=shape`, anche il contorno ha esattamente quella dimensione, ma il layout lascia
spazio al testo. Usalo per simboli piccoli con nomi lunghi. Non c'è alcun avviso.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Lo spazio tra il testo e il contorno. Un solo numero vale per tutti i lati. Con due, come in
`"0.5,0.1"`, il primo è per la sinistra e la destra, e il secondo per l'alto e il basso.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Un margine più piccolo si vede solo se `width` e `height` lo consentono, ed è per questo che
`c` imposta `width=0`.

Altrove significa qualcos'altro, in altre unità:

- **Su un cluster:** lo spazio tra i suoi nodi e il suo bordo, in punti. Solo dot e fdp lo
  usano, e conta solo il primo numero.
- **Sul grafo:** spazio vuoto attorno al disegno, in pollici.

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/docs/attrs/fixedsize/), distribuita con
licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
