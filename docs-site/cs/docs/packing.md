---
description: Uspořádejte části grafu, který není souvislý
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Umístění oddělených částí

Graf může mít části, které nespojuje žádná hrana. dot je klade vedle sebe. Ostatní moduly
vypočítají rozvržení každé části zvlášť a potom je přisunou k sobě.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

S `true` skládá části těsně k sobě i dot. Číslo je místo kolem každé části v bodech a skládání
také zapíná.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Jak se části skládají dohromady. V dot také zapíná skládání.

- **`node`** vkládá tvary částí do sebe.
- **`clust`** navíc zachová clustery vcelku.
- **`graph`** zachází s každou částí jako s obdélníkem.
- **`array`** uspořádá části do tabulky.

`"node"` a `"graph"` pište v uvozovkách, protože tato dvě slova jsou klíčová slova.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Za `array_` můžete napsat písmena a potom číslo:

| Znak | Význam |
|---|---|
| číslo | Tolik sloupců, nebo s `c` řádků |
| `c` | Vyplnit tabulku po sloupcích |
| `t`, `b` | Zarovnat k hornímu nebo dolnímu okraji řádku |
| `l`, `r` | Zarovnat k levému nebo pravému okraji sloupce |
| `u` | Použít pořadí podle `sortv` |
| `i` | Zachovat pořadí ze vstupu |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Místo v tabulce pro `packmode=array_u`. Menší čísla jsou první. V osage ho pište na uzly
a clustery.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attr-types/packMode/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
