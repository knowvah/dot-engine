---
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
description: Rajzoljon olyan sokszöget, amelynek nincs neve
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Saját sokszögek

Ha a [névvel ellátott alakzatok](./shapes) egyike sem felel meg, állítsa be a `shape=polygon`
értéket, és adja meg, hány oldalt szeretne. A sokszöget meg is döntheti, keskenyítheti az egyik
végét, vagy elforgathatja.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Ezek közül három beállítás, a `sides`, a `skew` és a `distortion`, **csak** `shape=polygon`
mellett működik. A többi a legtöbb alakzattal működik.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Az oldalak száma. `0`, `1` vagy `2` esetén ellipszist kap.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Megdönti a sokszöget: pozitív számmal jobbra, negatívval balra.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Az egyik végét szélesebbé teszi a másiknál: pozitív számmal a tetejét, negatívval az alját.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Elforgatja a csúcsot, fokban, az óramutató járásával ellentétesen. A szöveg vízszintes marad.
Nem hat a `star`, a `cylinder`, a `plaintext` alakzatra és a rekordokra, sem a körre vagy az
ellipszisre.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

A **gráfon** ugyanez a név mást jelent: az `orientation=landscape` az egész rajzot 90 fokkal
elforgatja. Bármely `l` betűvel kezdődő érték ezt teszi.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Minden oldalt egyforma hosszúvá tesz. A csúcs olyan magas lesz, amilyen széles.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

`regular=true` mellett a téglalap négyzet, az ellipszis pedig kör.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

A körvonalak száma. A `0` eltünteti a körvonalat.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Egy klaszternek egy körvonala lehet, vagy egy sem; nagyobb szám esetén is egy rajzolódik ki. A
rekordoknak mindig egy van.

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/doc/info/shapes.html)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
