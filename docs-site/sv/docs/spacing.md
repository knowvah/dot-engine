---
description: Sprid ut noderna, eller lämna en marginal runt ritningen
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Avstånd

Alla de här anges i tum. En tum är 72 punkter, eller 96 pixlar i en webbläsare.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp och sfdp har inga avstånd att ange. Där avgör kanternas längd: se
[Kanters längd och vikt](./edge-length) och [Ta bort överlappningar](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Det minsta avståndet mellan två noder på samma rang.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

I **dot** det minsta avståndet mellan två ranger, från undersidan av den ena till ovansidan
av den andra. Lägg till ordet `equally` för att få samma avstånd mellan alla rangers
mittlinjer, vilken höjd noderna än har:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

I **twopi** är det avståndet från en cirkel till nästa. Här kan du skriva en lista, med `:`
mellan talen. Det första gäller den innersta cirkeln, och det sista räknas för alla som
följer:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot tar bara det första talet i en lista.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Det tomma utrymmet runt ritningen. Med två tal, som i `"1,0.2"`, gäller det första för vänster
och höger, det andra för överst och nederst.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` på grafen lägger också till utrymme, men det hamnar utanför bakgrunden.
