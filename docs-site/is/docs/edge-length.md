---
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
description: Gerðu legg lengri, styttri eða beinni
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lengd og vægi leggja

dot og vélarnar með gorma mæla legg á ólíkan hátt, svo hvort um sig hefur sína eigin eigind.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Þú notar | Fyrir lengdina | Fyrir togið |
|---|---|---|
| dot | [`minlen`](#minlen), í þrepum | [`weight`](#weight) |
| neato, fdp | [`len`](#len), í tommum | [`weight`](#weight) |

Í hinum vélunum getur þú ekki stillt lengd leggs.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Minnsti fjöldi þrepa milli hnútanna tveggja. Með `0` mega þeir vera á sama þrepi. Brot er
klippt af: `1.7` er `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Þetta er lágmark: leggurinn lengist ef aðrir leggir ýta hnútunum í sundur.

## len {#len}

<KeywordFacts ids="attribute:len" />

Lengdin sem vélin reynir að gefa leggnum, frá miðju annars hnútsins að miðju hins. Hún passar
sjaldan nákvæmlega, því leggirnir toga hver í annan.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Hve mikilvægur leggurinn er. Í **dot** verður leggur með mikið vægi styttri og beinni. Hér
setur það `c` beint fyrir neðan `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

Í dot verður það að vera heil tala; `0` virkar líka og þýðir að leggurinn skiptir ekki máli
fyrir uppsetninguna.

Í **fdp** togar meira vægi hnútana að þeirri fjarlægð sem `len` biður um. Í **neato** er það
aðeins svo með [`mode=KK`](./neato#mode). Í öðrum háttum þess, og í circo, osage og sfdp, gerir
`weight` ekkert.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

Í **twopi** telst leggur með `weight=0` ekki með þegar vélin leitar leiðarinnar að miðjunni.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/weight/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
