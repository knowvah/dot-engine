---
description: Vložte obrázok do uzla
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Obrázky v uzloch

Uzol môže zobrazovať obrázok, s textom navrchu alebo bez neho.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Hodnota je adresa obrázka a do SVG sa zapíše tak, ako je. Keď používate dot-engine na vlastnej
stránke, treba vedieť dve veci:

- dot-engine obrázok neotvára, takže váš program musí povedať, aký je veľký. Inak sa zobrazí
  varovanie a žiadny obrázok.
- Ktokoľvek otvorí SVG, musí mať k tejto adrese prístup.

Príručka ukazuje, ako urobiť oboje: [Práca s obrázkami](/sk/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Uzol sa zväčší, aby sa doň obrázok zmestil, a zachová si tvar. Popisok sa kreslí cez obrázok;
`label=""` ho vynechá. V okrúhlom uzle rohy obrázka prečnievajú. Záznamy a body nezobrazujú
žiadny obrázok.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Ak chcete dať text vedľa obrázka, použite tabuľku s
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Čo sa stane s obrázkom v uzle, ktorý je väčší. Predvolene si zachová veľkosť. S `true` sa
zväčší, koľko sa dá bez zmeny jeho pomeru strán.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

S hodnotou `width`, `height` alebo `both` rastie len priestor pre obrázok:
do šírky, do výšky alebo oboma smermi. SVG obrázok neroztiahne, takže môže skončiť hore alebo vľavo v tomto priestore. Tak je to aj
v Graphvize. Použite `true`.

V uzle s [`fixedsize=true`](./node-size#fixedsize), ktorý je primalý, sa obrázok vždy zmenší.
S `imagescale=true` sa navyše vycentruje.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Kam obrázok pôjde v uzle, ktorý je väčší: `t`, `m` alebo `b` pre hore, do stredu alebo dolu,
potom `l`, `c` alebo `r` pre vľavo, na stred alebo vpravo.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Spolu s [`labelloc`](./label-position#labelloc) umiestni text pod obrázok:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Zoznam adresárov, v ktorých Graphviz hľadá obrázok, ak je `image` len názov súboru,
bez `/`. dot-engine neotvára žiadne súbory, takže tu tento atribút nerobí nič:
do `image` napíšte celú adresu.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile a custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Starší spôsob. `shapefile` urobí z obrázka tvar uzla: obdĺžnik veľký ako obrázok, nech `shape`
hovorí čokoľvek. Má tiež prednosť pred `image`.

Robí to tak, že nastaví `shape=custom`. Samotný tento tvar je prázdny obdĺžnik a zobrazí sa
varovanie.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Tvar pre obrázky v jazyku PostScript. SVG ich nedokáže zobraziť, takže na mieste uzla sa
nenakreslí nič. Hrany vedú do jeho stredu. V Graphvize sa končia na jeho ohraničení.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
