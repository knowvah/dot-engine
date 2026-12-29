---
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
description: Veldu endana á legg
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Örvaroddar

Í `digraph` endar sérhver leggur á ör. Þú getur valið lögun hennar og stærð, og sett eina á
hinn endann líka.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Hvaða endar hafa ör. Það breytir aðeins teikningunni: í `a -> b` er `a` enn fyrir ofan `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Óstefnt `graph` hefur engar örvar fyrr en þú stillir `dir`.

## arrowhead og arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Lögunin við enda og byrjun leggsins. `arrowtail` sést aðeins með `dir=both` eða `dir=back`:
þetta er venjulega ástæðan fyrir því að það virðist ekkert gera.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Nöfnin eru með lágstöfum. Fyrir nafn sem það þekkir ekki teiknar dot-engine venjulegu örina.
Graphviz teiknar enga, og skrifar viðvörun.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Gerir örvarnar stærri eða minni: `2` er tvisvar sinnum stærri. Þær stækka líka með þykkri línu.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Þríhyrningar {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Venjulega örin, og sú sama öfugt. `empty` og `invempty` eru eldri nöfn á `onormal` og `oinv`.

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

## Rétthyrningar, punktar og strik {#box}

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

## Oddar og bogar {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` er eldra nafn á `vee`. `crow` er táknið fyrir „marga“ í skýringarmynd af gagnagrunni.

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

## Engin ör {#none}

<KeywordFacts ids="arrow:none" />

Línan nær alla leið að hnútnum. Innan [raðar](#multiple) er `none` stuttur bútur af venjulegri
línu.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Holar og hálfar örvar {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Bókstafir framan við nafn:

- `o` skilur lögunina eftir hola. Fyrir `normal`, `inv`, `box`, `diamond` og `dot`.
- `l` teiknar aðeins vinstri helminginn, `r` aðeins þann hægri, séð eftir leggnum. Fyrir alla
  lögun nema `dot`.

Þú getur notað báða: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Skrifaðu alltaf lögun á eftir þeim. Stafur einn og sér merkir venjulegu örina í Graphviz, en
dot-engine hunsar hann.

## Eldri bókstafir {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` er það sama og `o`, og `half` það sama og `l`. Þú gætir séð þá í gömlum skrám, sem
`ediamond` og `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Fleiri en ein lögun {#multiple}

<KeywordFacts ids="arrow:multiple" />

Skrifaðu allt að fjögur nöfn hvert á eftir öðru. Það fyrsta er það sem er næst hnútnum.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/arrows.html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
