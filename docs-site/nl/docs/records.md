---
description: Splits een knoop in velden
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Records

Een record is een rechthoek die in velden is verdeeld, allemaal in één label geschreven. Het
is kort om te schrijven, en daardoor geschikt voor eenvoudige tabellen en
gegevensstructuren.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Gebruik voor kleuren, randen of tekststijlen in afzonderlijke velden in plaats daarvan een
[tabel](./html-tables). Die kan alles wat een record kan, en meer.

## record en Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

De twee verschillen alleen in de hoeken, die in een `Mrecord` rond zijn.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Een record is altijd deze rechthoek. `sides`, `peripheries` en de andere
[instellingen voor veelhoeken](./polygons) doen niets.

## Velden {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` scheidt twee velden.
- `{ … }` draait de richting. Velden die naast elkaar staan, komen boven elkaar te staan, en
  andersom. U kunt accolades binnen accolades zetten.
- `<name>` aan het begin van een veld geeft het een naam. Kanten kunnen er dan heen gaan, als
  `node:name`. De naam is niet te zien.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Met [`rankdir=LR`](./direction) is alles gedraaid: velden staan dan om te beginnen boven
elkaar.

Om een van de tekens `| { } < >` als tekst te schrijven, zet u er een `\` voor. Meerdere
spaties tellen als één, tenzij voor elke spatie een `\` staat. Als een accolade ontbreekt, is
er een fout, en toont de knoop in plaats daarvan zijn naam. De opdracht `dot` van Graphviz
tekent dan niets.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/shapes.html#record), gepubliceerd onder
de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
