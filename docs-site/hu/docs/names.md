---
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
description: Írjon szóközös neveket, hosszú karakterláncokat és megjegyzéseket
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nevek, karakterláncok és megjegyzések

A csúcsok nevei és az attribútumok értékei ugyanazokat a szabályokat követik. Egy egyszerű szó
állhat magában. Minden más idézőjelbe kerül.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Az idézőjel sosem hiba. Ha nem biztos a dolgában, vagy a neveket egy program írja, tegye
mindegyiket idézőjelbe.

## Egyszerű szavak {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Betűk, számjegyek és `_`, de az elején nem állhat számjegy. Más nyelvek betűi is betűnek
számítanak.

```dot sample
digraph {
  first_step -> café
}
```

A kötőjel nem tartozik közéjük: az `a-b` hiba, az `"a-b"` pedig név.

## Számok {#syntax-number}

<KeywordFacts ids="syntax:number" />

A számnak nem kell idézőjel. Lehet benne mínuszjel és tizedespont.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

A nevek szövegként hasonlítódnak össze, így az `1` és az `1.0` két csúcs. A közvetlenül egy szám
után álló betű kettévágja azt: az `1a` figyelmeztetést és két csúcsot ad, az `1` és az `a`
csúcsot.

## Idézőjelben {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Kettős idézőjelek között minden megengedett. A bennük lévő idézőjelet `\"` alakban írja.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

Az `a` és az `"a"` ugyanaz a csúcs: az idézőjelek nem részei a névnek. Egy
[címkében](./labels#type-escstring) a `\` jelet tartalmazó más kombinációknak is van jelentésük.

## HTML-szerű {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

A `<` és `>` közötti érték HTML-szerű szövegként olvasódik. Címkékhez való. Lásd:
[szöveg](./html-text) és [táblázatok](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

A zárójelek hozzátartoznak ahhoz, ami: az `<a>` és az `"a"` két csúcs.

## Hosszú karakterláncok {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Egy karakterláncot kétféleképpen oszthat több sorra. Fűzze össze az idézőjeles karakterláncokat
a `+` jellel, vagy zárja a sort `\` jellel az idézőjeleken belül. Egyik sem tesz sortörést a
szövegbe.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

A következő sor elején álló szóközök a karakterlánc részévé válnak, ezért a `+` jellel könnyebb
rendben tartani a szöveget.

## Megjegyzések az olvasónak {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Ugyanúgy, mint a C nyelvben és a shellszkriptekben. A `//` és a `#` a sor végéig tart, a
`/* … */` pedig bármilyen hosszú lehet.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Idézőjelek között ezek egyszerű szöveg, így egy webcím biztonságosan állhat egy
karakterláncban.

## Megjegyzések a kimenetben {#comment}

<KeywordFacts ids="attribute:comment" />

A szöveg XML-megjegyzésként kerül az SVG-be, a csúcs vagy az él mellé. A rajzon nem látszik.
Segít megtalálni egy helyet a fájlban.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/doc/info/lang.html)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
