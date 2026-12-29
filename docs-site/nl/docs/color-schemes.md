---
description: Kleuren gebruiken die goed bij elkaar passen
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kleurenschema’s

Een kleurenschema is een reeks kleuren die zijn uitgekozen om goed bij elkaar te passen. U
kiest een schema en gebruikt nummers in plaats van namen.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Dit zijn de schema's van ColorBrewer, gemaakt voor kaarten. De naam bestaat uit twee delen:
dat van de familie, en hoeveel kleuren u wilt. Het minst is 3; het meest is 8, 9, 11 of 12,
afhankelijk van de familie. Zo heeft `blues3` drie schakeringen blauw en `blues9` negen. Neem het
kleinste dat er genoeg heeft: de kleuren daarvan zijn het makkelijkst uit elkaar te houden.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Het schema voor alle kleuren van een knoop, een kant, een cluster of de graaf. Stel het in
waar u de nummers gebruikt: op de graaf geldt het niet voor de knopen en kanten.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` neemt één kleur uit een ander schema. Namen zoals `red` werken nog steeds naast de
nummers. Een nummer dat het schema niet heeft, geeft zwart en een waarschuwing.

## Eén kleur, van licht naar donker {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Voor hoeveelheden: hoe donkerder, hoe meer.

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

## Twee of drie kleuren, van licht naar donker {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Ook voor hoeveelheden. De letters staan voor de kleuren: `bugn` gaat van blauw naar groen,
`ylorrd` van geel via oranje naar rood.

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

### Meer hiervan {#purd}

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

## Van de ene kleur naar de andere {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Voor waarden met een midden, zoals “minder” en “meer” dan gewoonlijk: licht in het midden,
donker aan beide uiteinden.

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

### Meer hiervan {#rdgy}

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

## Verschillende dingen {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Voor groepen die geen volgorde hebben. In `paired` komen de kleuren in paren, één licht en
één donker.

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

### Meer hiervan {#pastel2}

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

Dit product bevat kleurspecificaties en ontwerpen die zijn ontwikkeld door Cynthia Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower en The
Pennsylvania State University.
