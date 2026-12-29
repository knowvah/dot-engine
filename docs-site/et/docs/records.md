---
description: Jagage sõlm väljadeks
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kirjed

Kirje on väljadeks jagatud ristkülik, mis kirjutatakse tervikuna ühte silti. Seda on lühike
kirja panna, mistõttu sobib see lihtsate tabelite ja andmestruktuuride jaoks.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Kui soovite üksikutele väljadele värve, ääriseid või tekstistiile, kasutage selle asemel
[tabelit](./html-tables). See suudab kõike, mida kirje, ja enamatki.

## record ja Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Need kaks erinevad ainult nurkade poolest, mis on kujul `Mrecord` ümarad.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Kirje on alati see ristkülik. `sides`, `peripheries` ja muud
[hulknurga sätted](./polygons) ei tee midagi.

## Väljad {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` eraldab kaks välja.
- `{ … }` pöörab suunda. Kõrvuti olevad väljad tulevad üksteise peale ja vastupidi.
  Looksulge saab panna looksulgude sisse.
- `<name>` välja alguses annab sellele nime. Servad saavad siis selle juurde minna kujul
  `node:name`. Nime ei näidata.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Määranguga [`rankdir=LR`](./direction) on kõik pööratud: väljad on alguses üksteise peal.

Et kirjutada mõnd märkidest `| { } < >` tekstina, pange selle ette `\`. Mitu tühikut loetakse
üheks, kui igaühe ees ei ole märki `\`. Kui mõni looksulg on puudu, tekib viga ja sõlm näitab
selle asemel oma nime. Graphvizi käsk `dot` ei joonista siis midagi.

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/shapes.html#record),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
