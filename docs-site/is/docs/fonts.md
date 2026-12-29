---
description: Breyttu letrinu, stærð þess og lit
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Letur

Texti er svartur, 14 punktar á hæð og með Times, nema þú segir annað.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Grafið, hnútar og leggir eru stillt hvert í sínu lagi. Til að nota eitt letur alls staðar
skaltu stilla það þrisvar:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Til að breyta aðeins hluta merkis, sjá [HTML-legan texta](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Nafn á letri. Letrið er ekki hluti af teikningunni: sá sem skoðar hana þarf að hafa það,
annars sér hann annað. Fyrir lista skaltu setja kommur á milli nafnanna, eins og í CSS. Það
fyrsta sem er til er notað.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` og `Oblique` á eftir bandstriki virka fyrir leturgerðirnar sem hver
PostScript-prentari hefur: þar á meðal Times, Helvetica og Courier. Fyrir annað letur skaltu
nota [HTML-legt merki](./html-text) með `<B>` eða `<I>`.

Stærð hnúta miðast við breidd textans í því letri. Hvernig dot-engine mælir hana stendur í
[Textamæling](/is/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Stærðin í punktum. Hnútar stækka með henni. Notaðu 1 eða meira: Graphviz tekur minni tölu
sem 1 og dot-engine gerir það ekki enn.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Litur textans eingöngu. Notaðu nafn, svo sem `blue`, eða kóða, svo sem `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Tvö gildi virka öðruvísi hér. `none` gefur svartan texta, þar sem Graphviz teiknar engan
texta. Listi af litum gefur líka svartan texta, með viðvörun.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Hvernig nöfn þriggja gamalla leturgerða eru skrifuð í SVG-skrána: Times, Helvetica og
Courier. Með `svg` verður Helvetica að `sans-Serif` og Courier að `monospace`. Án þess, eða
með `ps` eða `gd`, helst nafnið og almennu nafni er bætt við: `Helvetica,sans-Serif`. Annað
letur breytist ekki.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Þú þarft þetta sjaldan.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attrs/fontname/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
