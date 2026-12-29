---
description: Rendezze el egy nem összefüggő gráf részeit
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Különálló részek elhelyezése

Egy gráfnak lehetnek olyan részei, amelyeket nem köt össze él. A dot egymás mellé teszi őket.
A többi motor minden részt külön rendez el, majd összetolja őket.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

A `true` értékkel a dot is szorosan elhelyezi a részeket. Egy szám a részek körüli helyet
adja meg pontban, és a szoros elhelyezést is bekapcsolja.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Hogyan kerülnek egymás mellé a részek. A dot motorban a szoros elhelyezést is bekapcsolja.

- A **`node`** a részek alakzatait illeszti egymásba.
- A **`clust`** a klasztereket is egyben tartja.
- A **`graph`** minden részt téglalapként kezel.
- Az **`array`** táblázatba teszi a részeket.

A `"node"` és a `"graph"` értéket idézőjelben írja, mert ez a kettő kulcsszó.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Az `array_` után betűket, majd egy számot írhat:

| Jel | Jelentés |
|---|---|
| egy szám | Ennyi oszlop, vagy `c` esetén sor |
| `c` | A táblázatot oszloponként tölti ki |
| `t`, `b` | Igazítás a sor tetejéhez vagy aljához |
| `l`, `r` | Igazítás az oszlop bal vagy jobb oldalához |
| `u` | A `sortv` sorrendjét használja |
| `i` | Megtartja a bemenet sorrendjét |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

A hely a táblázatban, `packmode=array_u` esetén. A kisebb számok jönnek előbb. Az osage
motorban a csúcsokra és a klaszterekre írja.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attr-types/packMode/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
