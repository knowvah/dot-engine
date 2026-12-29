---
description: Pojmenujte barvu
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Barvy

Každou barvu lze zapsat stejnými způsoby: názvem, jako červenou, zelenou a modrou složku, nebo
jako odstín, sytost a jas.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Co obarvit | Použijte |
|---|---|
| Čáry a šipky | [`color`](#color) |
| Vnitřek uzlu nebo clusteru | [`fillcolor`](./fills#fillcolor) |
| Pozadí | [`bgcolor`](./fills#bgcolor) |
| Text | [`fontcolor`](./fonts#fontcolor) |

Pro barvu, kterou nezná, použije dot-engine černou a zapíše varování.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Barva čar: obrys uzlu nebo clusteru a čára a šipka hrany. Pokud není `fillcolor`, vezme si ji
také vyplněný tvar.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Hrana může mít [několik barev](./parallel-edges#parallel). U uzlu nebo clusteru platí jen první
ze seznamu.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Obrys clusteru, pokud má mít jinou barvu než `color`. Je tu proto, že `color` u clusteru se
`style=filled` také vyplňuje.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Červená, zelená, modrá {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Jako v CSS: `#` a po dvou číslicích pro červenou, zelenou a modrou, od `00` do `ff`. Funguje i
zkrácený tvar `#f80`. Další dvě číslice jsou krytí: `80` je poloprůhledná. Na pozadí celého
grafu se krytí ztratí.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Použijte uvozovky, protože `#` není v názvu bez nich povolen.

## Odstín, sytost, jas {#hsv}

<KeywordFacts ids="color:hsv" />

Tři čísla od 0 do 1, oddělená mezerami nebo čárkami. Hodí se to, když barvy vybírá program:
chcete-li projít duhu, měňte jen první číslo.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Vůbec žádná barva: vidíte, co je za tím. `none` znamená totéž.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Graf má bílé pozadí. Chcete-li ho položit na stránku jiné barvy, použijte
`bgcolor=transparent`.

## Názvy {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Existují dva seznamy názvů. Dostanete názvy z **X11**, pokud nepožádáte o jiné; ten má odstíny
s čísly, například `gray50` a `blue3`. **SVG** má názvy z CSS. Malá a velká písmena jsou
totéž, ale mezery povoleny nejsou.

Chcete-li zvolit seznam, napište před název `/svg/` nebo `/x11/`. Pět názvů je v obou, ale
s jinou barvou: `gray`, `grey`, `green`, `maroon` a `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Bez seznamu vpředu se těchto pět zapíše do SVG názvem, takže prohlížeč zobrazí barvu z CSS. Je
to tak i v Graphvizu.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attr-types/color/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
