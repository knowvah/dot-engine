---
description: Zachovejte uzly v pořadí, v jakém jste je napsali
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pořadí v ranku

dot hledá pořadí, ve kterém se kříží nejméně hran. Pokud je takových víc, rozhoduje pořadí, ve
kterém jste uzly napsali. Proto je nejprve vyjmenujte v pořadí, které chcete:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Možná jste četli, že neviditelné hrany mezi uzly jednoho ranku je seřadí. Neotočí pořadí,
které už dot našel. Od verze 16.1.1 je to tak i v Graphvizu; dříve to fungovalo.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

S `out` by hrany, které z uzlu vycházejí, měly jít zleva doprava v pořadí, v jakém jste je
napsali. S `in` to tak je pro hrany, které do uzlu přicházejí.

Často to nefunguje: nedokáže otočit pořadí, které už dot našel, od verze 16.1.1 ani
v Graphvizu. Místo toho vyjmenujte uzly v požadovaném pořadí, jako výše.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Na grafu platí pro všechny uzly. Na uzlu platí pro tento jeden. Může způsobit, že se bude
křížit více hran.

## group {#group}

<KeywordFacts ids="attribute:group" />

Hrany mezi uzly téže skupiny se udržují rovné a ostatní věci se jim vyhýbají. Hodnotou je
libovolné slovo.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Chcete-li hranu narovnat bez skupiny, použijte [`weight`](./edge-length#weight).

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/ordering/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
