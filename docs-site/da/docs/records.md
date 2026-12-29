---
description: Del en knude i felter
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Records

En record er et rektangel, der er delt i felter, alle skrevet i én etiket. Den er kort at
skrive, og det gør den god til enkle tabeller og datastrukturer.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Til farver, rammer eller tekststile i enkelte felter skal du i stedet bruge en
[tabel](./html-tables). Den kan alt, hvad en record kan, og mere.

## record og Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

De to er kun forskellige i hjørnerne, som er runde i en `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

En record er altid dette rektangel. `sides`, `peripheries` og de andre
[polygonindstillinger](./polygons) gør ingenting.

## Felter {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` adskiller to felter.
- `{ … }` vender retningen. Felter ved siden af hinanden kommer til at stå oven på
  hinanden, og omvendt. Du kan sætte krøllede parenteser inden i krøllede parenteser.
- `<name>` i begyndelsen af et felt giver det et navn. Kanter kan så gå til det, som
  `node:name`. Navnet vises ikke.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Med [`rankdir=LR`](./direction) er alt vendt: felter begynder oven på hinanden.

Vil du skrive et af tegnene `| { } < >` som tekst, så sæt en `\` foran det. Flere mellemrum
tæller som ét, medmindre hvert har en `\` foran. Mangler der en krøllet parentes, er der en
fejl, og knuden viser i stedet sit navn. Graphviz' kommando `dot` tegner så ingenting.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html#record), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
