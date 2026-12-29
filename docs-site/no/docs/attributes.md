---
description: Sett en attributt på én ting, eller på alt som følger
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Angi attributter

Alt som har med utseendet til en graf å gjøre, er en attributt: et navn og en verdi. Du kan
sette en på én enkelt node eller kant, på alle som følger, eller på hele grafen.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

En attributt som Graphviz ikke kjenner, ignoreres, uten en advarsel. Hvis ingenting skjer,
sjekk stavemåten. Navn på attributter skiller mellom store og små bokstaver: `color`
virker, `Color` gjør ikke det.

## På én node eller kant {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Sett attributtene i hakeparenteser etter noden eller kanten. Mellom dem står et komma, et
semikolon eller bare et mellomrom.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Når du setter den samme attributten to ganger, er det den siste som teller.

## Flere lister {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Én liste etter en annen gjør det samme som én lang liste. Programmer som skriver DOT, synes
dette er lettere.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## På alt som følger {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` setter attributter for alle noder, `edge [ … ]` for alle kanter, og
`graph [ … ]` for grafen og klyngene i den.

De gjelder **fra den linjen av**. Noder og kanter som allerede finnes, endres ikke. Her er
`a` laget før linjen, og forblir som den var.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Det du setter på én node eller kant, går foran det du setter for alle.

## På selve grafen {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Uten hakeparenteser hører en attributt til grafen, eller til klyngen du skriver den i.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

En klynge overtar attributtene som grafen har når klyngen begynner. Så `color=red` øverst
farger også kantlinjene til klyngene under den.

## Bare i én del {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Det du setter for alle inne i en `subgraph`, stopper ved den avsluttende krøllparentesen.
Bruk en slik til å gi noen av nodene en stil. Den tegner ingenting selv, med mindre den er
en [klynge](./clusters).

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

Ordet `subgraph` og et navn er valgfrie: `{ node [shape=box]; a; b }` gjør det samme. En
node som allerede finnes, beholder utseendet sitt når du nevner den igjen i en delgraf.

## Ja eller nei {#type-bool}

<KeywordFacts ids="type:bool" />

Attributter som er av eller på, tar `true` og `false`. `yes`, `no` og hele tall virker også,
der `0` er av. Alt annet, som `on`, teller som `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/lang.html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
