---
description: Alegeți capetele unei muchii
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vârfuri de săgeată

Într-un `digraph`, fiecare muchie se termină cu o săgeată. Îi puteți alege forma și
dimensiunea și puteți pune una și la celălalt capăt.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Care capete au săgeată. Schimbă numai desenul: în `a -> b`, `a` este tot deasupra lui `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Un `graph` neorientat nu are săgeți până nu setați `dir`.

## arrowhead și arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Forma de la sfârșitul și de la începutul muchiei. `arrowtail` se vede numai cu `dir=both`
sau `dir=back`: acesta este motivul obișnuit pentru care pare să nu facă nimic.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Numele se scriu cu litere mici. Pentru un nume pe care nu îl cunoaște, dot-engine desenează
săgeata normală. Graphviz nu desenează niciuna și scrie un avertisment.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Face săgețile mai mari sau mai mici: `2` înseamnă de două ori mai mari. Ele cresc și odată cu
o linie groasă.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Triunghiuri {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Săgeata normală și aceeași întoarsă invers. `empty` și `invempty` sunt nume mai vechi pentru
`onormal` și `oinv`.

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

## Pătrate, puncte și linii {#box}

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

## Vârfuri și curbe {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` este un nume mai vechi pentru `vee`. `crow` este semnul pentru „mulți” într-o diagramă
a unei baze de date.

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

## Fără săgeată {#none}

<KeywordFacts ids="arrow:none" />

Linia merge până la nod. Într-o [secvență](#multiple), `none` este o porțiune scurtă de linie
simplă.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Forme goale și jumătăți de forme {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Litere în fața unui nume:

- `o` lasă forma goală. Pentru `normal`, `inv`, `box`, `diamond` și `dot`.
- `l` desenează numai jumătatea stângă, `r` numai pe cea dreaptă, privind de-a lungul
  muchiei. Pentru orice formă în afară de `dot`.

Le puteți folosi pe amândouă: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Scrieți întotdeauna o formă după ele. O literă singură înseamnă în Graphviz săgeata normală,
dar dot-engine o ignoră.

## Litere mai vechi {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` este același lucru cu `o`, iar `half` același cu `l`. Le puteți vedea în fișiere vechi,
ca `ediamond` și `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Mai multe forme {#multiple}

<KeywordFacts ids="arrow:multiple" />

Scrieți până la patru nume unul după altul. Primul este cel de lângă nod.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/doc/info/arrows.html), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
