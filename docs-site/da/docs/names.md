---
description: Skriv navne med mellemrum, lange strenge og kommentarer
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Navne, strenge og kommentarer

Navne på knuder og værdier af attributter følger de samme regler. Et almindeligt ord kan
stå, som det er. Alt andet skal i anførselstegn.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Anførselstegn er aldrig forkerte. Er du ikke sikker, eller skriver et program navnene, så
sæt anførselstegn om dem alle.

## Almindelige ord {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Bogstaver, cifre og `_`, men intet ciffer først. Bogstaver fra andre sprog tæller som
bogstaver.

```dot sample
digraph {
  first_step -> café
}
```

En bindestreg er ikke en af dem: `a-b` er en fejl, og `"a-b"` er et navn.

## Tal {#syntax-number}

<KeywordFacts ids="syntax:number" />

Et tal behøver ingen anførselstegn. Det kan have et minustegn og et decimalpunktum.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Navne sammenlignes som tekst, så `1` og `1.0` er to knuder. Et bogstav lige efter et tal
deler det: `1a` giver en advarsel og to knuder, `1` og `a`.

## I anførselstegn {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Mellem dobbelte anførselstegn er alt tilladt. Skriv et anførselstegn inden i dem som `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` og `"a"` er den samme knude: anførselstegnene er ikke en del af navnet. I en
[etiket](./labels#type-escstring) har andre kombinationer med `\` også en betydning.

## HTML-lignende {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

En værdi mellem `<` og `>` læses som HTML-lignende tekst. Den er beregnet til etiketter. Se
[tekst](./html-text) og [tabeller](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Parenteserne er en del af, hvad det er: `<a>` og `"a"` er to knuder.

## Lange strenge {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Der er to måder at fordele en streng over flere linjer på. Saml strenge i anførselstegn med
`+`, eller slut en linje med `\` inden for anførselstegnene. Ingen af delene føjer et
linjeskift til teksten.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Mellemrum i begyndelsen af den næste linje bliver en del af strengen, så `+` er lettere at
holde pæn.

## Kommentarer til læseren {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

De samme som i C og i shellscripts. `//` og `#` løber til slutningen af linjen, og
`/* … */` kan have enhver længde.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Inden i anførselstegn er de almindelig tekst, så en webadresse i en streng er sikker.

## Kommentarer i outputtet {#comment}

<KeywordFacts ids="attribute:comment" />

Teksten kommer med i SVG'en som en XML-kommentar ved siden af knuden eller kanten. Du ser
den ikke i tegningen. Den hjælper dig med at finde et sted i filen.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/lang.html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
