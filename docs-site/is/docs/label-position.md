---
description: Settu titil fyrir ofan teikninguna, eða merki við hlið hnúts
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvar merki lenda

Merki grafsins er fyrir neðan teikninguna, merki klasa er efst inni í honum og merki hnúts
er í miðju hans. Þú getur fært þau öll.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Um merki á leggjum, sjá [Merki á leggjum](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Upp eða niður: `t` er efst, `b` neðst og `c` miðjan, sem aðeins hnútar hafa. Á hnút sést
það þegar hnúturinn er hærri en texti hans.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Klasi tekur þetta upp eftir grafinu ef grafið stillir það fyrst.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Vinstri eða hægri, fyrir merki grafsins og klasa: `l`, `c` eða `r`. Það gerir ekkert á
hnút. Um það, sjá [nýjar línur](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Annað merki, **við hliðina á** hnútnum eða leggnum. Því er komið fyrir eftir að
uppsetningin hefur verið reiknuð, þar sem pláss er, svo það færir ekkert til. Þú getur
ekki valið hliðina.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Hvað gert er við `xlabel` þegar ekkert pláss er. Sjálfgefið er það teiknað samt, ofan á
einhverju öðru. Með `false` er því sleppt, með viðvörun.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Breyttu `false` í `true` til að sjá það.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/labelloc/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
