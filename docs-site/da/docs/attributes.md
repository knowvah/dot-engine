---
description: Angiv en attribut på én ting eller på alt, der følger
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Angive attributter

Alt, hvad der angår en grafs udseende, er en attribut: et navn og en værdi. Du kan angive
en på en enkelt knude eller kant, på alle, der følger, eller på hele grafen.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

En attribut, som Graphviz ikke kender, ignoreres uden en advarsel. Sker der ingenting, så
tjek stavningen. Attributnavne skelner mellem store og små bogstaver: `color` virker,
`Color` gør ikke.

## På én knude eller kant {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Sæt attributterne i firkantede parenteser efter knuden eller kanten. Mellem dem står et
komma, et semikolon eller kun et mellemrum.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Angiver du den samme attribut to gange, gælder den sidste.

## Flere lister {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Én liste efter en anden gør det samme som én lang liste. Programmer, der skriver DOT,
synes, det er lettere.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## På alt, der følger {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` angiver attributter for alle knuder, `edge [ … ]` for alle kanter, og
`graph [ … ]` for grafen og dens clustere.

De gælder **fra den linje og frem**. Knuder og kanter, der allerede er der, ændres ikke.
Her er `a` lavet før linjen og forbliver, som den var.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Det, du angiver på én knude eller kant, går forud for det, du angiver for alle.

## På selve grafen {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Uden parenteser hører en attribut til grafen eller til den cluster, du skriver den i.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

En cluster overtager de attributter, grafen har, når clusteren begynder. Så `color=red`
øverst farver også rammerne om clusterne nedenfor.

## Kun i én del {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Det, du angiver for alle inden i en `subgraph`, stopper ved dens afsluttende krøllede
parentes. Brug en til at style nogle af knuderne. Den tegner ikke selv noget, medmindre
den er en [cluster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Ordet `subgraph` og et navn er valgfrie: `{ node [shape=box]; a; b }` gør det samme. En
knude, der allerede er der, beholder sit udseende, når du nævner den igen i en undergraf.

## Ja eller nej {#type-bool}

<KeywordFacts ids="type:bool" />

Attributter, der er slået til eller fra, tager `true` og `false`. `yes`, `no` og hele tal
virker også, hvor `0` er fra. Alt andet, som `on`, tæller som `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/lang.html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
