---
description: Tehke sõlmed suuremaks, väiksemaks või kõik ühesuuruseks
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sõlmede suurus

Sõlm on nii suur, kui selle tekst vajab, kuid mitte väiksem kui `width` ja `height`. Et anda
kõigile sõlmedele sama suurus, määrake need nii suureks, et iga tekst mahub ära.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Suurused on **tollides** ja toll on 72 punkti. See kehtib sõlmede kohta; mõned klastrite
sätted kasutavad punkte.

## width ja height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Vähim, mille sõlm võtab. See kasvab siiski, kui tekst vajab rohkem. Väikese sõlme saamiseks
tehke ka tekst väikeseks või jätke see ära määranguga `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Ring, ruut ja muud korrapärased kujud kasutavad mõlemaks neist kahest suuremat.

Klastril loevad need ainult siis, kui selles pole midagi, mootoris fdp. Seal on need
punktides.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Väärtusega `true` on sõlmel täpselt teie määratud suurus, isegi kui tekst ei mahu. Siis
ulatub tekst välja ja antakse hoiatus.

Määranguga `fixedsize=shape` on ka kontuur täpselt selle suurusega, kuid paigutus jätab
tekstile ruumi. Kasutage seda väikeste
sümbolite jaoks, millel on pikad nimed. Hoiatust ei anta.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Ruum teksti ja kontuuri vahel. Üks arv kehtib kõigile külgedele. Kui neid on kaks, nagu
väärtuses `"0.5,0.1"`, on esimene vasaku ja parema külje ning teine ülemise ja alumise jaoks.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Väiksem veeris on näha ainult siis, kui `width` ja `height` seda lubavad, mistõttu `c` määrab
`width=0`.

Mujal tähendab see midagi muud ja on teistes ühikutes:

- **Klastril:** ruum selle sõlmede ja äärise vahel, punktides. Seda kasutavad ainult dot ja
  fdp ning loeb ainult esimene arv.
- **Graafil:** tühi ruum joonise ümber, tollides.

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/fixedsize/),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
