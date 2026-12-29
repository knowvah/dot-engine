---
description: Scegli le estremità di un arco
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Punte di freccia

In un `digraph`, ogni arco termina con una freccia. Puoi sceglierne la forma e le dimensioni, e
metterne una anche all'altra estremità.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Quali estremità hanno una freccia. Cambia solo il disegno: in `a -> b`, `a` è comunque sopra
`b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Un `graph` non orientato non ha frecce finché non imposti `dir`.

## arrowhead e arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

La forma alla fine e all'inizio dell'arco. `arrowtail` si vede solo con `dir=both` o
`dir=back`: è questo il motivo abituale per cui sembra non fare nulla.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

I nomi sono in lettere minuscole. Per un nome che non conosce, dot-engine disegna la freccia
normale. Graphviz non ne disegna nessuna, e scrive un avviso.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Rende le frecce più grandi o più piccole: `2` è il doppio. Crescono anche con una linea spessa.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Triangoli {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

La freccia normale, e la stessa al contrario. `empty` e `invempty` sono nomi più vecchi per
`onormal` e `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Rettangoli, punti e linee {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Punte e curve {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` è un nome più vecchio per `vee`. `crow` è il segno per «molti» in un diagramma di un
database.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Nessuna freccia {#none}

<KeywordFacts ids="arrow:none" />

La linea arriva fino al nodo. All'interno di una [sequenza](#multiple), `none` è un breve
tratto di linea semplice.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Forme vuote e dimezzate {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Lettere davanti a un nome:

- `o` lascia vuota la forma. Per `normal`, `inv`, `box`, `diamond` e `dot`.
- `l` disegna solo la metà sinistra, `r` solo la destra, viste lungo l'arco. Per ogni forma
  tranne `dot`.

Puoi usarle entrambe: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Scrivi sempre una forma dopo di esse. Una lettera da sola significa la freccia normale in
Graphviz, ma dot-engine la ignora.

## Lettere più vecchie {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` è lo stesso di `o`, e `half` lo stesso di `l`. Puoi vederle nei file vecchi, come
`ediamond` e `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Più forme {#multiple}

<KeywordFacts ids="arrow:multiple" />

Scrivi fino a quattro nomi uno dopo l'altro. Il primo è quello accanto al nodo.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Alcune parti di questa pagina sono adattate dalla
[documentazione di Graphviz](https://graphviz.org/doc/info/arrows.html), distribuita
con licenza [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
