---
description: Skriv namn med blanksteg, långa strängar och kommentarer
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Namn, strängar och kommentarer

Namn på noder och värden på attribut följer samma regler. Ett vanligt ord kan stå som det är.
Allt annat sätts inom citattecken.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Citattecken är aldrig fel. Om du inte är säker, eller om ett program skriver namnen, sätt
citattecken runt allihop.

## Vanliga ord {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Bokstäver, siffror och `_`, men ingen siffra i början. Bokstäver från andra språk räknas som
bokstäver.

```dot sample
digraph {
  first_step -> café
}
```

Ett bindestreck hör inte dit: `a-b` är ett fel, och `"a-b"` är ett namn.

## Tal {#syntax-number}

<KeywordFacts ids="syntax:number" />

Ett tal behöver inga citattecken. Det kan ha ett minustecken och en decimalpunkt.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Namn jämförs som text, så `1` och `1.0` är två noder. En bokstav direkt efter ett tal delar
det: `1a` ger en varning och två noder, `1` och `a`.

## Inom citattecken {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Mellan dubbla citattecken är allt tillåtet. Skriv ett citattecken inom dem som `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` och `"a"` är samma nod: citattecknen hör inte till namnet. I en
[etikett](./labels#type-escstring) har även andra kombinationer med `\` en betydelse.

## HTML-liknande {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Ett värde mellan `<` och `>` läses som HTML-liknande text. Det är avsett för etiketter. Se
[text](./html-text) och [tabeller](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Vinkelparenteserna hör till vad det är: `<a>` och `"a"` är två noder.

## Långa strängar {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Det finns två sätt att sprida ut en sträng över flera rader. Foga ihop strängar inom
citattecken med `+`, eller avsluta en rad med `\` innanför citattecknen. Inget av sätten
lägger till en radbrytning i texten.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Blanksteg i början av nästa rad blir en del av strängen, så med `+` är det lättare att hålla
ordning.

## Kommentarer för läsaren {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Samma som i C och i skalskript. `//` och `#` gäller till radens slut, och `/* … */` kan vara
hur långa som helst.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Inom citattecken är de vanlig text, så en webbadress i en sträng går bra.

## Kommentarer i utdata {#comment}

<KeywordFacts ids="attribute:comment" />

Texten hamnar i SVG:n som en XML-kommentar, bredvid noden eller kanten. Du ser den inte i
ritningen. Den hjälper dig att hitta ett ställe i filen.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/lang.html), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
