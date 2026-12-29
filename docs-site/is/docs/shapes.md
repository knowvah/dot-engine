---
description: Veldu lögun á hnút
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lögun hnúta

Hnútur er sporbaugur þar til þú segir annað. Stilltu `shape` á einum hnút, eða á þeim
öllum með `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Fleiri form eru á eigin síðum: [skrár, gagnagrunnar og íhlutir](./symbol-shapes),
[tilbúin líffræði](./biology-shapes), [marghyrningar](./polygons),
[færslur (record)](./records) og [töflur](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Hnúturinn stækkar þar til texti hans rúmast innan útlínunnar. Því verða form með skáhallar
hliðar, eins og þríhyrningur eða stjarna, miklu stærri en rétthyrningur með sama texta.
[Stærð hnúta](./node-size) sýnir hvernig má breyta því.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Skrifaðu nöfnin nákvæmlega eins og þau eru hér: `Box` er ekki `box`. Fyrir nafn sem er
ekki til færðu rétthyrning og viðvörun.

## Rétthyrningar {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` og `rectangle` eru þrjú nöfn á sömu löguninni. `square` hefur jafnlangar
hliðar, svo það verður jafnhátt og texti þess er breiður.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Ávöl form {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` er annað nafn á `ellipse`. `egg` er breiðara að neðan.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Þríhyrningar og tíglar {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` í nafni þýðir á hvolfi. Tígull er oft notaður fyrir ákvörðun.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Fjórar skáhallar hliðar {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Í flæðiritum er samsíðungur oft notaður fyrir inntak og úttak.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Fimm til átta hliðar {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Fyrir fleiri hliðar, eða marghyrning sem hallast, sjá
[þína eigin marghyrninga](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Hús og stjörnur {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Engin útlína {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` og `none` eru eins: aðeins textinn, með því plássi umhverfis sem rétthyrningur
hefði. `plain` hefur ekkert pláss umhverfis, svo leggir koma alveg upp að textanum. Notaðu
það fyrir [töflur](./html-tables). `underline` teiknar eina línu fyrir neðan.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Útlínan kemur aftur í einu tilviki: með [`style=filled`](./fills#filled) er bakgrunnurinn
fylltur rétthyrningur.

## point {#point}

<KeywordFacts ids="shape:point" />

Lítill depill, fyrir stað þar sem leggir mætast eða graf byrjar. Hann sýnir ekki merki sitt.
Stilltu `width` til að stækka hann. Ef þú stillir `height` líka gildir minna gildið af
þessum tveimur.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Nokkrar útlínur {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Skýringarmyndir af stöðuvélum nota tvöfaldan hring fyrir endann. Til að gefa öðru formi
aðra útlínu skaltu nota [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Útlínur með aukalínum {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Þessi byrja á stóru `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/shapes.html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
