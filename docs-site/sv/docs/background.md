---
description: Rita egna former bakom grafen
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rita i bakgrunden

Du kan rita linjer och former bakom grafen, med operationer på det språk som utdataformatet
`xdot` använder.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Det sätts bara på grafen. Positionerna är den färdiga layoutens, i punkter, med `0 0` nederst
till vänster. Så du måste veta var noderna är: beräkna layouten först och
[läs dem ur utdata](./results).

Ritningen växer inte för formerna. Det som sticker ut skärs av.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Om det finns ett misstag i operationerna ritas ingenting, och det kommer en varning.

## Operationerna {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operation | Ritar |
|---|---|
| `E x y w h`, `e x y w h` | En ellips runt `x y`, halva bredden enligt `w` och halva höjden enligt `h`; `E` är fylld |
| `P n …`, `p n …` | En polygon med `n` hörn, vart och ett ett `x` och ett `y`; `P` är fylld |
| `L n …` | En linje genom `n` punkter |
| `b n …`, `B n …` | En kurva med `n` kontrollpunkter; `b` är fylld |
| `C n -…` | Anger färgen för fyllning |
| `c n -…` | Anger färgen för linjer |
| `S n -…` | Anger linjernas [stil](./line-styles#style) |

För de tre sista är `n` antalet bokstäver efter `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Text, operationen `T`, ritas inte. Så är det även i Graphviz.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/outputs/canon/#xdot), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
