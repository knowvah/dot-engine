---
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
description: Täytä solmu, klusteri tai tausta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Täytöt ja liukuvärit

Muoto täytetään vain, jos pyydät sitä arvolla `style=filled`. Tämä on tavallinen syy siihen,
että `fillcolor` ei näy.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Väri](./colors) muodon sisällä tai väriluettelo [liukuväriä](#gradient), [raitoja](#striped)
tai [sektoreita](#wedged) varten. Kaarella se on nuolen väri.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled ja unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` maalaa sisuksen värillä `fillcolor`. Jos sitä ei ole, se ottaa värin `color`, ja jos
`color`-väriäkään ei ole, vaaleanharmaan.

`unfilled` on oletus. Se ei voi peruuttaa samassa luettelossa olevaa arvoa `filled`.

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

Koko piirroksen tai klusterin tausta. Se ei tarvitse `style`-attribuuttia.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Klusterilla, jolla on `style=filled`, käytetäänkin väriä `fillcolor`.

## Liukuvärit {#gradient}

<KeywordFacts ids="color:gradient" />

Kaksi väriä, joiden välissä on `:`. Toinen liukuu toiseen vasemmalta oikealle. Kolmas väri
ohitetaan, ja siitä tulee varoitus.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Kääntää liukuväriä, asteina vastapäivään. Arvolla `90` se kulkee alhaalta ylös, arvolla `270`
ylhäältä alas.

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

Liukuväri keskeltä ulospäin. Se täyttää muodon itse, joten et tarvitse arvoa `filled`.
Graafissa se koskee attribuuttia `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Erikokoiset osat {#weighted}

<KeywordFacts ids="color:weighted" />

Värin jälkeen oleva luku, `;`-merkin kanssa, kertoo sen osan koon, välillä 0–1. Se, mitä jää
jäljelle, jaetaan niiden värien kesken, joilla ei ole lukua.

Liukuvärissä tämä antaa kaksi osaa, joiden välillä on terävä raja. Kaarella se leikkaa viivan
peräkkäisiin osiin:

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

Yksi raita kutakin väriä kohti. Vain klustereille ja solmuille, jotka ovat suorakulmioita.
Muita muotoja ei täytetä, ja tulee varoitus.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Ympyräkaavio. Vain solmuille, jotka ovat ympyröitä tai ellipsejä.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attr-types/colorList/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
