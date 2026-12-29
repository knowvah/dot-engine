---
description: De uiteinden van een kant kiezen
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pijlpunten

In een `digraph` eindigt elke kant in een pijl. U kunt de vorm en de grootte ervan kiezen, en
er ook een aan het andere uiteinde zetten.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Welke uiteinden een pijl hebben. Het verandert alleen de tekening: in `a -> b` staat `a` nog
steeds boven `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Een ongerichte `graph` heeft geen pijlen totdat u `dir` instelt.

## arrowhead en arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

De vorm aan het eind en aan het begin van de kant. `arrowtail` is alleen zichtbaar met
`dir=both` of `dir=back`: dit is de gebruikelijke reden waarom het niets lijkt te doen.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

De namen staan in kleine letters. Voor een naam die het niet kent, tekent dot-engine de
gewone pijl. Graphviz tekent er geen, en schrijft een waarschuwing.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Maakt de pijlen groter of kleiner: `2` is twee keer zo groot. Ze groeien ook mee met een
dikke lijn.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Driehoeken {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

De gewone pijl, en dezelfde andersom. `empty` en `invempty` zijn oudere namen voor
`onormal` en `oinv`.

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

## Rechthoeken, stippen en streepjes {#box}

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

## Punten en bogen {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` is een oudere naam voor `vee`. `crow` is het teken voor “veel” in een diagram van een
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

## Geen pijl {#none}

<KeywordFacts ids="arrow:none" />

De lijn loopt door tot aan de knoop. Binnen een [reeks](#multiple) is `none` een kort stukje
gewone lijn.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Holle en halve vormen {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Letters vóór een naam:

- `o` maakt de vorm hol. Voor `normal`, `inv`, `box`, `diamond` en `dot`.
- `l` tekent alleen de linkerhelft, `r` alleen de rechter, gezien langs de kant. Voor elke
  vorm behalve `dot`.

U kunt beide gebruiken: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Schrijf er altijd een vorm achter. Een letter alleen betekent in Graphviz de gewone pijl,
maar dot-engine negeert haar.

## Oudere letters {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` is hetzelfde als `o`, en `half` hetzelfde als `l`. U kunt ze in oude bestanden
tegenkomen, als `ediamond` en `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Meerdere vormen {#multiple}

<KeywordFacts ids="arrow:multiple" />

Schrijf tot vier namen achter elkaar. De eerste is die naast de knoop.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/arrows.html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
