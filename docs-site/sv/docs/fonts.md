---
description: Byt typsnitt, teckenstorlek och textfärg
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Typsnitt

Text är svart, 14 punkter hög och i Times, om du inte säger något annat.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Grafen, noderna och kanterna ställs in var för sig. Om du vill använda ett och samma typsnitt
överallt, ange det tre gånger:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Om du vill ändra bara en del av en etikett, se [HTML-liknande text](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Namnet på ett typsnitt. Typsnittet ingår inte i ritningen: den som tittar på den måste ha
typsnittet, annars ser de ett annat. För en lista sätter du kommatecken mellan namnen, som i
CSS. Det första som finns används.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` och `Oblique` efter ett bindestreck fungerar för de typsnitt som varje
PostScript-skrivare har: Times, Helvetica och Courier bland dem. För andra typsnitt, använd en
[HTML-liknande etikett](./html-text) med `<B>` eller `<I>`.

Noderna får storlek efter textens bredd i det typsnittet. Hur dot-engine mäter den står i
[Textmätning](/sv/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Storleken i punkter. Noder växer med den. Använd 1 eller mer: Graphviz tar ett mindre tal som
1, och det gör inte dot-engine ännu.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Bara textens färg. Använd ett namn, till exempel `blue`, eller en kod, till exempel
`#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Två värden fungerar annorlunda här. `none` ger svart text, där Graphviz inte ritar någon text
alls. En lista med färger ger också svart text, med en varning.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Hur namnen på tre gamla typsnitt skrivs in i SVG:n: Times, Helvetica och Courier. Med `svg`
blir Helvetica `sans-Serif` och Courier `monospace`. Utan det, eller med `ps` eller `gd`,
behålls namnet, och ett allmänt läggs till: `Helvetica,sans-Serif`. Andra typsnitt ändras
inte.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Du behöver det sällan.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/fontname/), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
