---
description: Folosiți culori care merg bine împreună
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Scheme de culori

O schemă de culori este un set de culori alese ca să meargă bine împreună. Alegeți o schemă și
folosiți numere în loc de nume.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Acestea sunt schemele din ColorBrewer, făcute pentru hărți. Numele are două părți: cel al
familiei și câte culori doriți. Minimul este 3; maximul este 8, 9, 11 sau 12, în funcție de
familie. Astfel, `blues3` are trei nuanțe de albastru, iar `blues9` are nouă. Luați-o pe cea
mai mică ce are destule: culorile ei se deosebesc cel mai ușor.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Schema pentru toate culorile unui nod, ale unei muchii, ale unui cluster sau ale grafului.
Setați-o acolo unde folosiți numerele: pe graf, nu contează pentru noduri și muchii.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` ia o culoare din altă schemă. Nume precum `red` funcționează în continuare alături
de numere. Un număr pe care schema nu îl are dă negru și un avertisment.

## O culoare, de la deschis la închis {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Pentru cantități: cu cât mai închis, cu atât mai mult.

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

## Două sau trei culori, de la deschis la închis {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Tot pentru cantități. Literele reprezintă culorile: `bugn` merge de la albastru la verde,
`ylorrd` de la galben prin portocaliu la roșu.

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

### Alte scheme de acest fel {#purd}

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

## De la o culoare la alta {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Pentru valori cu un mijloc, precum „mai puțin” și „mai mult” decât de obicei: deschis la
mijloc, închis la ambele capete.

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

### Alte scheme de acest fel {#rdgy}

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

## Lucruri diferite {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Pentru grupuri care nu au o ordine. În `paired`, culorile vin câte două, una deschisă și una
închisă.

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

### Alte scheme de acest fel {#pastel2}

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

Acest produs include specificații și modele de culori create de Cynthia Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower și The
Pennsylvania State University.
