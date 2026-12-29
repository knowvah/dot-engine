---
description: Pište názvy s mezerami, dlouhé řetězce a komentáře
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Názvy, řetězce a komentáře

Názvy uzlů a hodnoty atributů se řídí stejnými pravidly. Obyčejné slovo může stát tak, jak
je. Cokoli jiného patří do uvozovek.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Uvozovky nejsou nikdy chybou. Nejste-li si jisti nebo názvy zapisuje program, dejte
uvozovky kolem všech.

## Obyčejná slova {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Písmena, číslice a `_`, ale bez číslice na začátku. Písmena jiných jazyků se počítají jako
písmena.

```dot sample
digraph {
  first_step -> café
}
```

Spojovník k nim nepatří: `a-b` je chyba a `"a-b"` je název.

## Čísla {#syntax-number}

<KeywordFacts ids="syntax:number" />

Číslo nepotřebuje uvozovky. Může mít znaménko minus a desetinnou tečku.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Názvy se porovnávají jako text, takže `1` a `1.0` jsou dva uzly. Písmeno hned za číslem ho
rozdělí: `1a` dá varování a dva uzly, `1` a `a`.

## V uvozovkách {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Mezi dvojitými uvozovkami je dovoleno všechno. Uvozovku uvnitř nich napište jako `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` a `"a"` jsou tentýž uzel: uvozovky nejsou součástí názvu. V
[popisku](./labels#type-escstring) mají význam i další kombinace s `\`.

## Ve stylu HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Hodnota mezi `<` a `>` se čte jako text ve stylu HTML. Je určena pro popisky. Viz
[text](./html-text) a [tabulky](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Závorky jsou součástí toho, čím to je: `<a>` a `"a"` jsou dva uzly.

## Dlouhé řetězce {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Řetězec lze rozložit na více řádků dvěma způsoby. Spojte řetězce v uvozovkách pomocí `+`,
nebo ukončete řádek uvnitř uvozovek znakem `\`. Ani jeden způsob nepřidá do textu
zalomení řádku.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Mezery na začátku dalšího řádku se stanou součástí řetězce, takže s `+` se text snáze
udržuje úhledný.

## Komentáře pro čtenáře {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Stejné jako v C a ve skriptech shellu. `//` a `#` platí do konce řádku a `/* … */` může mít
libovolnou délku.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Uvnitř uvozovek jsou to obyčejný text, takže webová adresa v řetězci je v bezpečí.

## Komentáře ve výstupu {#comment}

<KeywordFacts ids="attribute:comment" />

Text se dostane do SVG jako komentář XML vedle uzlu nebo hrany. V kresbě ho neuvidíte.
Pomůže vám najít místo v souboru.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/lang.html), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
