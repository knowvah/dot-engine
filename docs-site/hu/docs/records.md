---
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
description: Osszon mezőkre egy csúcsot
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rekordok

A rekord mezőkre osztott téglalap, amelyet egyetlen címkében ír le. Röviden leírható, ezért jó
egyszerű táblázatokhoz és adatszerkezetekhez.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Ha az egyes mezőkben színeket, szegélyeket vagy szövegstílusokat akar, inkább
[táblázatot](./html-tables) használjon. Az mindent tud, amit a rekord, és többet is.

## record és Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

A kettő csak a sarkokban tér el, amelyek az `Mrecord` esetében lekerekítettek.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

A rekord mindig ez a téglalap. A `sides`, a `peripheries` és a többi
[sokszög-beállítás](./polygons) hatástalan.

## Mezők {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- A `|` két mezőt választ el.
- A `{ … }` megfordítja az irányt. Az egymás melletti mezők egymás fölé kerülnek, és fordítva.
  Kapcsos zárójelekbe további kapcsos zárójeleket is tehet.
- A mező elején álló `<name>` nevet ad neki. Ekkor az élek ahhoz is vezethetnek, `node:name`
  alakban. A név nem látszik.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

[`rankdir=LR`](./direction) esetén minden elfordul: a mezők kezdetben egymás fölött vannak.

Ha a `| { } < >` karakterek valamelyikét szövegként akarja leírni, tegyen elé egy `\` jelet.
Több szóköz egynek számít, hacsak mindegyik előtt nem áll `\`. Ha egy kapcsos zárójel
hiányzik, hiba keletkezik, és a csúcs a nevét mutatja helyette. Ilyenkor a Graphviz `dot`
parancsa semmit sem rajzol.

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/doc/info/shapes.html#record) alapulnak, amelynek
licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
