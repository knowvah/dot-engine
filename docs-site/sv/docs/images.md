---
description: Sätt en bild i en nod
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Bilder i noder

En nod kan visa en bild, med eller utan en text ovanpå.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Värdet är bildens adress, som skrivs in i SVG:n precis som den är. Två saker att känna till
när du använder dot-engine på din egen sida:

- dot-engine öppnar inte bilden, så ditt program måste säga hur stor den är. Annars blir det
  en varning, och ingen bild.
- Den som öppnar SVG:n måste kunna nå den adressen.

Guiden visar hur du gör båda delarna: [Bilder](/sv/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Noden växer så att bilden får plats och behåller sin form. Etiketten ritas över bilden;
`label=""` utelämnar den. I en rund nod sticker bildens hörn ut. Records och punkter visar
ingen bild.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Om du vill sätta texten bredvid bilden, använd en tabell med en
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Vad som händer med bilden i en nod som är större. Som standard behåller den sin storlek. Med
`true` växer den så långt den kan utan att ändra proportionerna.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Med `width`, `height` eller `both` som värde växer bara utrymmet för bilden: på bredden, på
höjden eller båda. En SVG sträcker inte ut en bild, så den kan hamna överst eller till vänster
i det utrymmet. Så är det även i Graphviz. Använd `true`.

I en nod med [`fixedsize=true`](./node-size#fixedsize) som är för liten krymper bilden alltid.
Med `imagescale=true` centreras den dessutom.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Var bilden hamnar i en nod som är större: `t`, `m` eller `b` för överst, mitten eller nederst,
sedan `l`, `c` eller `r` för vänster, centrum eller höger.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Tillsammans med [`labelloc`](./label-position#labelloc) sätter det texten under bilden:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

En lista med kataloger där Graphviz letar efter en bild om `image` bara är namnet på en fil,
utan `/`. dot-engine öppnar inga filer, så det här gör ingenting här: skriv hela adressen i
`image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile och custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Det äldre sättet. `shapefile` gör bilden till nodens form: en rektangel lika stor som bilden,
vad `shape` än säger. Det går också före `image`.

Det gör det genom att ange `shape=custom`. Ensam är den formen en tom rektangel, och det blir
en varning.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

En form för bilder i PostScript. En SVG kan inte visa dem, så ingenting ritas där noden är.
Kanter går till dess mitt. I Graphviz slutar de vid dess kontur.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
