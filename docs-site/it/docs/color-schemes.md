---
description: Usa colori che stanno bene insieme
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Schemi di colori

Uno schema di colori è un insieme di colori scelti per stare bene insieme. Scegli uno schema e
usi numeri invece di nomi.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Questi sono gli schemi di ColorBrewer, fatti per le mappe. Il nome ha due parti: quello della
famiglia, e quanti colori vuoi. Il minimo è 3; il massimo è 8, 9, 11 o 12, a seconda della
famiglia. Così `blues3` ha tre blu e `blues9` ne ha nove. Prendi il più piccolo che ne ha
abbastanza: i suoi colori sono i più facili da distinguere.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Lo schema per tutti i colori di un nodo, di un arco, di un cluster o del grafo. Impostalo dove
usi i numeri: sul grafo, non vale per i nodi e gli archi.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` prende un colore da un altro schema. Nomi come `red` funzionano ancora accanto ai
numeri. Un numero che lo schema non ha dà il nero e un avviso.

## Un colore, dal chiaro allo scuro {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Per le quantità: più è scuro, maggiore è il valore.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## Due o tre colori, dal chiaro allo scuro {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Anche per le quantità. Le lettere stanno per i colori: `bugn` va dal blu al verde, `ylorrd` dal
giallo attraverso l'arancione fino al rosso.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### Altri di questi {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## Da un colore a un altro {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Per valori con un punto centrale, come «meno» e «più» del solito: chiaro nel mezzo, scuro alle
due estremità.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### Altri di questi {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## Cose diverse {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Per gruppi che non hanno un ordine. In `paired`, i colori vanno a due a due, uno chiaro e uno
scuro.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### Altri di questi {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

Questo prodotto include specifiche di colore e disegni sviluppati da Cynthia Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower e The
Pennsylvania State University.
