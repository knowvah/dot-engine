---
description: Zeggen waar knopen komen, en alleen tekenen
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Uw eigen posities

U kunt enkele knopen vastzetten en de lay-out-engine de andere laten plaatsen. Of u geeft
alle posities op, en dot-engine tekent alleen.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Waar het midden van een knoop ligt: `x,y`, met `y` naar boven. De eenheid hangt af van de
lay-out-engine.

- In **neato** en **fdp** zijn het inches. De knoop begint daar, maar verschuift. Met een
  `!` aan het eind blijft hij staan.
- In **nop** zijn het punten, en de knoop verschuift nooit.

De andere lay-out-engines negeren het. De tekening wordt zo verschoven dat ze linksonder
begint, dus alleen de afstanden doen ertoe.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Op een kant bevat `pos` de punten van zijn lijn. Alleen `nop2` leest dat.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Hetzelfde als de `!`, maar voor veel knopen tegelijk.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Hoeveel van uw eenheden een inch vormen. Met `72` kunt u punten schrijven.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop en nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Twee namen voor één lay-out-engine. Die houdt alle knopen waar ze zijn en zoekt alleen de
lijnen voor de kanten. Gebruik hem voor een graaf die al een lay-out heeft, zoals in de
uitvoer van [`dot`](./formats#dot). Als een knoop geen `pos` heeft, is dat een fout.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Hetzelfde in Graphviz is `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Behoudt ook de lijnen van de kanten en de plaatsen van de labels, als de graaf die heeft.
Hetzelfde als `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Laat de getallen zoals ze zijn in plaats van de tekening naar linksonder te verschuiven. In
dot-engine doet alleen `nop` dit; neato negeert het, al is dat in Graphviz niet zo. U ziet
het in de tekstformaten, waar de posities staan.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Waar de knopen zijn voordat de lay-out-engine begint. Een andere start kan een andere
tekening geven. Als de uwe verward oogt, probeer dan een paar getallen.

- **Een getal** strooit de knopen uit. Hetzelfde getal geeft dezelfde tekening.
- **`regular`** zet ze op een cirkel.
- **`self`** laat neato zelf een start zoeken.
- **`random`**: in Graphviz elke keer een andere tekening. In dot-engine is het altijd
  dezelfde.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Draait de tekening zo dat de eerste kant horizontaal ligt, met de eerste knoop links. Een
getal is de hoek die de kant in plaats daarvan krijgt.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim en dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Hoeveel dimensies de lay-out heeft. Met `3` heeft de lay-out-engine meer ruimte om de graaf
te ontwarren, en ziet u het resultaat van bovenaf. `dimen` is hoeveel ervan voor de uitvoer
worden bewaard. Als u alleen `dimen` instelt, geldt het voor beide.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

De derde coördinaat, voor `dim=3`. Ze wordt naar de uitvoer geschreven, maar een tekening
toont ze niet.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/pos/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
