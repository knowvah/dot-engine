---
description: Valige serva otsad
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nooleotsad

`digraph`-is lõpeb iga serv noolega. Saate valida selle kuju ja suuruse ning panna ühe ka
teise otsa.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Millistel otstel on nool. See muudab ainult joonist: lauses `a -> b` on `a` endiselt `b`
kohal.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Suunamata graafil `graph` pole nooli enne, kui määrate `dir`.

## arrowhead ja arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Kuju serva lõpus ja alguses. `arrowtail` on näha ainult koos `dir=both` või `dir=back`: see
on tavaline põhjus, miks see näib mitte midagi tegevat.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Nimed on väikeste tähtedega. Nime puhul, mida ta ei tunne, joonistab dot-engine tavalise
noole. Graphviz ei joonista ühtegi ja kirjutab hoiatuse.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Teeb nooled suuremaks või väiksemaks: `2` on kaks korda suurem. Need kasvavad ka paksu
joonega.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Kolmnurgad {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Tavaline nool ja sama teistpidi. `empty` ja `invempty` on vanemad nimed kujudele `onormal`
ja `oinv`.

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

## Ristkülikud, täpid ja jooned {#box}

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

## Teravikud ja kõverad {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` on kuju `vee` vanem nimi. `crow` on märk, mis andmebaasi skeemil tähendab „mitu“.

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

## Nooleta {#none}

<KeywordFacts ids="arrow:none" />

Joon läheb sõlmeni. [Jadas](#multiple) on `none` lühike tükk lihtsat joont.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Seest tühjad ja poolikud kujud {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Tähed nime ees:

- `o` jätab kuju seest tühjaks. Kujude `normal`, `inv`, `box`, `diamond` ja `dot` jaoks.
- `l` joonistab ainult vasaku poole, `r` ainult parema, piki serva vaadates. Iga kuju jaoks
  peale `dot`.

Võite kasutada mõlemat: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Kirjutage nende järele alati kuju. Üksik täht tähendab Graphvizis tavalist noolt, kuid
dot-engine eirab seda.

## Vanemad tähed {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` on sama mis `o` ja `half` sama mis `l`. Võite neid näha vanades failides, näiteks
`ediamond` ja `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Mitu kuju {#multiple}

<KeywordFacts ids="arrow:multiple" />

Kirjutage kuni neli nime üksteise järele. Esimene on see, mis on sõlme kõrval.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/arrows.html), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
