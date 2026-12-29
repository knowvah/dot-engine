---
description: Skriv en graf, og lær, hvad der står i en DOT-fil
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafer, knuder og kanter

En DOT-fil beskriver én graf. Du navngiver knuderne og siger, hvilke der er forbundet.
Layoutmotoren bestemmer, hvor det hele skal være.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Du behøver ikke at annoncere en knude, før du bruger den: den findes, så snart du nævner
den. Linjeskift og mellemrum betyder ingenting, og det gør et semikolon sidst i en sætning
heller ikke.

## Orienteret eller uorienteret {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Hver fil begynder med et af to ord. I en `digraph` har kanter en retning, skrives `->` og
får en pilespids. I en `graph` har de ingen, og de skrives `--`.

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

De to blandes ikke: `->` i en `graph` er en fejl, og det er `--` i en `digraph` også.

Du kan give grafen et navn, som i `digraph family { … }`. Navnet vises ikke i tegningen.
Disse ord kan skrives med store bogstaver eller ej. Det gælder ikke navne på knuder: `a` og
`A` er to knuder.

## Knuder {#syntax-node}

<KeywordFacts ids="syntax:node" />

Et navn alene er en knude. Navnet er også dens tekst, medmindre du giver den en
[etiket](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

At nævne en knude igen laver ikke en ny. Det er den samme knude, og du kan føje noget til
den.

`node`, `edge`, `graph`, `digraph`, `subgraph` og `strict` har deres egen betydning. Vil du
bruge et som navn, så [sæt det i anførselstegn](./names#syntax-quoted-string).

## Flere knuder på én gang {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Med kommaer mellem dem går de attributter, der følger, til alle knuderne.
Graphviz-dokumentationen nævner ikke dette.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Kanter {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

En kant forbinder to knuder. Skriver du den to gange, tegnes den to gange; `strict`
forhindrer det. En kant kan også begynde og slutte ved den samme knude.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Kæder {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

En række knuder med en operator mellem hver to laver alle kanterne i én sætning.
Attributter til sidst går til hver kant i kæden.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Grupper {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Krøllede parenteser står for alle knuder i dem. En kant fra en gruppe til en gruppe
forbinder hver knude i den ene med hver knude i den anden.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Tillader én kant mellem to knuder i hver retning. Når du skriver kanten igen, går dens
attributter til den kant, der er der. Det hjælper, når et program skriver filen og måske
gentager sig selv.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## En tom graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

En graf uden noget i er tilladt. Tegningen er også tom. Skriv et navn mellem de krøllede
parenteser for at begynde.

```dot sample
graph {
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/lang.html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
