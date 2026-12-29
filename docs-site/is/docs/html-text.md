---
description: Blandaðu feitletri, litum og stærðum í einu merki
sourceHash: c9d266c7c21df3d43ba274b5d64214f7c6d23d7c1768138a9632a71296418ffe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-leg merki: texti

Merki milli `<` og `>` í stað gæsalappa getur breytt útliti sínu frá orði til orðs.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Það sem þarf að gæta að:

- Það líkist aðeins HTML. Einindin á þessari síðu og þau fyrir [töflur](./html-tables) eru
  allt sem til er.
- Lokaðu hverju einindi: `<BR/>`, ekki `<BR>`.
- Skrifaðu `&`, `<` og `>` í textanum sem `&amp;`, `&lt;` og `&gt;`.
- `\n` og aðrir kóðar með öfugu skástriki virka ekki. Notaðu `<BR/>`.

Eftir villu er hnúturinn teiknaður án merkisins og villa kemur. Skipunin `dot` í Graphviz
teiknar alls ekkert.

## Feitletur, skáletur og línur {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Feitletur, skáletur, lína undir, yfir eða í gegnum textann. Þú getur sett eitt inn í annað.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Lágsettur og hásettur texti {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Færir textann niður eða upp. Hann minnkar ekki. Til þess skaltu setja `FONT` utan um hann.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Nýjar línur {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` segir hvert línan sem **endar** þar fer. Settu því eitt í lok síðustu línunnar
líka.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Línuskil í sjálfri DOT-skránni sjást ekki, en bilin í byrjun næstu línu gera það. Ekki draga
textann því inn.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Breytir lit, letri eða stærð þess sem í því er. Það sem þú sleppir helst eins og það er
utan um það.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Athugasemdir {#comment}

<KeywordFacts ids="html:comment" />

Texta milli `<!--` og `-->` er sleppt.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/shapes.html#html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
