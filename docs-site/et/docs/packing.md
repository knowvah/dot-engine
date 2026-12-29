---
description: Paigutage mittesidusa graafi osad
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eraldi osade paigutamine

Graafil võivad olla osad, mida ükski serv ei ühenda. dot paneb need kõrvuti. Teised mootorid
paigutavad iga osa eraldi ja lükkavad need siis kokku.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Väärtusega `true` pakib ka dot osad kokku. Arv on ruum iga osa ümber, punktides, ja lülitab
pakkimise samuti sisse.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Kuidas osad kokku pannakse. dot-is lülitab see ka pakkimise sisse.

- **`node`** sobitab osade kujud üksteise sisse.
- **`clust`** hoiab ka klastrid tervena.
- **`graph`** käsitleb iga osa ristkülikuna.
- **`array`** paneb osad tabelisse.

Kirjutage `"node"` ja `"graph"` jutumärkides, sest need kaks on märksõnad.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Pärast `array_` võite kirjutada tähed ja seejärel arvu:

| Märk | Tähendus |
|---|---|
| arv | Nii mitu veergu või `c` puhul rida |
| `c` | Täida tabel veerg veeru haaval |
| `t`, `b` | Joonda rea üla- või alaossa |
| `l`, `r` | Joonda veeru vasakule või paremale |
| `u` | Kasuta atribuudi `sortv` järjekorda |
| `i` | Säilita sisendi järjekord |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Koht tabelis, `packmode=array_u` jaoks. Väiksemad arvud on eespool. osage-is kirjutage see
sõlmedele ja klastritele.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attr-types/packMode/), mis on
avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
