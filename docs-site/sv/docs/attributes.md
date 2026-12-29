---
description: Ange ett attribut för en sak, eller för allt som följer
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ange attribut

Allt som rör en grafs utseende är ett attribut: ett namn och ett värde. Du kan ange det för en
enskild nod eller kant, för alla som följer, eller för hela grafen.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Ett attribut som Graphviz inte känner till ignoreras, utan någon varning. Om inget händer,
kontrollera stavningen. Namn på attribut är skiftlägeskänsliga: `color` fungerar, `Color` gör
det inte.

## För en nod eller kant {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Skriv attributen inom hakparenteser efter noden eller kanten. Mellan dem står ett kommatecken,
ett semikolon eller bara ett blanksteg.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Anger du samma attribut två gånger gäller det sista.

## Flera listor {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

En lista efter en annan gör samma sak som en enda lång lista. Program som skriver DOT tycker
att det är enklare.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## För allt som följer {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` anger attribut för alla noder, `edge [ … ]` för alla kanter, och `graph [ … ]`
för grafen och dess kluster.

De gäller **från den raden och framåt**. Noder och kanter som redan finns ändras inte. Här
skapas `a` före raden, och förblir som den var.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Det du anger för en enskild nod eller kant går före det du anger för alla.

## För själva grafen {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Utan hakparenteser tillhör ett attribut grafen, eller det kluster du skriver det i.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Ett kluster tar över de attribut som grafen har när klustret börjar. Därför färgar
`color=red` högst upp också ramarna runt klustren nedanför.

## Bara i en del {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Det du anger för alla inuti en `subgraph` upphör vid dess avslutande klammerparentes. Använd
en sådan för att ge några av noderna en stil. Den ritar ingenting själv, om den inte är ett
[kluster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Ordet `subgraph` och ett namn är valfria: `{ node [shape=box]; a; b }` gör samma sak. En nod
som redan finns behåller sitt utseende när du namnger den igen i en delgraf.

## Ja eller nej {#type-bool}

<KeywordFacts ids="type:bool" />

Attribut som är på eller av tar `true` och `false`. `yes`, `no` och heltal fungerar också, där
`0` är av. Allt annat, till exempel `on`, räknas som `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/lang.html), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
