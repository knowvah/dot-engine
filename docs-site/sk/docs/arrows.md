---
description: Vyberte konce hrany
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hroty šípok

V grafe `digraph` sa každá hrana končí šípkou. Môžete vybrať jej tvar a veľkosť a dať
šípku aj na druhý koniec.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Ktoré konce majú šípku. Mení to len kresbu: v `a -> b` je `a` stále nad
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

Neorientovaný `graph` nemá šípky, kým nenastavíte `dir`.

## arrowhead a arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Tvar na konci a na začiatku hrany. `arrowtail` sa zobrazí len s `dir=both` alebo
`dir=back`: to je obvyklý dôvod, prečo sa zdá, že nerobí nič.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Názvy sa píšu malými písmenami. Pre názov, ktorý nepozná, dot-engine nakreslí normálnu
šípku. Graphviz nenakreslí žiadnu a vypíše varovanie.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Zväčší alebo zmenší šípky: `2` je dvakrát také veľké. Zväčšujú sa aj s hrubou
čiarou.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Trojuholníky {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Normálna šípka a tá istá otočená opačne. `empty` a `invempty` sú staršie názvy pre
`onormal` a `oinv`.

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

## Obdĺžniky, bodky a čiary {#box}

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

## Hroty a krivky {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` je starší názov pre `vee`. `crow` je značka pre „veľa“ v diagrame databázy.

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

## Bez šípky {#none}

<KeywordFacts ids="arrow:none" />

Čiara vedie až po uzol. V rámci [postupnosti](#multiple) je `none` krátky kúsok holej
čiary.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Duté a polovičné tvary {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Písmená pred názvom:

- `o` nechá tvar prázdny. Pre `normal`, `inv`, `box`, `diamond` a `dot`.
- `l` nakreslí len ľavú polovicu, `r` len pravú, pri pohľade pozdĺž hrany. Pre každý
  tvar okrem `dot`.

Môžete použiť oboje: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Vždy za nimi napíšte tvar. Samotné písmeno znamená v Graphvize normálnu šípku, ale
dot-engine ho ignoruje.

## Staršie písmená {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` je to isté ako `o` a `half` to isté ako `l`. V starých súboroch ich môžete vidieť ako
`ediamond` a `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Viac tvarov {#multiple}

<KeywordFacts ids="arrow:multiple" />

Napíšte za sebou najviac štyri názvy. Prvý je ten, ktorý je pri uzle.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/arrows.html), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
