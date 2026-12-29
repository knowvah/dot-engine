---
description: Setzen Sie ein Bild in einen Knoten
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Bilder in Knoten

Ein Knoten kann ein Bild zeigen, mit oder ohne Text darüber.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Der Wert ist die Adresse des Bildes, die unverändert in die SVG-Ausgabe geschrieben wird. Zwei
Dinge sollten Sie wissen, wenn Sie dot-engine auf Ihrer eigenen Seite verwenden:

- dot-engine öffnet das Bild nicht, Ihr Programm muss also angeben, wie groß es ist. Sonst
  gibt es eine Warnung und kein Bild.
- Wer die SVG-Datei öffnet, muss diese Adresse erreichen können.

Der Leitfaden zeigt, wie beides geht: [Bilder](/de/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Der Knoten wächst, damit das Bild passt, und behält seine Form. Das Label wird über das Bild
gezeichnet; `label=""` lässt es weg. Bei einem runden Knoten ragen die Ecken des Bildes
heraus. Records und Punkte zeigen kein Bild.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Um den Text neben das Bild zu setzen, verwenden Sie eine Tabelle mit einem
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Was mit dem Bild in einem Knoten geschieht, der größer ist. Standardmäßig behält es seine
Größe. Mit `true` wächst es so weit, wie es kann, ohne seine Proportionen zu ändern.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Mit `width`, `height` oder `both` als Wert wächst nur der Platz für das Bild: in der Breite, in
der Höhe oder in beidem. Eine SVG-Ausgabe streckt ein Bild nicht, daher kann es oben oder links in diesem
Platz landen. Das ist auch in Graphviz so. Verwenden Sie `true`.

In einem Knoten mit [`fixedsize=true`](./node-size#fixedsize), der zu klein ist, schrumpft
das Bild immer. Mit `imagescale=true` wird es außerdem zentriert.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Wohin das Bild in einem Knoten kommt, der größer ist: `t`, `m` oder `b` für oben, Mitte oder
unten, dann `l`, `c` oder `r` für links, Mitte oder rechts.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Zusammen mit [`labelloc`](./label-position#labelloc) setzt es den Text unter das Bild:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Eine Liste von Verzeichnissen, in denen Graphviz nach einem Bild sucht, wenn `image` nur der
Name einer Datei ist, ohne ein `/`. dot-engine öffnet keine Dateien, daher bewirkt dies hier
nichts: Schreiben Sie die ganze Adresse in `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile und custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Der ältere Weg. `shapefile` macht das Bild zur Form des Knotens: ein Rechteck so groß wie das
Bild, was auch immer `shape` sagt. Es hat auch Vorrang vor `image`.

Es tut das, indem es `shape=custom` setzt. Für sich allein ist diese Form ein leeres
Rechteck, und es gibt eine Warnung.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Eine Form für Bilder in PostScript. Eine SVG-Ausgabe kann sie nicht zeigen, daher wird dort,
wo der Knoten ist, nichts gezeichnet. Kanten gehen zu seiner Mitte. In Graphviz enden sie an
seinem Rand.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
