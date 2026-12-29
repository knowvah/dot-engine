---
description: Začnite alebo ukončite hranu na strane alebo v poli
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kde sa hrany dotýkajú uzla

Hrana smeruje do stredu uzla a končí na jeho ohraničení. Namiesto toho ju môžete viesť
k jednej strane, alebo do poľa [záznamu (record)](./records), alebo do bunky
[tabuľky](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port a node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Miesto napíšte za názov uzla, s dvojbodkou:

- **`a:e`**, strana: `n`, `e`, `s` a `w` pre hornú, pravú, dolnú a ľavú stranu a
  `ne`, `se`, `sw` a `nw` pre rohy.
- **`a:x`**, pole alebo bunka, podľa názvu, ktorý tam má.
- **`a:x:e`**, strana poľa alebo bunky.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Stranu nahrádzajú ešte dva znaky. `c` je stred. S `_`, čo je predvolená hodnota, ide hrana
k najbližšej voľnej strane poľa alebo do stredu uzla.

Strana si zachová svoje miesto, keď kresbu otočíte pomocou [`rankdir`](./direction): `n` je
vždy hore. Ak taký port neexistuje, zobrazí sa varovanie a hrana ide k uzlu.

So [`splines=ortho`](./routing#splines) hrany k portom a stranám nevedú.

## headport a tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

To isté ako atribúty: `headport` je miesto, kde hrana končí, `tailport` miesto, kde začína.
Použite ich, ak chcete nastaviť stranu pre mnoho hrán naraz.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Bez uzla sa pole a strana zapisujú ako `headport="x:e"`. Ak má hrana oboje, `headport` má
prednosť pred stranou za názvom.

## headclip a tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

S `false` sa hrana neoreže na ohraničení, ale pokračuje do stredu uzla.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Na konci, pre ktorý ste vybrali stranu, nerobí nič.
