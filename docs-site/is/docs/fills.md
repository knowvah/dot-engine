---
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
description: Fylltu hnút, klasa eða bakgrunninn
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fyllingar og litstiglar

Lögun er aðeins fyllt ef þú biður um það með `style=filled`. Þetta er venjulega ástæðan fyrir
því að `fillcolor` sést ekki.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Liturinn](./colors) inni í lögun, eða listi af litum fyrir [litstigul](#gradient),
[rendur](#striped) eða [geira](#wedged). Á legg er það litur örvarinnar.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled og unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` málar innra svæðið með `fillcolor`. Ef það er ekki til staðar tekur það `color`, og ef
`color` er ekki heldur til staðar, ljósgrátt.

`unfilled` er sjálfgildið. Það getur ekki afturkallað `filled` í sama lista.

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

Bakgrunnur allrar teikningarinnar, eða klasa. Hann þarf ekkert `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Fyrir klasa með `style=filled` gildir `fillcolor` í staðinn.

## Litstiglar {#gradient}

<KeywordFacts ids="color:gradient" />

Tveir litir með `:` á milli. Annar rennur yfir í hinn, frá vinstri til hægri. Þriðji liturinn
er hunsaður, með viðvörun.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Snýr litstiglinum, í gráðum rangsælis. Með `90` fer hann neðan frá og upp, með `270` ofan frá
og niður.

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

Litstigull frá miðjunni og út. Hann fyllir lögunina sjálfur, svo þú þarft ekki `filled`. Á
grafinu er það fyrir `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Hlutar af ólíkri stærð {#weighted}

<KeywordFacts ids="color:weighted" />

Tala á eftir lit, með `;`, segir hve stór hluti hans er, frá 0 til 1. Litirnir án tölu deila
því sem eftir er.

Í litstigli gefur þetta tvo hluta með skörpum skilum. Á legg sker það línuna í búta, hvern á
eftir öðrum:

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

Ein rönd fyrir hvern lit. Aðeins fyrir klasa og fyrir hnúta sem eru rétthyrningar. Önnur lögun
er ekki fyllt, og viðvörun kemur.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Skífurit. Aðeins fyrir hnúta sem eru hringir eða sporbaugar.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attr-types/colorList/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
