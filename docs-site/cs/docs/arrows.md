---
description: Vyberte zakončení hrany
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hroty šipek

V `digraph` každá hrana končí šipkou. Můžete zvolit její tvar a velikost a dát ji také na druhý
konec.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Které konce mají šipku. Mění jen kresbu: v `a -> b` je `a` stále nad `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Neorientovaný `graph` nemá žádné šipky, dokud nenastavíte `dir`.

## arrowhead a arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Tvar na konci a na začátku hrany. `arrowtail` se ukáže jen s `dir=both` nebo `dir=back`: to je
obvyklý důvod, proč to vypadá, že nic nedělá.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Názvy se píší malými písmeny. Pro název, který nezná, nakreslí dot-engine normální šipku.
Graphviz nenakreslí žádnou a zapíše varování.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Zvětšuje nebo zmenšuje šipky: `2` je dvakrát větší. Rostou také s tlustou čárou.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Trojúhelníky {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Normální šipka a tatáž obráceně. `empty` a `invempty` jsou starší názvy pro `onormal`
a `oinv`.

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

## Obdélníky, tečky a čárky {#box}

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

## Špičky a křivky {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` je starší název pro `vee`. `crow` je značka pro „mnoho“ v diagramu databáze.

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

## Žádná šipka {#none}

<KeywordFacts ids="arrow:none" />

Čára vede až k uzlu. Uvnitř [posloupnosti](#multiple) je `none` krátký úsek prosté čáry.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Duté a poloviční tvary {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Písmena před názvem:

- `o` ponechá tvar prázdný. Pro `normal`, `inv`, `box`, `diamond` a `dot`.
- `l` nakreslí jen levou polovinu, `r` jen pravou, při pohledu podél hrany. Pro každý tvar
  kromě `dot`.

Můžete použít obě: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Vždy za ně napište tvar. Samotné písmeno znamená v Graphvizu normální šipku, ale dot-engine ho
ignoruje.

## Starší písmena {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` je totéž co `o` a `half` totéž co `l`. Můžete je vidět ve starých souborech jako `ediamond`
a `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Několik tvarů {#multiple}

<KeywordFacts ids="arrow:multiple" />

Napište za sebe až čtyři názvy. První je ten, který je u uzlu.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/arrows.html), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
