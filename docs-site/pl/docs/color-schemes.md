---
description: Używaj kolorów, które dobrze do siebie pasują
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Schematy kolorów

Schemat kolorów to zestaw kolorów dobranych tak, aby dobrze do siebie pasowały. Wybierasz
schemat i używasz liczb zamiast nazw.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Są to schematy ColorBrewer, stworzone dla map. Nazwa ma dwie części: nazwę rodziny oraz liczbę
kolorów, które chcesz. Najmniej to 3; najwięcej to 8, 9, 11 albo 12, zależnie od rodziny.
Tak więc `blues3` ma trzy odcienie niebieskiego, a `blues9` ma dziewięć. Weź najmniejszy, który ma ich dość: jego kolory najłatwiej
odróżnić.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Schemat dla wszystkich kolorów węzła, krawędzi, klastra lub grafu. Ustaw go tam, gdzie używasz
liczb: na grafie nie liczy się dla węzłów i krawędzi.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` bierze jeden kolor z innego schematu. Nazwy takie jak `red` nadal działają obok liczb.
Liczba, której schemat nie ma, daje czarny i ostrzeżenie.

## Jeden kolor, od jasnego do ciemnego {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Dla ilości: im ciemniej, tym więcej.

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

## Dwa lub trzy kolory, od jasnego do ciemnego {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Również dla ilości. Litery oznaczają kolory: `bugn` przechodzi od niebieskiego do zielonego,
`ylorrd` od żółtego przez pomarańczowy do czerwonego.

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

### Więcej takich {#purd}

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

## Od jednego koloru do drugiego {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Dla wartości ze środkiem, takich jak „mniej” i „więcej” niż zwykle: jasne pośrodku, ciemne na obu
końcach.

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

### Więcej takich {#rdgy}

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

## Różne rzeczy {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Dla grup, które nie mają kolejności. W `paired` kolory występują parami, jeden jasny i jeden
ciemny.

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

### Więcej takich {#pastel2}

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

Ten produkt zawiera specyfikacje kolorów i projekty opracowane przez Cynthię Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower i The
Pennsylvania State University.
