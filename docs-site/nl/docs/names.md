---
description: Schrijf namen met spaties, lange strings en commentaar
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Namen, strings en commentaar

Namen van knopen en waarden van attributen volgen dezelfde regels. Een gewoon woord kan
blijven zoals het is. Al het andere komt tussen aanhalingstekens.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Aanhalingstekens zijn nooit fout. Als u niet zeker bent, of een programma de namen schrijft,
zet ze dan allemaal tussen aanhalingstekens.

## Gewone woorden {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Letters, cijfers en `_`, maar geen cijfer aan het begin. Letters van andere talen tellen als
letters.

```dot sample
digraph {
  first_step -> café
}
```

Een koppelteken hoort daar niet bij: `a-b` is een fout, en `"a-b"` is een naam.

## Getallen {#syntax-number}

<KeywordFacts ids="syntax:number" />

Een getal heeft geen aanhalingstekens nodig. Het mag een minteken en een decimale punt
hebben.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Namen worden als tekst vergeleken, dus `1` en `1.0` zijn twee knopen. Een letter direct na
een getal splitst het: `1a` geeft een waarschuwing en twee knopen, `1` en `a`.

## Tussen aanhalingstekens {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Tussen dubbele aanhalingstekens is alles toegestaan. Schrijf een aanhalingsteken daarbinnen
als `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` en `"a"` zijn dezelfde knoop: de aanhalingstekens horen niet bij de naam. In een
[label](./labels#type-escstring) hebben ook andere combinaties met `\` een betekenis.

## HTML-achtig {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Een waarde tussen `<` en `>` wordt als HTML-achtige tekst gelezen. Die is bedoeld voor
labels. Zie [tekst](./html-text) en [tabellen](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

De haken horen bij wat het is: `<a>` en `"a"` zijn twee knopen.

## Lange strings {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Er zijn twee manieren om een string over meerdere regels te verdelen. Voeg strings tussen
aanhalingstekens samen met `+`, of eindig een regel met `\` binnen de aanhalingstekens. Geen
van beide voegt een regeleinde aan de tekst toe.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Spaties aan het begin van de volgende regel worden deel van de string, dus met `+` blijft het
gemakkelijker netjes.

## Commentaar voor de lezer {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Hetzelfde als in C en in shellscripts. `//` en `#` lopen tot het einde van de regel, en
`/* … */` mag elke lengte hebben.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Binnen aanhalingstekens zijn ze gewone tekst, dus een webadres in een string is veilig.

## Commentaar in de uitvoer {#comment}

<KeywordFacts ids="attribute:comment" />

De tekst komt als XML-commentaar in de SVG, naast de knoop of kant. U ziet hem niet in de
tekening. Hij helpt u een plek in het bestand te vinden.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/lang.html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
