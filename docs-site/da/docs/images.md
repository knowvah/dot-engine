---
description: Sæt et billede i en knude
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Billeder i knuder

En knude kan vise et billede, med eller uden en tekst oven på det.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Værdien er billedets adresse, skrevet ind i SVG'en, som den er. To ting, du skal vide, når
du bruger dot-engine på din egen side:

- dot-engine åbner ikke billedet, så dit program skal sige, hvor stort det er. Ellers kommer
  der en advarsel og intet billede.
- Den, der åbner SVG'en, skal kunne nå den adresse.

Guiden viser, hvordan du gør begge dele: [Billeder](/da/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Knuden vokser, så billedet kan være der, og beholder sin form. Etiketten tegnes oven på
billedet; `label=""` udelader den. I en rund knude stikker billedets hjørner ud. Records og
punkter viser intet billede.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Vil du sætte teksten ved siden af billedet, så brug en tabel med et
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Hvad der sker med billedet i en knude, der er større. Som standard beholder det sin
størrelse. Med `true` vokser det så meget, det kan, uden at ændre sine proportioner.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Med `width`, `height` eller `both` som værdi vokser kun pladsen til billedet: i bredden, i
højden eller begge dele. En SVG strækker ikke et billede, så det kan ende øverst eller til
venstre i den plads. Sådan er det også i Graphviz. Brug `true`.

I en knude med [`fixedsize=true`](./node-size#fixedsize), der er for lille, skrumper
billedet altid. Med `imagescale=true` bliver det også centreret.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Hvor billedet placeres i en knude, der er større: `t`, `m` eller `b` for top, midte eller
bund, derefter `l`, `c` eller `r` for venstre, centreret eller højre.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Sammen med [`labelloc`](./label-position#labelloc) sætter den teksten under billedet:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

En liste over mapper, hvor Graphviz leder efter et billede, hvis `image` kun er navnet på en
fil, uden en `/`. dot-engine åbner ingen filer, så her gør den ingenting: skriv hele adressen
i `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile og custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Den ældre måde. `shapefile` gør billedet til knudens form: et rektangel så stort som
billedet, uanset hvad `shape` siger. Den vinder også over `image`.

Det gør den ved at angive `shape=custom`. Alene er den form et tomt rektangel, og der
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

En form til billeder i PostScript. En SVG kan ikke vise dem, så der tegnes ingenting, hvor
knuden er. Kanter går til dens centrum. I Graphviz slutter de ved dens omrids.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
