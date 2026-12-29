---
description: Kirjutage sõlme, serva või graafi tekst
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sildid

Silt on tekst, mida te näete. Sõlm näitab oma nime, kuni te annate sellele sildi. Servadel,
klastritel ja graafil oma silti ei ole.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Seega võivad sõlmedel olla lühikesed nimed, mida on lihtne kirjutada, ja pikad sildid.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Tekst on ühel kahest kujust. Jutumärkides on see lihttekst koos allpool kirjeldatud
koodidega. Märkide `<` ja `>` vahel on see [HTML-laadne](./html-text) ja selle osad võivad
olla paksus kirjas või teist värvi.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` jätab sõlme tühjaks. [Kirjes](./records) jagab silt sõlme ka väljadeks.

## Uued read {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Uue rea jaoks on kolm koodi. Need ütlevad ka, kuhu läheb rida, mis seal **lõpeb**: `\n`
keskele, `\l` vasakule ja `\r` paremale.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Kui kogu tekst peab olema vasakul, lõpetage ka viimane rida koodiga `\l`. Ilma selleta on
viimane rida keskel.

Teksti ei murta teie eest kunagi ridadeks. Pikk silt teeb sõlme laiaks.

## Nimed tekstis {#type-escstring}

<KeywordFacts ids="type:escString" />

Mõned koodid asendavad nime. Määrake selline silt üks kord kõigile sõlmedele või servadele
ja igaüks näitab oma nime. Need töötavad siltides ja linkides sellisel kujul; kohtspikris
kirjutage kaks kaldkriipsu. Kohtspikri
nägemiseks viige kursor sõlme kohale.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Kaldkriipsu kirjutamiseks kasutage kaht: `"C:\\temp"`.

## \N, \G ja \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` on sõlme nimi. See töötab ainult sõlmedel.
- `\G` on selle graafi või klastri nimi, millele silt kuulub.
- `\L` on silt ise. See on linkide ja kohtspikrite, mitte siltide jaoks.

[Kohtspikris](./links#tooltip) vajavad need koodid ja `\E`, `\T` ja `\H` kaht
kaldkriipsu: `\\N`. Ühega saate ainult tähe. Nii on see ka Graphvizis.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T ja \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Servade jaoks: `\T` on saba juures oleva sõlme nimi, `\H` pea juures oleva sõlme nimi ja
`\E` on mõlemad koos nendevahelise operaatoriga.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Erimärgid {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Iga märgi saab tippida sellisena, nagu see on. Või kirjutage see nii, nagu HTML seda teeb,
nime või numbriga: `&eacute;`, `&#945;`, `&#x3b1;`. Olematu nimi jääb selliseks, nagu te
selle kirjutasite.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Ütleb, millest `\l` ja `\r` mõõdavad. Vaikimisi on see sõlme serv. Väärtusega `true` on see
teksti kõige laiem rida, nii et read püsivad koos.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphvizi dokumentatsioon loetleb seda ka servade, klastrite ja graafi jaoks. Seal see ei
tee midagi.

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/docs/attr-types/escString/),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
