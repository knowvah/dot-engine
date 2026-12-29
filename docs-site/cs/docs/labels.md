---
description: Napište text uzlu, hrany nebo grafu
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Popisky

Popisek je text, který vidíte. Uzel ukazuje svůj název, dokud mu popisek nedáte. Hrany,
clustery a graf žádný vlastní nemají.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Uzly tak mohou mít krátké názvy, které se snadno píší, a dlouhé popisky.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Text má jednu ze dvou podob. V uvozovkách je to obyčejný text s kódy popsanými níže. Mezi
`<` a `>` je [ve stylu HTML](./html-text) a jeho části mohou být tučné nebo mít jinou barvu.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` nechá uzel prázdný. V [záznamu (record)](./records) popisek také dělí uzel na
pole.

## Nové řádky {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Pro nový řádek jsou tři kódy. Určují také, kam patří řádek, který tam **končí**: `\n`
doprostřed, `\l` doleva a `\r` doprava.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

U textu, který má být celý vlevo, ukončete pomocí `\l` i poslední řádek. Bez toho je
poslední řádek uprostřed.

Text se za vás nikdy nezalamuje do řádků. Dlouhý popisek udělá široký uzel.

## Názvy v textu {#type-escstring}

<KeywordFacts ids="type:escString" />

Některé kódy zastupují název. Nastavte takový popisek jednou pro všechny uzly nebo hrany a
každý ukáže ten svůj. V popiscích a odkazech fungují tak, jak jsou;
v tooltipu napište dvě zpětná lomítka. Najeďte na uzel a uvidíte
jeho popisek po najetí (tooltip).

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Chcete-li napsat zpětné lomítko, použijte dvě: `"C:\\temp"`.

## \N, \G a \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` je název uzlu. Funguje jen u uzlů.
- `\G` je název grafu nebo clusteru, ke kterému popisek patří.
- `\L` je samotný popisek. Je určen pro odkazy a tooltipy, ne pro popisky.

V [tooltipu](./links#tooltip) potřebují tyto kódy i `\E`, `\T` a `\H` dvě zpětná
lomítka: `\\N`. S jedním dostanete jen písmeno. Tak je to i v Graphvizu.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T a \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Pro hrany: `\T` je název uzlu u ocasu, `\H` uzlu u hlavy a `\E` jsou oba, s operátorem
mezi nimi.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Zvláštní znaky {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Každý znak můžete napsat tak, jak je. Nebo ho zapište jako v HTML, názvem či číslem:
`&eacute;`, `&#945;`, `&#x3b1;`. Název, který neexistuje, zůstane, jak jste ho napsali.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Říká, od čeho se měří `\l` a `\r`. Ve výchozím stavu je to okraj uzlu. S `true` je to
nejširší řádek textu, takže řádky zůstanou pohromadě.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Dokumentace Graphvizu ho uvádí i pro hrany, clustery a graf. Tam nedělá nic.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attr-types/escString/), dostupné pod
licencí [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
