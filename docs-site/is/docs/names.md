---
description: Skrifaðu nöfn með bilum, langa strengi og athugasemdir
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nöfn, strengir og athugasemdir

Nöfn hnúta og gildi eiginda fylgja sömu reglum. Venjulegt orð getur staðið eins og það er.
Allt annað fer í gæsalappir.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Gæsalappir eru aldrei rangar. Ef þú ert ekki viss, eða forrit skrifar nöfnin, settu þá
gæsalappir utan um þau öll.

## Venjuleg orð {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Bókstafir, tölustafir og `_`, en enginn tölustafur í byrjun. Bókstafir annarra tungumála
teljast bókstafir.

```dot sample
digraph {
  first_step -> café
}
```

Bandstrik er ekki þar á meðal: `a-b` er villa og `"a-b"` er nafn.

## Tölur {#syntax-number}

<KeywordFacts ids="syntax:number" />

Tala þarf engar gæsalappir. Hún má hafa mínusmerki og tugabrotspunkt.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Nöfn eru borin saman sem texti, svo `1` og `1.0` eru tveir hnútar. Bókstafur strax á eftir
tölu klýfur hana: `1a` gefur viðvörun og tvo hnúta, `1` og `a`.

## Í gæsalöppum {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Milli tvöfaldra gæsalappa er allt leyfilegt. Skrifaðu gæsalöpp inni í þeim sem `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` og `"a"` eru sami hnúturinn: gæsalappirnar eru ekki hluti af nafninu. Í
[merki](./labels#type-escstring) hafa aðrar samsetningar með `\` líka merkingu.

## HTML-legt {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Gildi milli `<` og `>` er lesið sem HTML-legur texti. Það er ætlað merkjum. Sjá
[texta](./html-text) og [töflur](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Oddklofarnir eru hluti af því hvað það er: `<a>` og `"a"` eru tveir hnútar.

## Langir strengir {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Það eru tvær leiðir til að dreifa streng yfir nokkrar línur. Tengdu strengi í gæsalöppum
með `+`, eða endaðu línu á `\` innan gæsalappanna. Hvorugt bætir línuskilum í textann.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Bil í byrjun næstu línu verða hluti af strengnum, svo auðveldara er að halda `+`
snyrtilegu.

## Athugasemdir fyrir lesandann {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Eins og í C og í skeljarskriftum. `//` og `#` ná til enda línunnar og `/* … */` geta verið
hversu löng sem er.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Innan gæsalappa eru þau venjulegur texti, svo vefslóð í streng er óhætt.

## Athugasemdir í úttakinu {#comment}

<KeywordFacts ids="attribute:comment" />

Textinn fer í SVG-skrána sem XML-athugasemd, við hliðina á hnútnum eða leggnum. Þú sérð
hann ekki í teikningunni. Hann hjálpar þér að finna stað í skránni.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/doc/info/lang.html), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
