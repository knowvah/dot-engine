---
description: Uw eigen vormen achter de graaf tekenen
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Op de achtergrond tekenen

U kunt lijnen en vormen achter de graaf tekenen, met bewerkingen in de taal die het
uitvoerformaat `xdot` gebruikt.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Het kan alleen op de graaf staan. De posities zijn die van de voltooide lay-out, in punten,
met `0 0` linksonder. U moet dus weten waar de knopen zijn: bereken eerst de lay-out en
[lees ze uit de uitvoer](./results).

De tekening groeit niet voor de vormen. Wat uitsteekt, wordt afgesneden.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Als er een fout in de bewerkingen zit, wordt er niets getekend, en komt er een waarschuwing.

## De bewerkingen {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Bewerking | Tekent |
|---|---|
| `E x y w h`, `e x y w h` | Een ellips om `x y`, met `w` als halve breedte en `h` als halve hoogte; `E` is gevuld |
| `P n …`, `p n …` | Een veelhoek met `n` hoeken, elk een `x` en een `y`; `P` is gevuld |
| `L n …` | Een lijn door `n` punten |
| `b n …`, `B n …` | Een kromme met `n` controlepunten; `b` is gevuld |
| `C n -…` | Stelt de kleur voor het vullen in |
| `c n -…` | Stelt de kleur voor lijnen in |
| `S n -…` | Stelt de [stijl](./line-styles#style) van lijnen in |

Bij de laatste drie is `n` het aantal letters na de `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Tekst, de bewerking `T`, wordt niet getekend. Dit is ook in Graphviz zo.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/outputs/canon/#xdot), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
