---
description: Kreslete více hran mezi dvěma uzly, nebo je slučte
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rovnoběžné a společné hrany

Napíšete-li hranu dvakrát, jsou dvě hrany. Chcete-li jen jednu, použijte
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Název hrany. Napíšete-li hranu znovu se stejným `key`, je to tatáž hrana a upravujete ji. Bez
`key` by to byla druhá.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Musí být na samotné hraně; v `edge [key=x]` nedělá nic. V grafu `strict` druhou hranu
vytvořit nemůže.

## Několik čar pro jednu hranu {#parallel}

<KeywordFacts ids="color:parallel" />

Seznam barev s `:` mezi nimi nakreslí pro každou jednu čáru, vedle sebe. Šipka má první barvu.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` ponechá mezeru, což dá dvojitou čáru.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Slučuje hrany, které nějakou dobu vedou stejnou cestou. V dot tento úsek sdílejí.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Ve všech modulech se ze dvou hran mezi stejnými uzly stane jedna a ta si ponechá barvu první.
V dot se z `a -> b` a `b -> a` stane jedna čára se dvěma šipkami. Tam hrany s různými popisky
zůstávají zvlášť.

## samehead a sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Hrany se stejným `samehead` se sbíhají v jednom bodě, kde končí, a hrany se stejným `sametail`
začínají v jednom bodě. Hodnotou je libovolné slovo.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Na tomto konci nahrazuje [port](./ports).
