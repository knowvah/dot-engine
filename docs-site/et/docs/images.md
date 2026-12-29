---
description: Pange pilt sõlme sisse
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Pildid sõlmedes

Sõlm võib näidata pilti, kas koos tekstiga selle peal või ilma.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Väärtus on pildi aadress, mis kirjutatakse SVG-sse muutmata kujul. Kaks asja, mida teada,
kui kasutate dot-engine'it oma lehel:

- dot-engine ei ava pilti, seega peab teie programm ütlema, kui suur see on. Muidu antakse
  hoiatus ja pilti ei ole.
- Kes iganes SVG avab, peab sellele aadressile ligi pääsema.

Juhend näitab, kuidas teha mõlemat: [Pildid](/et/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Sõlm kasvab, et pilt mahuks, ja säilitab oma kuju. Silt joonistatakse pildi peale;
`label=""` jätab selle ära. Ümaras sõlmes ulatuvad pildi nurgad välja. Kirjed ja täpid
pilti ei näita.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Et panna tekst pildi kõrvale, kasutage tabelit, milles on
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Mis juhtub pildiga suuremas sõlmes. Vaikimisi säilitab see oma suuruse. Väärtusega `true`
kasvab see nii suureks, kui saab, ilma proportsioone muutmata.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Kui väärtus on `width`, `height` või `both`, kasvab ainult pildile mõeldud ruum: laiuses,
kõrguses või mõlemas. SVG ei venita pilti, seega võib see jääda selle ruumi ülaossa või vasakusse serva. Nii on see
ka Graphvizis. Kasutage väärtust `true`.

Liiga väikeses sõlmes, millel on [`fixedsize=true`](./node-size#fixedsize), pilt alati
kahaneb. Määranguga `imagescale=true` pannakse see ka keskele.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Kuhu pilt läheb suuremas sõlmes: `t`, `m` või `b` tähistab üles, keskele või alla, seejärel
`l`, `c` või `r` vasakule, keskele või paremale.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Koos atribuudiga [`labelloc`](./label-position#labelloc) paneb see teksti pildi alla:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Loend kataloogidest, millest Graphviz pilti otsib, kui `image` on ainult faili nimi, ilma
märgita `/`. dot-engine ei ava faile, seega siin see ei tee midagi:
kirjutage atribuuti `image` kogu aadress.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile ja custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Vanem viis. `shapefile` teeb pildist sõlme kuju: pildi suuruse ristküliku, ükskõik mida
ütleb `shape`. See on ka ülimuslik atribuudi `image` suhtes.

Selleks määrab see `shape=custom`. Iseenesest on see kuju tühi ristkülik ja antakse
hoiatus.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Kuju PostScripti piltide jaoks. SVG ei saa neid näidata, seega sõlme kohale ei joonistata
midagi. Servad lähevad selle keskele. Graphvizis lõpevad need selle äärise juures.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
