---
description: Začněte nebo ukončete hranu na straně nebo u pole
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kde se hrany dotýkají uzlu

Hrana míří do středu uzlu a zastaví se na jeho ohraničení. Místo toho ji můžete přivést
k jedné straně, nebo k poli [záznamu](./records) či buňce
[tabulky](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port a node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Místo napište za název uzlu s dvojtečkou:

- **`a:e`**, strana: `n`, `e`, `s` a `w` pro horní, pravou, dolní a levou a `ne`, `se`, `sw`
  a `nw` pro rohy.
- **`a:x`**, pole nebo buňka, podle názvu, který tam má.
- **`a:x:e`**, strana pole nebo buňky.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Místo strany mohou stát ještě dva znaky. `c` je střed. S `_`, což je výchozí hodnota, jde hrana
k nejbližší volné straně pole, nebo do středu uzlu.

Strana si zachovává své místo, když kresbu otočíte atributem [`rankdir`](./direction): `n` je
vždy nahoře. Pokud takový port neexistuje, objeví se varování a hrana jde k uzlu.

Se [`splines=ortho`](./routing#splines) hrany nevedou k portům a stranám.

## headport a tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Totéž jako atributy: `headport` je místo, kde hrana končí, `tailport` místo, kde začíná.
Použijte je, chcete-li nastavit stranu pro mnoho hran najednou.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Bez uzlu se pole a strana zapisují jako `headport="x:e"`. Má-li hrana obojí, `headport` má
přednost před stranou za názvem.

## headclip a tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

S `false` se hrana neuřízne na ohraničení, ale pokračuje do středu uzlu.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Na konci, kde jste zvolili stranu, nedělá nic.
