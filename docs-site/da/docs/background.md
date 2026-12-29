---
description: Tegn dine egne former bag grafen
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tegne i baggrunden

Du kan tegne linjer og former bag grafen, med operationer i det sprog, som outputformatet
`xdot` bruger.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Den står kun på grafen. Positionerne er dem i det færdige layout, i punkter, med `0 0`
nederst til venstre. Så du er nødt til at vide, hvor knuderne er: kør layoutet først, og
[læs dem fra outputtet](./results).

Tegningen vokser ikke for formernes skyld. Det, der stikker ud, skæres af.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Hvis der er en fejl i operationerne, tegnes intet, og der kommer en advarsel.

## Operationerne {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operation | Tegner |
|---|---|
| `E x y w h`, `e x y w h` | En ellipse omkring `x y`; `w` angiver den halve bredde og `h` den halve højde; `E` er udfyldt |
| `P n …`, `p n …` | En polygon med `n` hjørner, hvert et `x` og et `y`; `P` er udfyldt |
| `L n …` | En linje gennem `n` punkter |
| `b n …`, `B n …` | En kurve med `n` kontrolpunkter; `b` er udfyldt |
| `C n -…` | Sætter farven til udfyldning |
| `c n -…` | Sætter farven til linjer |
| `S n -…` | Sætter linjernes [stil](./line-styles#style) |

For de sidste tre er `n` antallet af bogstaver efter `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Tekst, operationen `T`, tegnes ikke. Sådan er det også i Graphviz.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/outputs/canon/#xdot), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
