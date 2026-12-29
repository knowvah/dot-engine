---
description: Combinați text îngroșat, culori și dimensiuni într-o singură etichetă
sourceHash: c9d266c7c21df3d43ba274b5d64214f7c6d23d7c1768138a9632a71296418ffe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etichete în stil HTML: text

O etichetă între `<` și `>` în loc de ghilimele își poate schimba aspectul de la un cuvânt la
altul.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

La ce să fiți atenți:

- Doar arată ca HTML. Elementele de pe această pagină și cele pentru [tabele](./html-tables)
  sunt tot ce există.
- Închideți fiecare element: `<BR/>`, nu `<BR>`.
- Scrieți `&`, `<` și `>` în text ca `&amp;`, `&lt;` și `&gt;`.
- `\n` și alte coduri cu bară oblică inversă nu funcționează. Folosiți `<BR/>`.

După o greșeală, nodul este desenat fără etichetă și apare o eroare. Comanda `dot` din Graphviz
nu desenează nimic.

## Îngroșat, cursiv și linii {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Îngroșat, cursiv, o linie sub, peste sau prin text. Le puteți pune una în alta.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Text jos și sus {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Mută textul în jos sau în sus. Textul nu devine mai mic. Pentru aceasta, puneți un `FONT` în
jurul lui.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Rânduri noi {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` spune unde ajunge rândul care **se termină** acolo. Deci puneți unul și la sfârșitul
ultimului rând.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

O trecere la linie nouă în fișierul DOT însuși nu se vede, dar spațiile de la începutul liniei
următoare se văd. Așadar, nu indentați textul.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Schimbă culoarea, fontul sau dimensiunea pentru ce se află în el. Ce lăsați deoparte rămâne ca
în jurul lui.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Comentarii {#comment}

<KeywordFacts ids="html:comment" />

Textul dintre `<!--` și `-->` este lăsat deoparte.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/shapes.html#html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
