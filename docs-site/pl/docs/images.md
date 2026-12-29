---
description: Umieść obraz w węźle
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Obrazy w węzłach

Węzeł może pokazywać obraz, z tekstem na nim albo bez.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Wartością jest adres obrazu, zapisywany w SVG bez zmian. Gdy używasz dot-engine na własnej
stronie, musisz wiedzieć o dwóch rzeczach:

- dot-engine nie otwiera obrazu, więc twój program musi podać, jak jest duży. W przeciwnym
  razie pojawia się ostrzeżenie, a obrazu nie ma.
- Kto otworzy SVG, musi mieć dostęp do tego adresu.

Przewodnik pokazuje, jak zrobić jedno i drugie: [Obrazy](/pl/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Węzeł rośnie, żeby zmieścić obraz, i zachowuje swój kształt. Etykieta jest rysowana na
obrazie; `label=""` ją pomija. W okrągłym węźle rogi obrazu wystają. Rekordy i punkty nie
pokazują obrazu.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Aby umieścić tekst obok obrazu, użyj tabeli z [`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Co dzieje się z obrazem w węźle, który jest większy. Domyślnie zachowuje swój rozmiar. Przy
`true` rośnie tak bardzo, jak to możliwe bez zmiany proporcji.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Gdy wartością jest `width`, `height` lub `both`, rośnie tylko przestrzeń na obraz: jej
szerokość, wysokość albo jedno i drugie. SVG nie rozciąga obrazu, więc może on skończyć u góry lub po lewej stronie tej
przestrzeni. W Graphvizie też tak jest. Użyj `true`.

W węźle z [`fixedsize=true`](./node-size#fixedsize), który jest za mały, obraz zawsze się
pomniejsza. Przy `imagescale=true` jest też wyśrodkowany.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Gdzie trafia obraz w węźle, który jest większy: `t`, `m` lub `b` oznacza górę, środek albo
dół, a następnie `l`, `c` lub `r` lewą stronę, środek albo prawą.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Razem z [`labelloc`](./label-position#labelloc) umieszcza tekst pod obrazem:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Lista katalogów, w których Graphviz szuka obrazu, jeśli `image` to tylko nazwa pliku,
bez `/`. dot-engine nie otwiera plików, więc tutaj ten atrybut nic nie robi: w `image`
wpisz cały adres.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile i custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Starszy sposób. `shapefile` czyni obraz kształtem węzła: prostokątem tak dużym jak obraz,
bez względu na to, co mówi `shape`. Ma też pierwszeństwo przed `image`.

Robi to, ustawiając `shape=custom`. Sam ten kształt to pusty prostokąt i pojawia się
ostrzeżenie.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Kształt dla obrazów w PostScripcie. SVG nie potrafi ich pokazać, więc w miejscu węzła nic
nie jest rysowane. Krawędzie prowadzą do jego środka. W Graphvizie kończą się na jego
obramowaniu.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
