---
description: Settu mynd í hnút
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Myndir í hnútum

Hnútur getur sýnt mynd, með eða án texta ofan á henni.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Gildið er vistfang myndarinnar, skrifað í SVG-skrána eins og það er. Tvennt þarf að vita
þegar þú notar dot-engine á þinni eigin síðu:

- dot-engine opnar ekki myndina, svo forritið þitt þarf að segja hve stór hún er. Annars
  kemur viðvörun og engin mynd.
- Hver sem opnar SVG-skrána verður að geta náð í það vistfang.

Leiðbeiningarnar sýna hvernig á að gera hvort tveggja: [Myndir](/is/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Hnúturinn stækkar svo myndin rúmist og heldur lögun sinni. Merkið er teiknað yfir myndina;
`label=""` sleppir því. Í kringlóttum hnút standa horn myndarinnar út fyrir. Færslur
(record) og punktar sýna enga mynd.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Til að hafa textann við hlið myndarinnar skaltu nota töflu með
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Hvað verður um myndina í hnút sem er stærri. Sjálfgefið heldur hún stærð sinni. Með `true`
stækkar hún eins mikið og hún getur án þess að breyta hlutföllum sínum.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Með `width`, `height` eða `both` sem gildi stækkar aðeins plássið fyrir myndina: á breidd, á
hæð eða hvort tveggja. SVG teygir ekki mynd, svo hún getur lent efst eða vinstra megin í því
plássi. Þannig er það líka í Graphviz. Notaðu `true`.

Í hnút með [`fixedsize=true`](./node-size#fixedsize) sem er of lítill minnkar myndin
alltaf. Með `imagescale=true` er hún líka miðjuð.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Hvert myndin fer í hnút sem er stærri: `t`, `m` eða `b` fyrir efst, miðju eða neðst, svo
`l`, `c` eða `r` fyrir vinstri, miðju eða hægri.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Ásamt [`labelloc`](./label-position#labelloc) setur það textann undir myndina:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Listi yfir möppur þar sem Graphviz leitar að mynd ef `image` er aðeins nafn skrár, án `/`.
dot-engine opnar engar skrár, svo þetta gerir ekkert hér: skrifaðu allt vistfangið í
`image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile og custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Eldri leiðin. `shapefile` gerir myndina að lögun hnútsins: rétthyrning jafnstóran
myndinni, hvað sem `shape` segir. Það gengur líka fyrir `image`.

Það gerist með því að stilla `shape=custom`. Eitt og sér er það form tómur rétthyrningur
og viðvörun kemur.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Form fyrir myndir í PostScript. SVG getur ekki sýnt þær, svo ekkert er teiknað þar sem
hnúturinn er. Leggir fara að miðju hans. Í Graphviz enda þeir við jaðar hans.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
