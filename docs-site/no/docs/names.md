---
description: Skriv navn med mellomrom, lange strenger og kommentarer
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Navn, strenger og kommentarer

Navn på noder og verdier til attributter følger de samme reglene. Et vanlig ord kan stå som
det er. Alt annet skrives i anførselstegn.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Anførselstegn er aldri feil. Hvis du ikke er sikker, eller et program skriver navnene, sett
anførselstegn rundt alle sammen.

## Vanlige ord {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Bokstaver, sifre og `_`, men ikke et siffer i begynnelsen. Bokstaver fra andre språk teller
som bokstaver.

```dot sample
digraph {
  first_step -> café
}
```

En bindestrek er ikke en av dem: `a-b` er en feil, og `"a-b"` er et navn.

## Tall {#syntax-number}

<KeywordFacts ids="syntax:number" />

Et tall trenger ikke anførselstegn. Det kan ha et minustegn og et desimalpunktum.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Navn sammenlignes som tekst, så `1` og `1.0` er to noder. En bokstav rett etter et tall
deler det: `1a` gir en advarsel og to noder, `1` og `a`.

## I anførselstegn {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Mellom doble anførselstegn er alt tillatt. Skriv et anførselstegn inni dem som `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` og `"a"` er den samme noden: anførselstegnene er ikke en del av navnet. I en
[etikett](./labels#type-escstring) har også andre kombinasjoner med `\` en betydning.

## HTML-lignende {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

En verdi mellom `<` og `>` leses som HTML-lignende tekst. Den er ment for etiketter. Se
[tekst](./html-text) og [tabeller](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Vinkelparentesene er en del av hva verdien er: `<a>` og `"a"` er to noder.

## Lange strenger {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Det er to måter å fordele en streng over flere linjer på. Sett sammen strenger i
anførselstegn med `+`, eller avslutt en linje med `\` inne i anførselstegnene. Ingen av
dem legger til et linjeskift i teksten.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Mellomrom i begynnelsen av neste linje blir en del av strengen, så `+` er lettere å holde
ryddig.

## Kommentarer for leseren {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

De samme som i C og i skallskript. `//` og `#` gjelder ut linjen, og `/* … */` kan være så
lang du vil.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Inne i anførselstegn er de vanlig tekst, så en nettadresse i en streng er trygg.

## Kommentarer i utdataene {#comment}

<KeywordFacts ids="attribute:comment" />

Teksten havner i SVG-en som en XML-kommentar, ved siden av noden eller kanten. Du ser den
ikke i tegningen. Den hjelper deg å finne et sted i filen.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/lang.html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
