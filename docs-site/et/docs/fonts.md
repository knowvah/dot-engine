---
description: Muutke fonti, selle suurust ja värvi
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fondid

Tekst on must, 14 punkti kõrge ja fondis Times, kui te ei ütle teisiti.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Graafi, sõlmede ja servade jaoks määratakse see eraldi. Et kasutada kõikjal üht fonti,
määrake see kolm korda:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Kui soovite muuta ainult osa sildist, vaadake lehte [HTML-laadne tekst](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Fondi nimi. Font ei ole joonise osa: joonise vaatajal peab see olema, muidu näeb ta teist
fonti. Loendi jaoks pange nimede vahele komad, nagu CSS-is. Kasutatakse esimest, mis on
olemas.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` ja `Oblique` sidekriipsu järel töötavad fontidega, mis on igal PostScripti
printeril: nende seas on Times, Helvetica ja Courier. Teiste fontide puhul kasutage
[HTML-laadset silti](./html-text) koos elemendiga `<B>` või `<I>`.

Sõlmede suurus arvutatakse teksti laiuse järgi selles fondis. Kuidas dot-engine seda mõõdab,
on kirjas lehel [Teksti mõõtmine](/et/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Suurus punktides. Sõlmed kasvavad koos sellega. Kasutage väärtust 1 või suuremat: Graphviz
loeb väiksema arvu väärtuseks 1, dot-engine aga veel mitte.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Ainult teksti värv. Kasutage nime, näiteks `blue`, või koodi, näiteks `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Kaks väärtust töötavad siin teisiti. `none` annab musta teksti, Graphviz aga ei joonista
üldse teksti. Ka värvide loend annab musta teksti ja hoiatuse.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Kuidas kirjutatakse SVG-sse kolme vana fondi nimed: Times, Helvetica ja Courier. Väärtusega
`svg` muutub Helvetica nimeks `sans-Serif` ja Courier nimeks `monospace`. Ilma selleta või
väärtustega `ps` või `gd` jääb nimi alles ja lisatakse üldine nimi: `Helvetica,sans-Serif`.
Teised fondid ei muutu.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Seda läheb harva vaja.

*Osa sellest lehest põhineb [Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/fontname/),
mis on avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
