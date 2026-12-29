---
description: Napíšte text uzla, hrany alebo grafu
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky

Popisok je text, ktorý vidíte. Uzol zobrazuje svoj názov, kým mu nedáte popisok. Hrany, klastre
a graf žiadny vlastný nemajú.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Uzly teda môžu mať krátke názvy, ktoré sa ľahko píšu, a dlhé popisky.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Text môže mať jednu z dvoch podôb. V úvodzovkách je to obyčajný text s kódmi opísanými nižšie.
Medzi `<` a `>` je [v štýle HTML](./html-text) a jeho časti môžu byť hrubé alebo mať inú farbu.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` nechá uzol prázdny. V [zázname (record)](./records) popisok zároveň delí uzol na
polia.

## Nové riadky {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Pre nový riadok existujú tri kódy. Hovoria aj to, kam pôjde riadok, ktorý sa tam **končí**:
`\n` do stredu, `\l` vľavo a `\r` vpravo.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Ak má byť všetok text vľavo, ukončite aj posledný riadok znakom `\l`. Bez neho je posledný
riadok v strede.

Text sa nikdy nezalamuje za vás. Z dlhého popisku vznikne široký uzol.

## Názvy v texte {#type-escstring}

<KeywordFacts ids="type:escString" />

Niektoré kódy zastupujú názov. Nastavte takýto popisok raz pre všetky uzly alebo hrany a každý
zobrazí svoj vlastný. V popiskoch a odkazoch fungujú tak, ako sú;
v bubline (tooltip) napíšte dve spätné lomky. Ukážte na uzol
a uvidíte jeho bublinu.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Ak chcete napísať spätnú lomku, použite dve: `"C:\\temp"`.

## \N, \G a \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` je názov uzla. Funguje len na uzloch.
- `\G` je názov grafu alebo klastra, ktorému popisok patrí.
- `\L` je samotný popisok. Je určený pre odkazy a bubliny, nie pre popisky.

V [bubline](./links#tooltip) potrebujú tieto kódy aj `\E`, `\T` a `\H` dve spätné
lomky: `\\N`. S jednou dostanete len písmeno. Tak je to aj v Graphvize.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T a \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Pre hrany: `\T` je názov uzla na chvoste, `\H` uzla na hlave a `\E` sú oba, s operátorom medzi
nimi.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Špeciálne znaky {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Ľubovoľný znak môžete napísať tak, ako je. Alebo ho zapíšte tak, ako sa to robí v HTML, menom či
číslom: `&eacute;`, `&#945;`, `&#x3b1;`. Meno, ktoré neexistuje, zostane tak, ako ste ho
napísali.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Hovorí, od čoho merajú `\l` a `\r`. Predvolene je to okraj uzla. S `true` je to najširší riadok
textu, takže riadky zostanú pokope.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Dokumentácia Graphvizu ho uvádza aj pre hrany, klastre a graf. Tam nerobí nič.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attr-types/escString/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
