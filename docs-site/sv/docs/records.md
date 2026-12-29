---
description: Dela upp en nod i fält
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Records

En record är en rektangel som är delad i fält, alla skrivna i en och samma etikett. Den går
snabbt att skriva, vilket gör den lämplig för enkla tabeller och datastrukturer.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Om du vill ha färger, ramar eller textstilar i enskilda fält, använd i stället en
[tabell](./html-tables). Den kan göra allt som en record kan, och mer.

## record och Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

De två skiljer sig bara åt i hörnen, som är runda i en `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

En record är alltid den här rektangeln. `sides`, `peripheries` och de andra
[polygoninställningarna](./polygons) gör ingenting.

## Fält {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` skiljer två fält åt.
- `{ … }` vänder riktningen. Fält bredvid varandra hamnar ovanpå varandra, och tvärtom. Du kan
  sätta klammerparenteser inuti klammerparenteser.
- `<name>` i början av ett fält ger det ett namn. Kanter kan sedan gå till det, som
  `node:name`. Namnet syns inte.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Med [`rankdir=LR`](./direction) vänds allt: fälten börjar ovanpå varandra.

Om du vill skriva något av tecknen `| { } < >` som text sätter du ett `\` framför det. Flera
blanksteg räknas som ett, om inte vart och ett har ett `\` framför sig. Om en klammerparentes
saknas blir det ett fel, och noden visar sitt namn i stället. Graphviz kommando `dot` ritar då
ingenting.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#record),
licensierad under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
