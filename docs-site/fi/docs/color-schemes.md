---
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
description: Käytä värejä, jotka sopivat hyvin yhteen
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Väriteemat

Väriteema on joukko värejä, jotka on valittu sopimaan hyvin yhteen. Valitset teeman ja käytät
numeroita nimien sijaan.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Nämä ovat ColorBrewerin teemat, jotka on tehty karttoja varten. Nimessä on kaksi osaa: perheen
nimi ja se, montako väriä haluat. Vähintään 3; enintään 8, 9, 11 tai 12, mikä riippuu
perheestä. Niinpä `blues3`-teemassa on kolme sinistä ja `blues9`-teemassa yhdeksän. Ota pienin,
jossa on tarpeeksi: sen värit on helpointa erottaa toisistaan.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Teema solmun, kaaren, klusterin tai graafin kaikille väreille. Aseta se siellä, missä käytät
numeroita: graafissa asetettuna se ei koske solmuja eikä kaaria.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` ottaa yhden värin toisesta teemasta. Nimet, kuten `red`, toimivat edelleen numeroiden
rinnalla. Numero, jota teemassa ei ole, antaa mustan ja varoituksen.

## Yksi väri, vaaleasta tummaan {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Määriä varten: mitä tummempi, sitä enemmän.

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

## Kaksi tai kolme väriä, vaaleasta tummaan {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Myös määriä varten. Kirjaimet tarkoittavat värejä: `bugn` kulkee sinisestä vihreään, `ylorrd`
keltaisesta oranssin kautta punaiseen.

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

### Lisää näitä {#purd}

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

## Väristä toiseen {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Arvoille, joilla on keskikohta, kuten ”vähemmän” ja ”enemmän” kuin tavallisesti: vaalea
keskellä, tumma kummassakin päässä.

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

### Lisää näitä {#rdgy}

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

## Eri asiat {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Ryhmille, joilla ei ole järjestystä. `paired`-teemassa värit tulevat pareittain, yksi vaalea ja
yksi tumma.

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

### Lisää näitä {#pastel2}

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

Tämä tuote sisältää Cynthia Brewerin kehittämiä värimäärittelyjä ja -malleja
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower ja The
Pennsylvania State University.
