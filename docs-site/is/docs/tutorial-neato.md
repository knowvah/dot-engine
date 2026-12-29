---
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
description: Teiknaðu tengslanet og lagfærðu lengdir og skaranir, skref fyrir skref
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kennsla: að teikna tengslanet

Tölvur á grafi, eða fólk sem þekkist, hafa hvorki topp né botn. Fyrir slík gröf er til neato.
Þessi kennsla sýnir hvernig þú notar það og hvernig þú hjálpar því þegar teikning er ekki orðin
góð. Ef DOT er nýtt fyrir þér skaltu byrja á [fyrstu teikningunum þínum](./tutorial-dot).

## Graf án örva

Skrifaðu `graph` í stað `digraph` og `--` í stað `->`. `layout=neato` velur vélina.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Merki, lögun, litir og letur virka eins og í dot. Það eru engin stig, svo `rankdir` og `rank`
gera ekkert.

Þú getur líka sleppt `layout` og valið vélina þar sem þú teiknar grafið, eins og dæmin hér fyrir
neðan gera. [Að velja uppsetningarvél](./engines) segir hvernig.

## Gormar

neato hugsar sér gorm milli allra tveggja hnúta. Því fleiri leggi sem þarf til að komast frá
öðrum þeirra til hins, því lengri er gormurinn. Svo færir það hnútana þar til gormarnir eru eins
slakir og þeir geta orðið. Þannig eru hnútar sem eru nálægt hver öðrum í grafinu líka nálægt hver
öðrum í teikningunni, og leggirnir eru álíka langir.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Lengri og styttri leggir

`len` er lengdin sem leggur á að hafa, í tommum. Án þess er hún `1`. Hér er einn leggur
tvöfalt lengri en hinir:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato kemst eins nálægt því og það getur, en hinir gormarnir toga líka.

Leggur með `style=invis` er ekki teiknaður, en gormurinn hans er til staðar. Notaðu slíkan legg
til að halda tveimur hnútum saman, eða í sundur. `weight` leggs gerir ekkert hér, nema þú stillir
líka `mode=KK`. Sjá [Lengd og vægi leggja](./edge-length).

## Önnur byrjun

neato byrjar á stöðum sem virðast slembnir en eru þeir sömu í hvert sinn. Því gefur sami textinn
sömu teikninguna. Ef leggir skerast sem þurfa þess ekki skaltu prófa aðra byrjun: tölu, eða
`self`, sem reiknar fyrst hraða uppsetningu. Taktu `start=self` út hér og tveir leggir skerast:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Það er eðlilegt að prófa nokkrar tölur og halda bestu teikningunni.
[Meira um `start`](./positions#start).

## Fastir staðir

`pos` segir hvar hnútur er, í tommum, fyrst til hægri og svo upp. Með `!` í lokin helst
hnúturinn þar. neato finnur staði fyrir hina.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Notaðu þetta fyrir kort, eða til að hafa mikilvægu hnútana þar sem lesendur búast við þeim.
[Þínar eigin staðsetningar](./positions) segir meira.

## Hnútar hver ofan á öðrum

neato horfir á miðju hvers hnúts, ekki á stærð hans. Stór merki geta þá hulið hvert annað.
`overlap=false` færir hnútana í sundur eftir á, og `sep` segir hve mikið pláss á að hafa í
kringum þá.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Að fjarlægja skörun](./overlap) telur upp hinar leiðirnar.

## Leggir framhjá hnútum

Leggir eru beinar línur, líka þar sem hnútur er í veginum. Með `splines=true` fara þeir í kringum
hann. Til þess mega hnútarnir ekki skarast: ef þeir gera það skaltu líka stilla
`overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Leggjaleiðing](./routing) sýnir hinar gerðirnar af línum.

## Allt saman

Þessi teikning sýnir hvað skóli geymir í gagnagrunninum sínum: rétthyrningar eru hlutir,
sporbaugar eru það sem vitað er um þá, og tíglar segja hvernig þeir tengjast.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Næstu skref

- **Fleiri en nokkur hundruð hnútar?** [sfdp](./sfdp) er gert fyrir stór gröf.
- **Hringur, eða hringir um miðju?** Sjá [circo og twopi](./circo-twopi).
- **Fínni stjórn:** [neato](./neato) hefur stillingarnar fyrir það hvernig það leitar og
  hvenær það hættir.
- **Á þínum eigin vef:** [Að velja viðbót](./plugins).

Aðferðinni er lýst í
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Þessi kennsla er löguð eftir
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) eftir Stephen C. North,
hluta af skjölun Graphviz, með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
