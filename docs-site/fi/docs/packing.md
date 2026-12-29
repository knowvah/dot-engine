---
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
description: Järjestä epäyhtenäisen graafin osat
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Erillisten osien sijoittelu

Graafissa voi olla osia, joita mikään kaari ei yhdistä. dot sijoittaa ne vierekkäin. Muut
moottorit laskevat kunkin osan asettelun erikseen ja työntävät ne sitten yhteen.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Arvolla `true` myös dot pakkaa osat tiiviisti. Luku on kunkin osan ympärille jätettävä tila
pisteinä, ja sekin kytkee tiiviin pakkaamisen päälle.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Miten osat pannaan yhteen. dotissa sekin kytkee tiiviin pakkaamisen päälle.

- **`node`** sovittaa osien muodot toisiinsa.
- **`clust`** pitää lisäksi klusterit kokonaisina.
- **`graph`** käsittelee kutakin osaa suorakulmiona.
- **`array`** sijoittaa osat taulukkoon.

Kirjoita `"node"` ja `"graph"` lainausmerkkeihin, koska nämä kaksi ovat avainsanoja.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Merkinnän `array_` jälkeen voit kirjoittaa kirjaimia ja sitten luvun:

| Merkki | Merkitys |
|---|---|
| luku | Näin monta saraketta, tai riviä, kun käytössä on `c` |
| `c` | Täytä taulukko sarake kerrallaan |
| `t`, `b` | Tasaa rivin ylä- tai alareunaan |
| `l`, `r` | Tasaa sarakkeen vasempaan tai oikeaan reunaan |
| `u` | Käytä attribuutin `sortv` järjestystä |
| `i` | Säilytä syötteen järjestys |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

Paikka taulukossa, kun `packmode=array_u`. Pienemmät luvut tulevat ensin. osagessa kirjoita se
solmuille ja klustereille.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attr-types/packMode/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
