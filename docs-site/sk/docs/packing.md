---
description: Usporiadajte časti grafu, ktorý nie je súvislý
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Umiestnenie oddelených častí

Graf môže mať časti, ktoré nespája žiadna hrana. dot ich kladie vedľa seba. Ostatné moduly
vypočítajú rozloženie každej časti zvlášť a potom ich prisunú k sebe.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

S `true` skladá časti tesne k sebe aj dot. Číslo je miesto okolo každej časti, v bodoch,
a takéto skladanie tiež zapína.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Ako sa časti skladajú dokopy. V dot tiež zapína skladanie.

- **`node`** zapasuje tvary častí do seba.
- **`clust`** navyše zachová klastre celé.
- **`graph`** zaobchádza s každou časťou ako s pravouholníkom.
- **`array`** uloží časti do tabuľky.

`"node"` a `"graph"` píšte v úvodzovkách, pretože tieto dve slová sú kľúčové.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Za `array_` môžete napísať písmená a potom číslo:

| Znak | Význam |
|---|---|
| číslo | Toľko stĺpcov, alebo riadkov s `c` |
| `c` | Vypĺňať tabuľku po stĺpcoch |
| `t`, `b` | Zarovnať k hornému alebo dolnému okraju riadka |
| `l`, `r` | Zarovnať k ľavému alebo pravému okraju stĺpca |
| `u` | Použiť poradie podľa `sortv` |
| `i` | Zachovať poradie zo vstupu |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Miesto v tabuľke pre `packmode=array_u`. Menšie čísla idú prvé. V osage ho napíšte na
uzly a klastre.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attr-types/packMode/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
