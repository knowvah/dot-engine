---
description: Sett et bilde i en node
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Bilder i noder

En node kan vise et bilde, med eller uten tekst oppå.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Verdien er adressen til bildet, skrevet inn i SVG-en slik den er. To ting du må vite når du
bruker dot-engine på din egen side:

- dot-engine åpner ikke bildet, så programmet ditt må si hvor stort det er. Ellers kommer
  det en advarsel, og ikke noe bilde.
- Den som åpner SVG-en, må kunne nå den adressen.

Veiledningen viser hvordan du gjør begge deler: [Bilder](/no/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Noden vokser for å få plass til bildet og beholder formen sin. Etiketten tegnes over
bildet; `label=""` utelater den. I en rund node stikker hjørnene på bildet utenfor. Records
og punkter viser ikke noe bilde.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

For å sette teksten ved siden av bildet bruker du en tabell med en
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Hva som skjer med bildet i en node som er større. Som standard beholder det størrelsen sin.
Med `true` vokser det så langt det kan uten å endre proporsjonene.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Med `width`, `height` eller `both` som verdi vokser bare plassen til bildet: i bredden, i
høyden eller begge. En SVG strekker ikke et bilde, så det kan ende øverst eller til venstre
i den plassen. Slik er
det også i Graphviz. Bruk `true`.

I en node med [`fixedsize=true`](./node-size#fixedsize) som er for liten, krymper bildet
alltid. Med `imagescale=true` blir det også midtstilt.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Hvor bildet havner i en node som er større: `t`, `m` eller `b` for oppe, midten eller nede,
deretter `l`, `c` eller `r` for venstre, sentrert eller høyre.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Sammen med [`labelloc`](./label-position#labelloc) setter den teksten under bildet:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

En liste over kataloger der Graphviz leter etter et bilde hvis `image` bare er navnet på en
fil, uten en `/`. dot-engine åpner ingen filer, så her gjør dette ingenting: skriv hele
adressen i `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile og custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Den eldre måten. `shapefile` gjør bildet til formen på noden: et rektangel så stort som
bildet, uansett hva `shape` sier. Den går også foran `image`.

Det gjør den ved å sette `shape=custom`. Alene er den formen et tomt rektangel, og det
kommer en advarsel.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

En form for bilder i PostScript. En SVG kan ikke vise dem, så ingenting tegnes der noden
er. Kanter går til midten av den. I Graphviz ender de ved kantlinjen.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
