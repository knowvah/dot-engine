---
description: Sæt en titel over tegningen eller en etiket ved siden af en knude
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvor etiketter står

Grafens etiket står under tegningen, en clusters står øverst inden i den, og en knudes står
i midten af den. Du kan flytte dem alle.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Om etiketter på kanter, se [Etiketter på kanter](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Op eller ned: `t` er øverst, `b` nederst og `c` midten, som kun knuder har. På en knude ses
det, når knuden er højere end sin tekst.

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

En cluster overtager dette fra grafen, hvis grafen angiver det først.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Venstre eller højre, for grafens og clusteres etiketter: `l`, `c` eller `r`. Den gør
ingenting på en knude. Til det, se [nye linjer](./labels#syntax-escape-newline).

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

En anden etiket, **ved siden af** knuden eller kanten. Den placeres, efter at layoutet er
beregnet, hvor der er plads, så den flytter ikke noget. Du kan ikke vælge siden.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Hvad der sker med en `xlabel`, når der ikke er plads. Som standard tegnes den alligevel,
oven på noget andet. Med `false` udelades den, med en advarsel.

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

Ret `false` til `true` for at se den.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/labelloc/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
