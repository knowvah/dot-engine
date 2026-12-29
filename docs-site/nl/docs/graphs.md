---
description: Schrijf een graaf, en leer wat er in een DOT-bestand staat
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafen, knopen en kanten

Een DOT-bestand beschrijft één graaf. U noemt de knopen en zegt welke met elkaar verbonden
zijn. De lay-out-engine beslist waar alles komt.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

U hoeft een knoop niet aan te kondigen voordat u hem gebruikt: hij bestaat zodra u hem
noemt. Regeleinden en spaties betekenen niets, en een puntkomma aan het einde van een
statement ook niet.

## Gericht of ongericht {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Elk bestand begint met een van twee woorden. In een `digraph` hebben kanten een richting,
worden ze als `->` geschreven, en krijgen ze een pijlpunt. In een `graph` hebben ze er geen,
en worden ze als `--` geschreven.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

De twee gaan niet door elkaar: `->` in een `graph` is een fout, en `--` in een `digraph` ook.

U kunt de graaf een naam geven, zoals in `digraph family { … }`. De naam is niet te zien in
de tekening. Deze woorden mogen wel of niet in hoofdletters. Namen van knopen niet: `a` en
`A` zijn twee knopen.

## Knopen {#syntax-node}

<KeywordFacts ids="syntax:node" />

Een losse naam is een knoop. De naam is ook zijn tekst, tenzij u hem een
[label](./labels) geeft.

```dot sample
graph {
  apple; pear
  plum
}
```

Een knoop nog eens noemen maakt geen tweede. Het is dezelfde knoop, en u kunt er iets aan
toevoegen.

`node`, `edge`, `graph`, `digraph`, `subgraph` en `strict` hebben een eigen betekenis. Om
er een als naam te gebruiken,
[zet u het tussen aanhalingstekens](./names#syntax-quoted-string).

## Meerdere knopen tegelijk {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Met komma's ertussen gaan de attributen die volgen naar alle knopen. De
Graphviz-documentatie vermeldt dit niet.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Kanten {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Een kant verbindt twee knopen. Twee keer schrijven tekent hem twee keer; `strict` voorkomt
dat. Een kant kan ook bij dezelfde knoop beginnen en eindigen.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Ketens {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Een rij knopen met een operator tussen elk tweetal maakt alle kanten in één statement.
Attributen aan het einde gaan naar elke kant in de keten.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Groepen {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Accolades staan voor elke knoop erin. Een kant van een groep naar een groep verbindt elke
knoop van de ene met elke knoop van de andere.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Staat één kant tussen twee knopen toe, in elke richting. Wanneer u de kant opnieuw schrijft,
gaan zijn attributen naar de kant die er al is. Dat helpt wanneer een programma het bestand
schrijft en zichzelf kan herhalen.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Een lege graaf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Een graaf met niets erin is toegestaan. De tekening is dan ook leeg. Typ een naam tussen de
accolades om te beginnen.

```dot sample
graph {
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/lang.html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
