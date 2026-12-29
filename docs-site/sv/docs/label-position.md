---
description: Sätt en titel ovanför ritningen, eller en etikett bredvid en nod
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Var etiketter står

Grafens etikett står under ritningen, ett klusters högst upp inuti det, och en nods mitt i
den. Du kan flytta alla.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

För etiketter på kanter, se [Etiketter på kanter](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Uppe eller nere: `t` är överst, `b` nederst och `c` i mitten, vilket bara noder har. För en
nod syns det när noden är högre än sin text.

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

Ett kluster tar över detta från grafen om grafen anger det först.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Vänster eller höger, för grafens och klustrens etiketter: `l`, `c` eller `r`. Det gör
ingenting för en nod. För det, se [nya rader](./labels#syntax-escape-newline).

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

En andra etikett, **bredvid** noden eller kanten. Den placeras efter att layouten är klar,
var det än finns plats, så den flyttar ingenting. Du kan inte välja sida.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Vad som ska hända med en `xlabel` när det inte finns plats. Som standard ritas den ändå,
ovanpå något annat. Med `false` utelämnas den, med en varning.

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

Ändra `false` till `true` för att se den.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/labelloc/), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
