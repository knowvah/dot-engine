---
description: Skiptu hnút upp í reiti
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Færslur (record)

Færsla (record) er rétthyrningur sem er skipt í reiti, sem allir eru skrifaðir í eitt
merki. Hún er fljótskrifuð, sem gerir hana góða fyrir einfaldar töflur og gagnagrindur.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Fyrir liti, jaðra eða textastíla í stökum reitum skaltu nota
[töflu](./html-tables) í staðinn. Hún getur allt sem færsla getur, og meira.

## record og Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Þau tvö eru aðeins ólík í hornunum, sem eru rúnnuð í `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Færsla er alltaf þessi rétthyrningur. `sides`, `peripheries` og hinar
[marghyrningastillingarnar](./polygons) gera ekkert.

## Reitir {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` aðskilur tvo reiti.
- `{ … }` snýr stefnunni. Reitir sem eru hlið við hlið raðast þá hver ofan á annan, og
  öfugt. Þú getur sett slaufusviga inn í slaufusviga.
- `<name>` í byrjun reits gefur honum nafn. Þá geta leggir farið að honum, sem
  `node:name`. Nafnið sést ekki.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Með [`rankdir=LR`](./direction) snýst allt: reitir byrja þá hver ofan á öðrum.

Til að skrifa einn af stöfunum `| { } < >` sem texta skaltu setja `\` fyrir framan hann.
Mörg bil teljast eitt, nema hvert þeirra hafi `\` fyrir framan. Ef slaufusviga vantar
kemur villa og hnúturinn sýnir nafn sitt í staðinn. Skipunin `dot` í Graphviz teiknar þá
ekkert.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/shapes.html#record), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
