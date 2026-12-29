---
description: Používajte farby, ktoré sa k sebe hodia
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Farebné schémy

Farebná schéma je súbor farieb vybraných tak, aby sa k sebe dobre hodili. Vyberiete si
schému a namiesto názvov používate čísla.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Toto sú schémy z ColorBrewer, vytvorené pre mapy. Názov má dve časti: názov rodiny a
počet farieb, ktoré chcete. Najmenej ich je 3; najviac 8, 9, 11 alebo 12,
čo závisí od rodiny. `blues3` má teda tri modré a `blues9` ich má deväť. Vezmite najmenšiu, ktorá má farieb dosť: jej farby sa najľahšie
rozlišujú.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Schéma pre všetky farby uzla, hrany, klastra alebo grafu. Nastavte ju tam, kde čísla
používate: na grafe neplatí pre uzly a hrany.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` vezme jednu farbu z inej schémy. Názvy ako `red` popri číslach stále fungujú.
Číslo, ktoré schéma nemá, dá čiernu a varovanie.

## Jedna farba, od svetlej po tmavú {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Pre množstvá: čím tmavšia, tým viac.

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

## Dve alebo tri farby, od svetlej po tmavú {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Tiež pre množstvá. Písmená zastupujú farby: `bugn` ide od modrej po zelenú, `ylorrd` od
žltej cez oranžovú po červenú.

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

### Ďalšie takéto {#purd}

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

## Od jednej farby k druhej {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Pre hodnoty so stredom, napríklad „menej“ a „viac“ než zvyčajne: svetlé v strede, tmavé
na oboch koncoch.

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

### Ďalšie takéto {#rdgy}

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

## Rozdielne veci {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Pre skupiny, ktoré nemajú poradie. V `paired` idú farby po dvoch, jedna svetlá a jedna
tmavá.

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

### Ďalšie takéto {#pastel2}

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

Tento produkt obsahuje farebné špecifikácie a návrhy, ktoré vytvorila Cynthia Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower a The
Pennsylvania State University.
