---
description: Netwerken tekenen, en lengtes en overlappingen aanpassen, stap voor stap
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Zelfstudie: netwerken tekenen

Computers in een netwerk, of mensen die elkaar kennen, hebben geen boven- en geen
onderkant. Voor zulke grafen is er neato. Deze zelfstudie laat zien hoe u het gebruikt, en
hoe u het helpt als een tekening nog niet goed is. Als DOT nieuw voor u is, begin dan met
[uw eerste tekeningen](./tutorial-dot).

## Een graaf zonder pijlen

Schrijf `graph` in plaats van `digraph`, en `--` in plaats van `->`. `layout=neato` kiest
de lay-out-engine.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Labels, vormen, kleuren en lettertypen werken zoals in dot. Er zijn geen niveaus, dus
`rankdir` en `rank` doen niets.

U kunt `layout` ook weglaten en de lay-out-engine kiezen op de plek waar u de graaf tekent,
zoals de voorbeelden hieronder doen. [Een lay-out-engine kiezen](./engines) legt uit hoe.

## Veren

neato stelt zich een veer voor tussen elke twee knopen. Hoe meer kanten er nodig zijn om
van de ene naar de andere te komen, hoe langer de veer. Daarna verplaatst het de knopen
totdat de veren zo ontspannen zijn als maar kan. Knopen die in de graaf dicht bij elkaar
liggen, liggen dus ook in de tekening dicht bij elkaar, en kanten hebben ongeveer dezelfde
lengte.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Langere en kortere kanten

`len` is de lengte die een kant zou moeten hebben, in inches. Zonder dit attribuut is dat
`1`. Hier is één kant twee keer zo lang als de andere:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato komt zo dicht in de buurt als het kan, maar de andere veren trekken ook.

Een kant met `style=invis` wordt niet getekend, maar zijn veer is er wel. Gebruik er een om
twee knopen bij elkaar of uit elkaar te houden. De `weight` van een kant doet hier niets,
tenzij u ook `mode=KK` instelt. Zie [Lengte en gewicht van kanten](./edge-length).

## Een andere start

neato begint vanaf plaatsen die er willekeurig uitzien, maar elke keer dezelfde zijn.
Dezelfde tekst geeft dus dezelfde tekening. Als kanten elkaar kruisen terwijl dat niet
hoeft, probeer dan een andere start: een getal, of `self`, dat eerst een snelle lay-out
maakt. Haal hier `start=self` weg, en twee kanten kruisen elkaar:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Het is normaal om een paar getallen te proberen en de beste tekening te houden.
[Meer over `start`](./positions#start).

## Vaste plaatsen

`pos` zegt waar een knoop staat, in inches, eerst naar rechts en dan omhoog. Met een `!`
aan het eind blijft de knoop daar. neato zoekt plaatsen voor de andere.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Gebruik dit voor een kaart, of om de belangrijke knopen te houden waar lezers ze
verwachten. [Uw eigen posities](./positions) vertelt meer.

## Knopen boven op elkaar

neato kijkt naar het midden van elke knoop, niet naar zijn grootte. Grote labels kunnen
elkaar dan bedekken. `overlap=false` schuift de knopen daarna uit elkaar, en `sep` zegt
hoeveel ruimte er om ze heen moet blijven.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Overlapping verwijderen](./overlap) somt de andere manieren op.

## Kanten om knopen heen

Kanten zijn rechte lijnen, ook waar een knoop in de weg staat. Met `splines=true` gaan ze
eromheen. Daarvoor mogen de knopen elkaar niet overlappen: als ze dat doen, stel dan ook
`overlap=false` in.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Kantroutering](./routing) laat de andere soorten lijnen zien.

## Alles bij elkaar

Deze tekening laat zien wat een school in haar database bijhoudt: rechthoeken zijn dingen,
ellipsen zijn wat er over die dingen bekend is, en ruiten zeggen hoe ze bij elkaar horen.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Hoe verder

- **Meer dan een paar honderd knopen?** [sfdp](./sfdp) is gemaakt voor grote grafen.
- **Een ring, of ringen om een middelpunt?** Zie [circo en twopi](./circo-twopi).
- **Fijnere controle:** [neato](./neato) heeft de instellingen voor hoe het zoekt, en
  wanneer het stopt.
- **Op uw eigen site:** [Een plugin kiezen](./plugins).

De methode is beschreven in
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Deze zelfstudie is bewerkt uit
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) van Stephen C.
North, onderdeel van de Graphviz-documentatie,
gepubliceerd onder de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
