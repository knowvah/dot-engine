---
description: Använd färger som går bra ihop
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Färgscheman

Ett färgschema är en uppsättning färger valda för att gå bra ihop. Du väljer ett schema och
använder nummer i stället för namn.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Det här är ColorBrewers scheman, gjorda för kartor. Namnet har två delar: familjens namn, och
hur många färger du vill ha. Minst är det 3; mest är det 8, 9, 11 eller 12, vilket beror på
familjen. Så `blues3` har tre blå och `blues9` har nio. Ta det minsta som har tillräckligt
många: dess färger är lättast att skilja åt.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Schemat för alla färger på en nod, en kant, ett kluster eller grafen. Ange det där du använder
numren: på grafen gäller det inte för noderna och kanterna.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` tar en färg från ett annat schema. Namn som `red` fungerar fortfarande vid sidan av
numren. Ett nummer som schemat inte har ger svart och en varning.

## En färg, ljus till mörk {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

För mängder: ju mörkare, desto mer.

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

## Två eller tre färger, ljus till mörk {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Också för mängder. Bokstäverna står för färgerna: `bugn` går från blått till grönt, `ylorrd`
från gult via orange till rött.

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

### Fler av dessa {#purd}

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

## Från en färg till en annan {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

För värden med en mitt, som ”mindre” och ”mer” än vanligt: ljus i mitten, mörk i båda ändar.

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

### Fler av dessa {#rdgy}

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

## Olika saker {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

För grupper som inte har någon ordning. I `paired` kommer färgerna två och två, en ljus och en
mörk.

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

### Fler av dessa {#pastel2}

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

Den här produkten innehåller färgspecifikationer och formgivning utvecklade av Cynthia Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower och The
Pennsylvania State University.
