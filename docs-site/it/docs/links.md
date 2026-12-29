---
description: Rendi cliccabili nodi e archi
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Link e tooltip

Nodi, archi, cluster e l'intero disegno possono essere link, e possono mostrare un testo
quando il puntatore è sopra di essi.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Un browser segue questi link solo se l'SVG fa parte della pagina, o è aperto da solo. In un
`<img>` non hanno effetto; lì usa una [mappa immagine](./image-maps).

Un link viene scritto nell'SVG così com'è, anche uno che inizia con `javascript:`. Se il
grafo viene da qualcun altro, ripulisci l'SVG prima di mostrarlo. `renderSvgInto`
[lo fa da sé](/it/guide/browser).

## URL e href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Due nomi per la stessa cosa. Se ci sono entrambi, conta `href`. Nell'indirizzo, `\N` è il nome
del nodo, e `\T` e `\H` sono i due estremi di un arco.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Su un arco, il link è sulla linea e su tutte le sue etichette.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Il testo che compare quando il puntatore si ferma su qualcosa. Funziona anche senza link. Un
link senza `tooltip` mostra l'etichetta.

Sulla tua pagina, un nodo senza riempimento ha un tooltip solo sul testo e sul contorno.
Riempilo con [`style=filled`](./fills), oppure aggiungi questo CSS alla pagina:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Dove si apre il link. `_blank` è una nuova scheda. Senza un link non ha effetto.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Parti di un arco {#edge-parts}

Un arco ha quattro parti che possono essere ciascuna un link: la linea, la sua etichetta e le
etichette alle sue due estremità. Ciò che non imposti per una parte viene da `URL`, `tooltip`
e `target`.

### La linea {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### L'etichetta {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### La testa {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Questi riguardano l'[`headlabel`](./edge-labels#headlabel). Senza, non c'è nulla su cui
cliccare.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### La coda {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Lo stesso per il `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
