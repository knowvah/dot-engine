---
description: Kirjutage tühikutega nimesid, pikki sõnesid ja kommentaare
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nimed, sõned ja kommentaarid

Sõlmede nimede ja atribuutide väärtuste kohta kehtivad samad reeglid. Lihtne sõna võib olla
nii, nagu see on. Kõik muu pannakse jutumärkidesse.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Jutumärgid ei ole kunagi valed. Kui te pole kindel või kui nimesid kirjutab programm, pange
need kõik jutumärkidesse.

## Lihtsad sõnad {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Tähed, numbrimärgid ja `_`, kuid alguses ei tohi olla numbrimärki. Ka muude keelte tähed
loetakse tähtedeks.

```dot sample
digraph {
  first_step -> café
}
```

Sidekriips nende hulka ei kuulu: `a-b` on viga ja `"a-b"` on nimi.

## Arvud {#syntax-number}

<KeywordFacts ids="syntax:number" />

Arv ei vaja jutumärke. Sellel võib olla miinusmärk ja komakoha punkt.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Nimesid võrreldakse tekstina, seega `1` ja `1.0` on kaks sõlme. Vahetult arvu järel olev
täht poolitab selle: `1a` annab hoiatuse ja kaks sõlme, `1` ja `a`.

## Jutumärkides {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Topeltjutumärkide vahel on kõik lubatud. Nende sees kirjutage jutumärk kujul `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` ja `"a"` on sama sõlm: jutumärgid ei ole nime osa. [Sildis](./labels#type-escstring)
on tähendus ka muudel kombinatsioonidel märgiga `\`.

## HTML-laadsed sõned {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Väärtust märkide `<` ja `>` vahel loetakse HTML-laadse tekstina. See on mõeldud siltide
jaoks. Vaadake lehti [tekst](./html-text) ja [tabelid](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Noolsulud on osa sellest, mis see on: `<a>` ja `"a"` on kaks sõlme.

## Pikad sõned {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Sõne saab mitmele reale jaotada kahel viisil. Ühendage jutumärkides sõned märgiga `+` või
lõpetage rida jutumärkide sees märgiga `\`. Kumbki ei lisa teksti reavahetust.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Järgmise rea alguses olevad tühikud saavad sõne osaks, seega on `+` abil lihtsam kõike
korras hoida.

## Kommentaarid lugejale {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Samad mis C-s ja kestaskriptides. `//` ja `#` kehtivad rea lõpuni ning `/* … */` võib olla
kui tahes pikk.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Jutumärkide sees on need tavaline tekst, seega on veebiaadress sõnes ohutu.

## Kommentaarid väljundis {#comment}

<KeywordFacts ids="attribute:comment" />

Tekst läheb SVG-sse XML-i kommentaarina sõlme või serva juurde. Joonisel te seda ei näe.
See aitab leida kohta failis.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/doc/info/lang.html),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
