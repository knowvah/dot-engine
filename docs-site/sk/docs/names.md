---
description: Píšte názvy s medzerami, dlhé reťazce a komentáre
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Názvy, reťazce a komentáre

Názvy uzlov a hodnoty atribútov sa riadia rovnakými pravidlami. Obyčajné slovo môže stáť tak,
ako je. Všetko ostatné sa píše do úvodzoviek.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Úvodzovky nie sú nikdy chybou. Ak si nie ste istí alebo názvy píše program, dajte do úvodzoviek
všetky.

## Obyčajné slová {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Písmená, číslice a `_`, ale na začiatku nesmie byť číslica. Písmená iných jazykov sa počítajú
ako písmená.

```dot sample
digraph {
  first_step -> café
}
```

Spojovník medzi ne nepatrí: `a-b` je chyba a `"a-b"` je názov.

## Čísla {#syntax-number}

<KeywordFacts ids="syntax:number" />

Číslo nepotrebuje úvodzovky. Môže mať znamienko mínus a desatinnú bodku.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Názvy sa porovnávajú ako text, takže `1` a `1.0` sú dva uzly. Písmeno hneď za číslom ho
rozdelí: `1a` vyvolá varovanie a vzniknú dva uzly, `1` a `a`.

## V úvodzovkách {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Medzi dvojitými úvodzovkami je povolené všetko. Úvodzovku vnútri nich napíšte ako `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` a `"a"` sú ten istý uzol: úvodzovky nie sú súčasťou názvu. V
[popisku](./labels#type-escstring) majú význam aj ďalšie kombinácie so znakom `\`.

## V štýle HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Hodnota medzi `<` a `>` sa číta ako text v štýle HTML. Je určená pre popisky. Pozrite si
[text](./html-text) a [tabuľky](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Zátvorky sú súčasťou toho, čím hodnota je: `<a>` a `"a"` sú dva uzly.

## Dlhé reťazce {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Reťazec možno rozložiť na viac riadkov dvoma spôsobmi. Spojte reťazce v úvodzovkách znakom `+`,
alebo ukončite riadok znakom `\` vnútri úvodzoviek. Ani jeden spôsob nepridá do textu
zalomenie riadka.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Medzery na začiatku ďalšieho riadka sa stanú súčasťou reťazca, takže s `+` sa ľahšie udrží
poriadok.

## Komentáre pre čitateľa {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Rovnaké ako v C a v shellových skriptoch. `//` a `#` siahajú po koniec riadka
a `/* … */` môže mať ľubovoľnú dĺžku.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

V úvodzovkách sú to obyčajné znaky, takže webová adresa v reťazci je v bezpečí.

## Komentáre vo výstupe {#comment}

<KeywordFacts ids="attribute:comment" />

Text sa dostane do SVG ako XML komentár, vedľa uzla alebo hrany. V kresbe ho nevidíte. Pomáha
vám nájsť miesto v súbore.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/lang.html), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
