---
description: Kasutage värve, mis sobivad hästi kokku
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Värviskeemid

Värviskeem on värvide kogum, mis on valitud hästi kokku sobima. Valite skeemi ja kasutate
nimede asemel numbreid.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Need on ColorBreweri skeemid, tehtud kaartide jaoks. Nimel on kaks osa: perekonna oma ja
see, mitu värvi soovite. Vähim on 3; suurim on 8, 9, 11 või 12, mis oleneb perekonnast.
Nii on `blues3` skeemis kolm sinist ja `blues9` skeemis üheksa. Võtke väikseim, milles neid on piisavalt: selle värve on
kõige lihtsam eristada.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Skeem sõlme, serva, klastri või graafi kõigi värvide jaoks. Määrake see seal, kus numbreid
kasutate: graafil ei loe see sõlmede ja servade jaoks.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` võtab ühe värvi teisest skeemist. Nimed nagu `red` toimivad numbrite kõrval
endiselt. Number, mida skeemis pole, annab musta värvi ja hoiatuse.

## Üks värv, heledast tumedani {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Koguste jaoks: mida tumedam, seda rohkem.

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

## Kaks või kolm värvi, heledast tumedani {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Samuti koguste jaoks. Tähed tähistavad värve: `bugn` läheb sinisest roheliseks, `ylorrd`
kollasest üle oranži punaseks.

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

### Veel selliseid {#purd}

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

## Ühest värvist teise {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Väärtuste jaoks, millel on keskpunkt, näiteks tavalisest „vähem“ ja „rohkem“: keskel hele,
mõlemas otsas tume.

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

### Veel selliseid {#rdgy}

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

## Erinevad asjad {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Rühmade jaoks, millel pole järjekorda. Skeemis `paired` on värvid paarikaupa, üks hele ja
üks tume.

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

### Veel selliseid {#pastel2}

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

See toode sisaldab Cynthia Breweri (<http://colorbrewer.org/>) välja töötatud
värvispetsifikatsioone ja kujundusi. Copyright © 2002 Cynthia Brewer, Mark Harrower ja The
Pennsylvania State University.
