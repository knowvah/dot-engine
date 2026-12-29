---
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
description: Teiknaðu þína eigin lögun aftan við grafið
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Teiknað í bakgrunninn

Þú getur teiknað línur og lögun aftan við grafið, með aðgerðum á málinu sem úttakssniðið `xdot`
notar.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Hún er aðeins á grafinu. Staðsetningarnar eru þær sem eru í fullgerðu uppsetningunni, í punktum,
með `0 0` neðst til vinstri. Þú þarft því að vita hvar hnútarnir eru: reiknaðu uppsetninguna
fyrst og [lestu þá úr úttakinu](./results).

Teikningin stækkar ekki fyrir lögunina. Það sem stendur út er klippt af.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Ef villa er í aðgerðunum er ekkert teiknað, og viðvörun kemur.

## Aðgerðirnar {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Aðgerð | Teiknar |
|---|---|
| `E x y w h`, `e x y w h` | Sporbaug umhverfis `x y`, með hálfa breidd og hæð eins og `w` og `h` segja; `E` er fyllt |
| `P n …`, `p n …` | Marghyrning með `n` horn, hvert með `x` og `y`; `P` er fyllt |
| `L n …` | Línu gegnum `n` punkta |
| `b n …`, `B n …` | Feril með `n` stýripunktum; `b` er fyllt |
| `C n -…` | Stillir litinn fyrir fyllingu |
| `c n -…` | Stillir litinn fyrir línur |
| `S n -…` | Stillir [stíl](./line-styles#style) lína |

Í þeim þremur síðustu er `n` fjöldi stafanna á eftir `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Texti, aðgerðin `T`, er ekki teiknaður. Þannig er það líka í Graphviz.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/outputs/canon/#xdot), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
