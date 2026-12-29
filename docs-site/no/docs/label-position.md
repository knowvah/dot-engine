---
description: Sett en tittel over tegningen, eller en etikett ved siden av en node
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvor etiketter står

Etiketten til grafen står under tegningen, etiketten til en klynge står øverst inni den,
og etiketten til en node står i midten av den. Du kan flytte alle sammen.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

For etiketter på kanter, se [Etiketter på kanter](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Opp eller ned: `t` er øverst, `b` nederst og `c` midten, som bare noder har. På en node
vises det når noden er høyere enn teksten.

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

En klynge overtar dette fra grafen hvis grafen setter det først.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Venstre eller høyre, for etikettene til grafen og til klynger: `l`, `c` eller `r`. Den gjør
ingenting på en node. For det, se [nye linjer](./labels#syntax-escape-newline).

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

En etikett nummer to, **ved siden av** noden eller kanten. Den plasseres etter at layouten
er ferdig, der det er plass, så den flytter ikke på noe. Du kan ikke velge siden.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Hva som skal gjøres med en `xlabel` når det ikke er plass. Som standard tegnes den likevel,
oppå noe annet. Med `false` utelates den, med en advarsel.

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

Endre `false` til `true` for å se den.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/labelloc/), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
