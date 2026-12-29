---
description: Een kant langer, korter of rechter maken
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lengte en gewicht van kanten

dot en de lay-out-engines met veren meten een kant op verschillende manieren, dus elk heeft
zijn eigen attribuut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| U gebruikt | Voor de lengte | Voor de trekkracht |
|---|---|---|
| dot | [`minlen`](#minlen), in rangen | [`weight`](#weight) |
| neato, fdp | [`len`](#len), in inches | [`weight`](#weight) |

In de andere lay-out-engines kunt u de lengte van een kant niet instellen.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Het kleinste aantal rangen tussen de twee knopen. Met `0` mogen ze op dezelfde rang staan.
Een breuk wordt afgekapt: `1.7` is `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Het is een minimum: de kant wordt langer als andere kanten de knopen uit elkaar duwen.

## len {#len}

<KeywordFacts ids="attribute:len" />

De lengte die de lay-out-engine de kant probeert te geven, van het midden van de ene knoop
tot dat van de andere. Het klopt zelden precies, omdat de kanten aan elkaar trekken.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Hoe belangrijk de kant is. In **dot** wordt een kant met een hoog gewicht korter en rechter.
Hier zet het `c` recht onder `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

In dot moet het een geheel getal zijn; `0` werkt ook, en betekent dat de kant er voor de
lay-out niet toe doet.

In **fdp** trekt een hoger gewicht de knopen naar de afstand waar `len` om vraagt. In
**neato** is dit alleen zo met [`mode=KK`](./neato#mode). In zijn andere modi, en in circo,
osage en sfdp, doet `weight` niets.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

In **twopi** telt een kant met `weight=0` niet mee wanneer de lay-out-engine de weg naar het
middelpunt zoekt.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/weight/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
