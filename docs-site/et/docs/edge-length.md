---
description: Tehke serv pikemaks, lühemaks või sirgemaks
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Serva pikkus ja kaal

dot ja vedrudega mootorid mõõdavad serva eri viisidel, seega on kummalgi oma atribuut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Mida kasutate | Pikkuse jaoks | Tõmbe jaoks |
|---|---|---|
| dot | [`minlen`](#minlen), astmetes | [`weight`](#weight) |
| neato, fdp | [`len`](#len), tollides | [`weight`](#weight) |

Teistes mootorites ei saa serva pikkust määrata.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Väikseim astmete arv kahe sõlme vahel. Väärtusega `0` võivad need olla samal astmel.
Murdosa lõigatakse ära: `1.7` on `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

See on miinimum: serv muutub pikemaks, kui teised servad sõlmi lahku lükkavad.

## len {#len}

<KeywordFacts ids="attribute:len" />

Pikkus, mille mootor püüab servale anda, ühe sõlme keskpunktist teise keskpunktini. See
klapib harva täpselt, sest servad tõmbavad üksteist.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Kui oluline serv on. **dot**-is muutub suure kaaluga serv lühemaks ja sirgemaks. Siin paneb
see `c` otse `a` alla:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

dot-is peab see olema täisarv; `0` toimib samuti ja tähendab, et serv ei loe paigutuse
jaoks.

**fdp**-s tõmbab suurem kaal sõlmi kauguse poole, mida `len` küsib. **neato**-s on see nii
ainult väärtusega [`mode=KK`](./neato#mode). Tema teistes režiimides ning circo-s, osage-is
ja sfdp-s ei tee `weight` midagi.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

**twopi**-s ei loe serv, millel on `weight=0`, kui mootor otsib teed keskpunkti.

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/weight/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
