---
description: Scrieți nume cu spații, șiruri lungi și comentarii
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nume, șiruri și comentarii

Numele nodurilor și valorile atributelor urmează aceleași reguli. Un cuvânt simplu poate sta
așa cum este. Orice altceva se pune între ghilimele.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Ghilimelele nu sunt niciodată greșite. Dacă nu sunteți sigur sau un program scrie numele, puneți
ghilimele în jurul tuturor.

## Cuvinte simple {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Litere, cifre și `_`, dar fără cifră la început. Literele din alte limbi contează ca litere.

```dot sample
digraph {
  first_step -> café
}
```

Cratima nu face parte dintre ele: `a-b` este o eroare, iar `"a-b"` este un nume.

## Numere {#syntax-number}

<KeywordFacts ids="syntax:number" />

Un număr nu are nevoie de ghilimele. Poate avea un semn minus și un punct zecimal.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Numele se compară ca text, deci `1` și `1.0` sunt două noduri. O literă imediat după un număr îl
desparte: `1a` dă un avertisment și două noduri, `1` și `a`.

## Între ghilimele {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Între ghilimele duble, totul este permis. Scrieți o ghilimea în interior ca `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` și `"a"` sunt același nod: ghilimelele nu fac parte din nume. Într-o
[etichetă](./labels#type-escstring), și alte combinații cu `\` au un sens.

## În stil HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

O valoare între `<` și `>` este citită ca text în stil HTML. Este gândită pentru etichete.
Vedeți [text](./html-text) și [tabele](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Parantezele unghiulare fac parte din ceea ce este: `<a>` și `"a"` sunt două noduri.

## Șiruri lungi {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Există două moduri de a întinde un șir pe mai multe linii. Uniți șiruri între ghilimele cu `+`
sau încheiați o linie cu `\` în interiorul ghilimelelor. Niciunul nu adaugă un rând nou în
text.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Spațiile de la începutul liniei următoare devin parte din șir, deci cu `+` este mai ușor să
păstrați ordinea.

## Comentarii pentru cititor {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

La fel ca în C și în scripturile shell. `//` și `#` merg până la sfârșitul liniei, iar
`/* … */` poate avea orice lungime.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Între ghilimele sunt text obișnuit, deci o adresă web într-un șir este în siguranță.

## Comentarii în rezultat {#comment}

<KeywordFacts ids="attribute:comment" />

Textul ajunge în SVG ca un comentariu XML, lângă nod sau muchie. Nu îl vedeți în desen. Vă
ajută să găsiți un loc în fișier.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/lang.html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
