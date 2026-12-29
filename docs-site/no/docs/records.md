---
description: Del en node i felt
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Records

En record er et rektangel som er delt i felt, alt skrevet i én etikett. Den er rask å
skrive, noe som gjør den god for enkle tabeller og datastrukturer.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

For farger, rammer eller tekststiler i enkelte felt, bruk heller en
[tabell](./html-tables). Den kan gjøre alt en record kan, og mer.

## record og Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

De to skiller seg bare i hjørnene, som er runde i en `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

En record er alltid dette rektangelet. `sides`, `peripheries` og de andre
[polygoninnstillingene](./polygons) gjør ingenting.

## Felt {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` skiller to felt.
- `{ … }` snur retningen. Felt ved siden av hverandre blir stående oppå hverandre, og
  omvendt. Du kan sette krøllparenteser inni krøllparenteser.
- `<name>` i begynnelsen av et felt gir det et navn. Kanter kan da gå til det, som
  `node:name`. Navnet vises ikke.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Med [`rankdir=LR`](./direction) er alt snudd: feltene begynner oppå hverandre.

For å skrive ett av tegnene `| { } < >` som tekst setter du en `\` foran det. Flere
mellomrom teller som ett, med mindre hvert har en `\` foran. Hvis en krøllparentes mangler,
blir det en feil, og noden viser navnet sitt i stedet. Graphviz sin `dot`-kommando tegner
da ingenting.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/shapes.html#record), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
