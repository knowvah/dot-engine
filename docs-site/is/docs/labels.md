---
description: Skrifaðu textann á hnút, legg eða graf
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Merki

Merki er textinn sem þú sérð. Hnútur sýnir nafn sitt þar til þú gefur honum merki. Leggir,
klasar og grafið hafa ekkert af sjálfu sér.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Þannig geta hnútar haft stutt nöfn, sem auðvelt er að skrifa, og löng merki.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Textinn kemur í öðru af tveimur sniðum. Í gæsalöppum er hann venjulegur texti, með kóðunum
sem lýst er hér fyrir neðan. Milli `<` og `>` er hann [HTML-legur](./html-text) og hlutar
hans geta verið feitletraðir eða haft annan lit.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` skilur hnútinn eftir tóman. Í [færslu (record)](./records) skiptir merkið
hnútnum líka í reiti.

## Nýjar línur {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Þrír kóðar eru fyrir nýja línu. Þeir segja líka hvert línan sem **endar** þar fer: `\n` í
miðjuna, `\l` til vinstri og `\r` til hægri.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Fyrir texta sem er allur vinstra megin skaltu líka enda síðustu línuna á `\l`. Án þess er
síðasta línan í miðjunni.

Texti er aldrei brotinn í línur fyrir þig. Langt merki býr til breiðan hnút.

## Nöfn í textanum {#type-escstring}

<KeywordFacts ids="type:escString" />

Sumir kóðar standa fyrir nafn. Stilltu slíkt merki einu sinni, fyrir alla hnúta eða leggi,
og hver sýnir sitt. Þeir virka í merkjum og tenglum eins og þeir eru; í ábendingu skaltu
skrifa tvö öfug skástrik. Bentu á hnút til að sjá ábendingu hans.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Til að skrifa öfugt skástrik skaltu nota tvö: `"C:\\temp"`.

## \N, \G og \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` er nafn hnútsins. Það virkar aðeins á hnútum.
- `\G` er nafn grafsins, eða klasans, sem merkið tilheyrir.
- `\L` er merkið sjálft. Það er fyrir tengla og ábendingar, ekki merki.

Í [ábendingu](./links#tooltip) þurfa þessir kóðar og `\E`, `\T` og `\H` tvö öfug
skástrik: `\\N`. Með einu færðu bara stafinn. Þannig er það líka í Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T og \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Fyrir leggi: `\T` er nafn hnútsins við halann, `\H` þess við hausinn og `\E` er bæði, með
virkjanum á milli þeirra.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Sértákn {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Þú getur slegið inn hvaða staf sem er eins og hann er. Eða skrifað hann eins og HTML gerir,
með nafni eða númeri: `&eacute;`, `&#945;`, `&#x3b1;`. Nafn sem er ekki til stendur eins
og þú skrifaðir það.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Segir frá hverju `\l` og `\r` mæla. Sjálfgefið er það jaðar hnútsins. Með `true` er það
breiðasta lína textans, svo línurnar haldast saman.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Skjölun Graphviz telur það líka upp fyrir leggi, klasa og grafið. Þar gerir það ekkert.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attr-types/escString/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
