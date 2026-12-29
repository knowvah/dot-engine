---
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
description: Piirrä omia muotoja graafin taakse
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Taustalle piirtäminen

Voit piirtää graafin taakse viivoja ja muotoja operaatioilla, jotka kirjoitetaan
tulostusmuodon `xdot` käyttämällä kielellä.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Se on vain graafissa. Sijainnit ovat valmiin asettelun sijainteja, pisteinä, ja `0 0` on
vasemmassa alakulmassa. Sinun täytyy siis tietää, missä solmut ovat: laske ensin asettelu ja
[lue ne tulosteesta](./results).

Piirros ei kasva muotojen vuoksi. Yli menevä osa leikataan pois.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Jos operaatioissa on virhe, mitään ei piirretä, ja tulee varoitus.

## Operaatiot {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operaatio | Piirtää |
|---|---|
| `E x y w h`, `e x y w h` | Ellipsin pisteen `x y` ympärille; `w` on puolet sen leveydestä ja `h` puolet korkeudesta; `E` on täytetty |
| `P n …`, `p n …` | Monikulmion, jossa on `n` kulmaa, kullakin `x` ja `y`; `P` on täytetty |
| `L n …` | Viivan, joka kulkee `n` pisteen kautta |
| `b n …`, `B n …` | Käyrän, jossa on `n` ohjauspistettä; `b` on täytetty |
| `C n -…` | Asettaa täyttövärin |
| `c n -…` | Asettaa viivojen värin |
| `S n -…` | Asettaa viivojen [tyylin](./line-styles#style) |

Kolmessa viimeisessä `n` on merkin `-` jälkeen tulevien kirjainten määrä.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Tekstiä, operaatiota `T`, ei piirretä. Näin on myös Graphvizissä.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/outputs/canon/#xdot), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
