---
description: Válassza meg egy él végeit
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nyílhegyek

A `digraph` gráfban minden él nyílban végződik. Megválaszthatja az alakját és a méretét, és a
másik végére is tehet egyet.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Melyik végeken van nyíl. Csak a rajzot változtatja meg: az `a -> b` élben az `a` továbbra is
a `b` fölött van.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Egy irányítatlan `graph` gráfban nincsenek nyilak, amíg be nem állítja a `dir` attribútumot.

## arrowhead és arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Az alakzat az él végén és elején. Az `arrowtail` csak `dir=both` vagy `dir=back` esetén
látszik: ez a szokásos oka annak, hogy látszólag nem csinál semmit.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

A nevek kisbetűsek. Ismeretlen névnél a dot-engine a normál nyilat rajzolja. A Graphviz nem
rajzol semmit, és figyelmeztetést ír ki.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Nagyobbá vagy kisebbé teszi a nyilakat: a `2` kétszer akkora. Vastag vonalnál is nőnek.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Háromszögek {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

A normál nyíl, és ugyanaz fordítva. Az `empty` és az `invempty` az `onormal` és az `oinv`
régebbi neve.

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

## Téglalapok, pontok és vonalak {#box}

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

## Hegyek és görbék {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

Az `open` a `vee` régebbi neve. A `crow` a „sok” jele egy adatbázis diagramján.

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

## Nincs nyíl {#none}

<KeywordFacts ids="arrow:none" />

A vonal a csúcsig ér. Egy [sorozaton](#multiple) belül a `none` egy rövid, sima
vonaldarab.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Üres és fél alakzatok {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Betűk egy név előtt:

- Az `o` üresen hagyja az alakzatot. A `normal`, `inv`, `box`, `diamond` és `dot`
  alakzathoz.
- Az `l` csak a bal felét rajzolja, az `r` csak a jobbat, az él mentén nézve. A `dot`
  kivételével minden alakzathoz.

Mindkettőt használhatja: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Mindig írjon utánuk alakzatot. Egy magában álló betű a Graphvizben a normál nyilat jelenti,
de a dot-engine figyelmen kívül hagyja.

## Régebbi betűk {#e}

<KeywordFacts ids="arrow:e arrow:half" />

Az `e` ugyanaz, mint az `o`, a `half` pedig ugyanaz, mint az `l`. Régi fájlokban láthatja
őket, például `ediamond` és `halfopen` alakban.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Több alakzat {#multiple}

<KeywordFacts ids="arrow:multiple" />

Írjon legfeljebb négy nevet egymás után. Az első van a csúcs mellett.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/doc/info/arrows.html) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
