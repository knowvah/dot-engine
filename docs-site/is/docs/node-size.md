---
description: Gerðu hnúta stærri, minni eða alla jafnstóra
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Stærð hnúta

Hnútur er eins stór og texti hans þarf, en ekki minni en `width` og `height`. Til að gefa
öllum hnútum sömu stærð skaltu stilla þau svo stór að hver texti rúmist.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Stærðir eru í **tommum** og tomma er 72 punktar. Það gildir um hnútana; sumar stillingar
fyrir klasa nota punkta.

## width og height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Það minnsta sem hnúturinn tekur. Hann stækkar samt þegar texti hans þarf meira. Til að fá
lítinn hnút skaltu hafa textann lítinn líka, eða sleppa honum með `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Hringur, ferningur og önnur regluleg form nota stærra gildið af þessum tveimur fyrir
hvort tveggja.

Á klasa skipta þau aðeins máli fyrir klasa með engu í, í fdp. Þar eru þau í punktum.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Með `true` hefur hnúturinn nákvæmlega þá stærð sem þú stillir, jafnvel þótt textinn
rúmist ekki. Þá stendur textinn út fyrir, með viðvörun.

Með `fixedsize=shape` fær útlínan líka nákvæmlega þá stærð, en uppsetningin skilur eftir
pláss fyrir textann.
Notaðu það fyrir lítil tákn með löngum nöfnum. Engin viðvörun kemur.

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

Plássið milli textans og útlínunnar. Ein tala gildir fyrir allar hliðar. Með tveimur, eins
og í `"0.5,0.1"`, er sú fyrri fyrir vinstri og hægri og sú seinni fyrir efri og neðri.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Minni spássía sést aðeins ef `width` og `height` leyfa það og þess vegna stillir `c`
`width=0`.

Annars staðar merkir hún annað, í öðrum einingum:

- **Á klasa:** plássið milli hnúta hans og jaðars hans, í punktum. Aðeins dot og fdp nota
  það og aðeins fyrri talan gildir.
- **Á grafinu:** autt svæði umhverfis teikninguna, í tommum.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/fixedsize/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
