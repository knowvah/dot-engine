---
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
description: Notaðu liti sem fara vel saman
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Litaskemu

Litaskema er safn lita sem eru valdir til að fara vel saman. Þú velur skema og notar tölur í
stað nafna.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Þetta eru skemu ColorBrewer, gerð fyrir landakort. Nafnið hefur tvo hluta: nafn fjölskyldunnar,
og hve marga liti þú vilt. Fæstir eru þeir 3; flestir eru þeir 8, 9, 11 eða 12, sem fer eftir
fjölskyldunni. Þannig hefur `blues3` þrjá bláa liti og `blues9` hefur níu. Taktu það minnsta sem hefur nógu marga: litina í því er auðveldast að
greina í sundur.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Skemað fyrir alla liti hnúts, leggs, klasa eða grafsins. Stilltu það þar sem þú notar tölurnar:
á grafinu gildir það ekki fyrir hnúta og leggi.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` tekur einn lit úr öðru skema. Nöfn eins og `red` virka áfram samhliða tölunum. Tala
sem skemað hefur ekki gefur svart og viðvörun.

## Einn litur, ljóst til dökks {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Fyrir magn: því dekkra, því meira.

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

## Tveir eða þrír litir, ljóst til dökks {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Einnig fyrir magn. Stafirnir standa fyrir litina: `bugn` fer frá bláu í grænt, `ylorrd` frá
gulu um appelsínugult í rautt.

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

### Fleiri slík {#purd}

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

## Frá einum lit til annars {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Fyrir gildi sem hafa miðju, svo sem „minna“ og „meira“ en venjulega: ljóst í miðjunni, dökkt
til beggja enda.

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

### Fleiri slík {#rdgy}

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

## Ólíkir hlutir {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Fyrir hópa sem hafa enga röð. Í `paired` koma litirnir tveir og tveir, einn ljós og einn
dökkur.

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

### Fleiri slík {#pastel2}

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

Þessi vara inniheldur litaskilgreiningar og hönnun eftir Cynthiu Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower, and The
Pennsylvania State University.
