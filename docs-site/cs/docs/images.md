---
description: Dejte do uzlu obrázek
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Obrázky v uzlech

Uzel může ukazovat obrázek, s textem na něm, nebo bez něj.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Hodnotou je adresa obrázku, která se do SVG zapíše tak, jak je. Když dot-engine používáte
na vlastní stránce, je třeba vědět dvě věci:

- dot-engine obrázek neotevírá, takže váš program musí říct, jak je velký. Jinak se objeví
  varování a žádný obrázek.
- Ten, kdo SVG otevře, se musí na tuto adresu dostat.

Jak obojí udělat, ukazuje příručka: [Obrázky](/cs/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Uzel se zvětší, aby se do něj obrázek vešel, a zachová si svůj tvar. Popisek se kreslí přes
obrázek; `label=""` ho vypustí. V kulatém uzlu rohy obrázku přečnívají. Záznamy a body
žádný obrázek neukazují.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Chcete-li text vedle obrázku, použijte tabulku s [`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Co se stane s obrázkem v uzlu, který je větší. Ve výchozím stavu si zachová svou velikost.
S `true` se zvětší co nejvíc, aniž by změnil proporce.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

`width`, `height` a `both` mění jen prostor pro obrázek, v jednom směru nebo v obou. SVG
obrázek neroztahuje, takže může skončit v horní nebo levé části tohoto prostoru. Tak je to
i v Graphvizu. Použijte `true`.

V uzlu s [`fixedsize=true`](./node-size#fixedsize), který je příliš malý, se obrázek vždy
zmenší. S `imagescale=true` se také vycentruje.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Kam se obrázek umístí v uzlu, který je větší: `t`, `m` nebo `b` pro nahoru, doprostřed nebo
dolů, potom `l`, `c` nebo `r` pro vlevo, na střed nebo vpravo.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Spolu s [`labelloc`](./label-position#labelloc) umístí text pod obrázek:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

V Graphvizu jsou to adresáře, ve kterých hledá obrázky. dot-engine neotevírá žádné soubory,
takže to nic nedělá: do `image` napište celou adresu. V Graphvizu pak `image` může
obsahovat jen název souboru, bez `/`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile a custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Starší způsob. `shapefile` udělá z obrázku tvar uzlu: obdélník velký jako obrázek, ať
`shape` říká cokoli. Má také přednost před `image`.

Dělá to tak, že nastaví `shape=custom`. Samotný tento tvar je prázdný obdélník a objeví se
varování.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Tvar pro obrázky v PostScriptu. SVG je zobrazit neumí, takže na místě uzlu se nic
nenakreslí. Hrany vedou do jeho středu. V Graphvizu končí na jeho ohraničení.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
