---
description: Maak knopen groter, kleiner of allemaal even groot
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grootte van knopen

Een knoop is zo groot als zijn tekst nodig heeft, maar niet kleiner dan `width` en `height`.
Om alle knopen even groot te maken, stelt u deze zo groot in dat elke tekst past.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Groottes zijn in **inches**, en een inch is 72 punten. Dat geldt voor de knopen; sommige
instellingen voor clusters gebruiken punten.

## width en height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Het minste dat de knoop inneemt. Hij groeit toch wanneer zijn tekst meer nodig heeft. Om een
kleine knoop te krijgen, maakt u de tekst ook klein, of laat u hem weg met `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Een cirkel, een vierkant en andere regelmatige vormen gebruiken de grootste van de twee voor
beide.

Op een cluster tellen ze alleen voor een cluster waar niets in zit, in fdp. Daar zijn ze in
punten.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Met `true` heeft de knoop precies de grootte die u instelt, ook als de tekst niet past. Die
steekt dan uit, met een waarschuwing.

Met `fixedsize=shape` heeft ook de omtrek precies die grootte, maar de lay-out laat ruimte voor
de tekst. Gebruik het voor kleine symbolen met lange namen. Er is geen waarschuwing.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

De ruimte tussen de tekst en de omtrek. Eén getal geldt voor alle zijden. Met twee, zoals in
`"0.5,0.1"`, is het eerste voor links en rechts, en het tweede voor boven en onder.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Een kleinere marge is alleen te zien als `width` en `height` dat toelaten, en daarom stelt
`c` `width=0` in.

Elders betekent het iets anders, in andere eenheden:

- **Op een cluster:** de ruimte tussen zijn knopen en zijn rand, in punten. Alleen dot en
  fdp gebruiken het, en alleen het eerste getal telt.
- **Op de graaf:** lege ruimte rond de tekening, in inches.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/fixedsize/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
