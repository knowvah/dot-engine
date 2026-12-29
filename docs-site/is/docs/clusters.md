---
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
description: Teiknaðu ramma utan um nokkra hnúta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Klasar

Klasi er hluti grafsins með ramma utan um sig, og ekkert er í honum sem á ekki heima þar.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

Þessar vélar teikna klasa: dot, neato, fdp, osage og patchwork. Í neato haldast hnútar klasa
ekki saman; notaðu fdp til þess. circo, twopi og sfdp sleppa römmunum.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[Hlutnet](./attributes#syntax-subgraph) er klasi ef nafn þess byrjar á `cluster`, í lágstöfum
eða hástöfum. Nafnið sést ekki. Stilltu `label` til að fá titil.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- Klasi getur verið inni í öðrum, en tveir klasar geta ekki deilt hnúti. Hnúturinn helst í þeim
  fyrri.
- Leggur setur líka báða hnúta sína í klasann, ef þeir eru nýir. Skrifaðu því leggi sem fara út
  úr klasanum utan slaufusviganna.
- dot teiknar ekki klasa án hnúta.
- Leggur getur ekki endað á klasa, aðeins [litið út eins og hann geri það](./cluster-edges).

Litaðu rammann með [`style`](./line-styles#style), `color` og
[`fillcolor`](./fills#fillcolor), og stilltu plássið inni í honum með
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Gerir hlutnet að klasa, hvað sem það heitir. Eigindin getur ekki gert hið gagnstæða: með nafni
sem byrjar á `cluster` breytir `cluster=false` engu.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

Slekkur á klösum. `global` og `none` gera það sama: ramminn hverfur og hnútarnir haldast ekki
lengur saman.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
