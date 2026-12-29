---
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
description: Raðaðu hlutum ósamhangandi grafs
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Að raða aðskildum hlutum

Graf getur haft hluta sem enginn leggur tengir. dot setur þá hlið við hlið. Hinar vélarnar
reikna uppsetningu hvers hluta fyrir sig og ýta þeim svo saman.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Með `true` pakkar dot hlutunum líka saman. Tala er plássið í kringum hvern hluta, í punktum, og
kveikir líka á pökkuninni.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Hvernig hlutunum er raðað saman. Í dot kveikir það líka á pökkuninni.

- **`node`** fellir lögun hlutanna hverja inn í aðra.
- **`clust`** heldur líka klösum heilum.
- **`graph`** fer með hvern hluta sem rétthyrning.
- **`array`** setur hlutana í töflu.

Skrifaðu `"node"` og `"graph"` í gæsalöppum, því þessi tvö eru lykilorð.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Á eftir `array_` getur þú skrifað bókstafi og svo tölu:

| Tákn | Merking |
|---|---|
| tala | Svo margir dálkar, eða raðir með `c` |
| `c` | Fylla töfluna dálk fyrir dálk |
| `t`, `b` | Jafna efst eða neðst í röð |
| `l`, `r` | Jafna til vinstri eða hægri í dálki |
| `u` | Nota röðina úr `sortv` |
| `i` | Halda röð inntaksins |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Sætið í töflunni, fyrir `packmode=array_u`. Lægri tölur koma fyrst. Í osage skaltu skrifa það á
hnútana og klasana.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attr-types/packMode/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
