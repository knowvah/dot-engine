---
description: Sig, hvor knuderne skal stå, og tegn kun
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dine egne positioner

Du kan låse nogle knuder fast og lade motoren placere de andre. Eller du kan angive alle
positioner, og dot-engine tegner kun.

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

Hvor midten af en knude er: `x,y`, med `y` opad. Enheden afhænger af motoren.

- I **neato** og **fdp** er det tommer. Knuden starter der, men flytter sig. Med et `!` til
  sidst bliver den.
- I **nop** er det punkter, og knuden flytter sig aldrig.

De andre motorer ignorerer den. Tegningen flyttes, så den starter nederst til venstre, så kun
afstandene betyder noget.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

På en kant indeholder `pos` punkterne på dens linje. Kun `nop2` læser det.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Det samme som `!`, men for mange knuder på én gang.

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

Hvor mange af dine enheder der går på en tomme. Med `72` kan du skrive punkter.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop og nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

To navne for én motor. Den beholder alle knuder, hvor de er, og finder kun linjerne til
kanterne. Brug den til en graf, der allerede har et layout, som i outputtet fra
[`dot`](./formats#dot). Hvis en knude ikke har nogen `pos`, er det en fejl.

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

Det samme i Graphviz er `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Beholder også kanternes linjer og etiketternes steder, hvis grafen har dem. Det samme som
`neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Lader tallene være, som de er, i stedet for at flytte tegningen ned til venstre. I dot-engine
er det kun `nop`, der gør dette; neato ignorerer den, dog ikke i Graphviz. Du ser det i
tekstformaterne, hvor positionerne står.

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

Hvor knuderne er, før motoren begynder. En anden start kan give en anden tegning. Hvis din ser
filtret ud, så prøv nogle tal.

- **Et tal** spreder knuderne. Det samme tal giver den samme tegning.
- **`regular`** sætter dem på en cirkel.
- **`self`** får neato til selv at finde en start.
- **`random`**: i Graphviz en ny tegning hver gang. I dot-engine er det altid den samme.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Drejer tegningen, så den første kant ligger fladt, med den første knude til venstre. Et tal er
den vinkel, kanten får i stedet.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim og dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Hvor mange dimensioner layoutet har. Med `3` har motoren mere plads til at filtre grafen ud,
og du ser resultatet ovenfra. `dimen` er, hvor mange af dem der beholdes til outputtet. Hvis
du kun sætter `dimen`, gælder den for begge.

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

Den tredje koordinat, for `dim=3`. Den skrives til outputtet, men en tegning viser den ikke.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/pos/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
