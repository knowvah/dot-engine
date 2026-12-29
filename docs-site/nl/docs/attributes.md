---
description: Stel een attribuut in op één ding, of op alles wat volgt
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Attributen instellen

Alles aan het uiterlijk van een graaf is een attribuut: een naam en een waarde. U kunt er
een instellen op één knoop of kant, op alle die volgen, of op de hele graaf.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Een attribuut dat Graphviz niet kent, wordt genegeerd, zonder waarschuwing. Als er niets
gebeurt, controleer dan de spelling. Namen van attributen zijn hoofdlettergevoelig: `color`
werkt, `Color` niet.

## Op één knoop of kant {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Zet de attributen tussen vierkante haken na de knoop of kant. Ertussen komt een komma, een
puntkomma of alleen een spatie.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Wanneer u hetzelfde attribuut twee keer instelt, telt het laatste.

## Meerdere lijsten {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

De ene lijst na de andere doet hetzelfde als één lange lijst. Programma's die DOT schrijven,
vinden dit gemakkelijker.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Op alles wat volgt {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` stelt attributen in voor alle knopen, `edge [ … ]` voor alle kanten, en
`graph [ … ]` voor de graaf en zijn clusters.

Ze gelden **vanaf die regel**. Knopen en kanten die er al zijn, veranderen niet. Hier is `a`
vóór de regel gemaakt, en blijft zoals hij was.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Wat u op één knoop of kant instelt, gaat vóór wat u voor alle instelt.

## Op de graaf zelf {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Zonder haken hoort een attribuut bij de graaf, of bij het cluster waarin u het schrijft.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Een cluster neemt de attributen over die de graaf heeft wanneer het cluster begint. Dus
`color=red` bovenaan kleurt ook de randen van de clusters eronder.

## Alleen in één deel {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Wat u binnen een `subgraph` voor alle instelt, stopt bij de sluitende accolade. Gebruik er
een om enkele knopen op te maken. Zelf tekent het niets, tenzij het een
[cluster](./clusters) is.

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

Het woord `subgraph` en een naam zijn optioneel: `{ node [shape=box]; a; b }` doet
hetzelfde. Een knoop die er al is, houdt zijn uiterlijk wanneer u hem in een subgraaf
opnieuw noemt.

## Ja of nee {#type-bool}

<KeywordFacts ids="type:bool" />

Attributen die aan of uit zijn, nemen `true` en `false`. `yes`, `no` en gehele getallen
werken ook, waarbij `0` uit is. Al het andere, zoals `on`, telt als `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/lang.html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
