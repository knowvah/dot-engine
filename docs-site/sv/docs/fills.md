---
description: Fyll en nod, ett kluster eller bakgrunden
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fyllningar och övertoningar

En form fylls bara om du ber om det med `style=filled`. Det är den vanliga orsaken till att ett
`fillcolor` inte syns.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Färgen](./colors) inuti en form, eller en lista med färger för en
[övertoning](#gradient), [ränder](#striped) eller [sektorer](#wedged). På en kant är det pilens
färg.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled och unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` målar insidan med `fillcolor`. Om det inte finns något tar den `color`, och om det
inte heller finns något `color`, ljusgrått.

`unfilled` är standard. Det kan inte ta tillbaka ett `filled` i samma lista.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Bakgrunden för hela ritningen, eller för ett kluster. Det kräver inget `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

För ett kluster med `style=filled` gäller `fillcolor` i stället.

## Övertoningar {#gradient}

<KeywordFacts ids="color:gradient" />

Två färger med ett `:` mellan sig. Den ena går över i den andra, från vänster till höger. En
tredje färg ignoreras, med en varning.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Vrider övertoningen, i grader moturs. Med `90` går den nedifrån och upp, med `270` uppifrån och
ned.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

En övertoning från mitten och utåt. Den fyller formen av sig själv, så du behöver inte
`filled`. På grafen gäller den för `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Delar av olika storlek {#weighted}

<KeywordFacts ids="color:weighted" />

Ett tal efter en färg, med ett `;`, säger hur stor dess del är, från 0 till 1. Det som blir
över delas av färgerna utan tal.

I en övertoning ger detta två delar med en skarp gräns. På en kant delar det linjen i bitar,
efter varandra:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

En rand för varje färg. Bara för kluster och för noder som är rektanglar. Andra former fylls
inte, och det kommer en varning.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Ett cirkeldiagram. Bara för noder som är cirklar eller ellipser.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/colorList/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
