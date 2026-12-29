---
description: Si hvor nodene skal, og bare tegn
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dine egne posisjoner

Du kan låse noen noder og la motoren plassere de andre. Eller du kan oppgi alle posisjoner, og
dot-engine bare tegner.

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

Hvor midten av en node er: `x,y`, med `y` oppover. Enheten avhenger av motoren.

- I **neato** og **fdp** er det tommer. Noden starter der, men flytter seg. Med `!` på slutten
  blir den stående.
- I **nop** er det punkter, og noden flytter seg aldri.

De andre motorene ignorerer den. Tegningen flyttes slik at den starter nede til venstre, så bare
avstandene betyr noe.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

På en kant inneholder `pos` punktene til linjen. Bare `nop2` leser det.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Det samme som `!`, men for mange noder på en gang.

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

Hvor mange av dine enheter som utgjør en tomme. Med `72` kan du skrive punkter.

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

To navn på én motor. Den beholder alle noder der de er og finner bare linjene til kantene. Bruk
den til en graf som allerede har en layout, som i utdataene fra [`dot`](./formats#dot). Hvis en
node ikke har `pos`, er det en feil.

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

Beholder også linjene til kantene og plassene til etikettene, hvis grafen har dem. Det samme som
`neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Lar tallene være som de er i stedet for å flytte tegningen ned til venstre. I dot-engine gjør
bare `nop` dette; neato ignorerer den, men ikke i Graphviz. Du ser det i tekstformatene, der
posisjonene står.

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

Hvor nodene er før motoren begynner. En annen start kan gi en annen tegning. Hvis din ser
floket ut, prøv noen tall.

- **Et tall** sprer nodene utover. Samme tall gir samme tegning.
- **`regular`** setter dem på en sirkel.
- **`self`** får neato til å finne en start selv.
- **`random`**: i Graphviz en ny tegning hver gang. I dot-engine er det alltid den samme.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Dreier tegningen slik at den første kanten ligger flatt, med den første noden til venstre. Et
tall er i stedet vinkelen kanten får.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim og dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Hvor mange dimensjoner layouten har. Med `3` har motoren mer plass til å løse opp floker i
grafen, og du ser resultatet ovenfra. `dimen` er hvor mange av dem som beholdes i utdataene.
Hvis du bare setter `dimen`, gjelder den for begge.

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

Den tredje koordinaten, for `dim=3`. Den skrives til utdataene, men en tegning viser den ikke.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/pos/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
