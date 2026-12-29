---
description: Säg var noderna ska vara, och bara rita
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dina egna positioner

Du kan låsa några noder och låta motorn placera de andra. Eller så kan du ange alla
positioner, och dot-engine bara ritar.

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

Var en nods mittpunkt är: `x,y`, med `y` uppåt. Enheten beror på motorn.

- I **neato** och **fdp** är det tum. Noden börjar där, men flyttas. Med ett `!` på slutet
  stannar den.
- I **nop** är det punkter, och noden flyttas aldrig.

De andra motorerna ignorerar det. Ritningen flyttas så att den börjar nederst till vänster, så
bara avstånden spelar roll.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

På en kant innehåller `pos` punkterna för dess linje. Bara `nop2` läser det.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Detsamma som `!`, men för många noder på en gång.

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

Hur många av dina enheter som blir en tum. Med `72` kan du skriva punkter.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop och nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Två namn på en motor. Den behåller alla noder där de är och hittar bara linjerna för kanterna.
Använd den för en graf som redan har en layout, som i utdata från [`dot`](./formats#dot). Om
en nod saknar `pos` är det ett fel.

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

Detsamma i Graphviz är `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Behåller även kanternas linjer och etiketternas platser, om grafen har dem. Detsamma som
`neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Lämnar talen som de är i stället för att flytta ritningen till nederst till vänster. I
dot-engine fungerar det bara med `nop`. I Graphviz fungerar det även med neato. Du ser det
i textformaten, där positionerna finns.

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

Var noderna är innan motorn börjar. En annan start kan ge en annan ritning. Om din ser
tilltrasslad ut, prova några tal.

- **Ett tal** sprider ut noderna. Samma tal ger samma ritning.
- **`regular`** placerar dem på en cirkel.
- **`self`** får neato att hitta en start själv.
- **`random`**: i Graphviz en ny ritning varje gång. I dot-engine är det alltid en och samma.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Vrider ritningen så att den första kanten ligger vågrätt, med den första noden till vänster.
Ett tal är vinkeln som kanten får i stället.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim och dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Hur många dimensioner layouten har. Med `3` har motorn mer plats att reda ut grafen, och du ser
resultatet uppifrån. `dimen` är hur många av dem som behålls i utdata. Om du bara anger `dimen`
gäller det för båda.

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

Den tredje koordinaten, för `dim=3`. Den skrivs till utdata, men en ritning visar den inte.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/pos/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
