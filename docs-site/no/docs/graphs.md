---
description: Skriv en graf, og lær hva en DOT-fil inneholder
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafer, noder og kanter

En DOT-fil beskriver én graf. Du gir nodene navn og sier hvilke som er forbundet.
Layoutmotoren bestemmer hvor alt skal stå.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Du trenger ikke å varsle om en node før du bruker den: den finnes så snart du nevner den.
Linjeskift og mellomrom betyr ingenting, og det gjør heller ikke et semikolon på slutten av
en setning.

## Rettet eller urettet {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Hver fil begynner med ett av to ord. I en `digraph` har kantene en retning, skrives `->`,
og får en pilspiss. I en `graph` har de ingen, og skrives `--`.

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

De to kan ikke blandes: `->` i en `graph` er en feil, og det er også `--` i en `digraph`.

Du kan gi grafen et navn, som i `digraph family { … }`. Navnet vises ikke i tegningen.
Disse ordene kan skrives med store bokstaver eller ikke. Det kan ikke navn på noder:
`a` og `A` er to noder.

## Noder {#syntax-node}

<KeywordFacts ids="syntax:node" />

Et navn for seg selv er en node. Navnet er også teksten dens, med mindre du gir den en
[etikett](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Å nevne en node igjen lager ikke en ny. Det er den samme noden, og du kan legge til noe på
den.

`node`, `edge`, `graph`, `digraph`, `subgraph` og `strict` har en egen betydning. For å
bruke et av dem som navn, [sett det i anførselstegn](./names#syntax-quoted-string).

## Flere noder på en gang {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Med komma mellom dem går attributtene som følger, til alle nodene. Graphviz-dokumentasjonen
nevner ikke dette.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Kanter {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

En kant forbinder to noder. Skriver du den to ganger, tegnes den to ganger; `strict`
hindrer det. En kant kan også begynne og ende ved den samme noden.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Kjeder {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

En rekke noder med en operator mellom hvert par lager alle kantene i én setning.
Attributter på slutten går til hver kant i kjeden.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Grupper {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Krøllparenteser står for alle nodene i dem. En kant fra en gruppe til en gruppe forbinder
hver node i den ene med hver node i den andre.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Tillater én kant mellom to noder, i hver retning. Når du skriver kanten igjen, går
attributtene til kanten som allerede finnes. Det hjelper når et program skriver filen og
kan komme til å gjenta seg selv.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## En tom graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

En graf uten noe i er tillatt. Tegningen er også tom. Skriv et navn mellom
krøllparentesene for å begynne.

```dot sample
graph {
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/lang.html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
