---
description: Skriv en graf, och lär dig vad en DOT-fil innehåller
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafer, noder och kanter

En DOT-fil beskriver en graf. Du namnger noderna och säger vilka som hör ihop.
Layoutmotorn bestämmer var allt hamnar.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Du behöver inte annonsera en nod innan du använder den: den finns så fort du namnger den.
Radbrytningar och blanksteg betyder ingenting, och det gör inte heller ett semikolon i slutet
av en sats.

## Riktad eller oriktad {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Varje fil börjar med ett av två ord. I en `digraph` har kanterna en riktning, skrivs `->` och
får en pilspets. I en `graph` har de ingen, och skrivs `--`.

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

De två går inte att blanda: `->` i en `graph` är ett fel, och det är `--` i en `digraph`
också.

Du kan ge grafen ett namn, som i `digraph family { … }`. Namnet syns inte i ritningen. De här
orden kan skrivas med versaler eller inte. Det gäller inte namn på noder: `a` och `A` är två
noder.

## Noder {#syntax-node}

<KeywordFacts ids="syntax:node" />

Ett ensamt namn är en nod. Namnet är också dess text, om du inte ger den en
[etikett](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Att namnge en nod igen skapar inte en till. Det är samma nod, och du kan lägga till saker på
den.

`node`, `edge`, `graph`, `digraph`, `subgraph` och `strict` har en egen betydelse. Om du vill
använda något av dem som namn, [sätt det inom citattecken](./names#syntax-quoted-string).

## Flera noder på en gång {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Med kommatecken mellan dem går attributen som följer till alla noderna. Graphviz-dokumentationen
nämner inte detta.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Kanter {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

En kant förbinder två noder. Skriver du den två gånger ritas den två gånger; `strict`
förhindrar det. En kant kan också börja och sluta vid samma nod.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Kedjor {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

En rad noder med en operator mellan varje par skapar alla kanterna i en enda sats. Attribut i
slutet går till varje kant i kedjan.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Grupper {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Klammerparenteser står för alla noder inom dem. En kant från en grupp till en grupp förbinder
varje nod i den ena med varje nod i den andra.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Tillåter en kant mellan två noder, i vardera riktningen. När du skriver kanten igen går dess
attribut till kanten som redan finns. Det hjälper när ett program skriver filen och kan
upprepa sig.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## En tom graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

En graf utan något i sig är tillåten. Ritningen blir också tom. Skriv ett namn mellan
klammerparenteserna för att börja.

```dot sample
graph {
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/lang.html), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
