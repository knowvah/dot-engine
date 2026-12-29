---
description: Rajzoljon saját alakzatokat a gráf mögé
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rajzolás a háttérbe

Vonalakat és alakzatokat rajzolhat a gráf mögé, olyan nyelv műveleteivel, amelyet az `xdot`
kimeneti formátum használ.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Csak a gráfon van. A pozíciók a kész elrendezés pozíciói, pontban, a `0 0` bal alul. Ezért
tudnia kell, hol vannak a csúcsok: előbb futtassa le az elrendezést, és
[olvassa ki őket a kimenetből](./results).

A rajz nem nő meg az alakzatok miatt. Ami kilóg, levágódik.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Ha a műveletekben hiba van, semmi sem rajzolódik ki, és figyelmeztetés jelenik meg.

## A műveletek {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Művelet | Mit rajzol |
|---|---|
| `E x y w h`, `e x y w h` | Ellipszis az `x y` pont körül, a `w` és a `h` által megadott fél szélességgel és magassággal; az `E` kitöltött |
| `P n …`, `p n …` | Sokszög `n` sarokkal, mindegyik egy `x` és egy `y`; a `P` kitöltött |
| `L n …` | Vonal `n` ponton át |
| `b n …`, `B n …` | Görbe `n` vezérlőponttal; a `b` kitöltött |
| `C n -…` | A kitöltés színét állítja be |
| `c n -…` | A vonalak színét állítja be |
| `S n -…` | A vonalak [stílusát](./line-styles#style) állítja be |

Az utolsó háromnál az `n` a `-` utáni betűk száma.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

A szöveg, a `T` művelet, nem rajzolódik ki. Ez a Graphvizben is így van.

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/outputs/canon/#xdot) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
