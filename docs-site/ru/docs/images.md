---
description: Поместите картинку в узел
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Изображения в узлах

Узел может показывать картинку, с текстом поверх неё или без него.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Значение — это адрес картинки, который записывается в SVG как есть. Когда вы используете
dot-engine на своей странице, нужно знать две вещи:

- dot-engine не открывает картинку, поэтому ваша программа должна сообщить, какого она
  размера. Иначе выдаётся предупреждение, а картинки нет.
- Тот, кто открывает SVG, должен иметь доступ по этому адресу.

Как сделать и то и другое, показано в руководстве: [Изображения](/ru/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Узел растёт, чтобы вместить картинку, и сохраняет свою форму. Метка рисуется поверх
картинки; `label=""` убирает её. В круглом узле углы картинки выступают наружу. Записи и
точки картинок не показывают.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Чтобы поместить текст рядом с картинкой, используйте таблицу с
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Что происходит с картинкой в узле, который больше неё. По умолчанию она сохраняет свой
размер. При `true` она растёт, насколько возможно без изменения пропорций.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Если значение — `width`, `height` или `both`, растёт только место, отведённое картинке: по
ширине, по высоте или по обоим направлениям. SVG не растягивает картинку, поэтому она может оказаться вверху или слева
этого места. В Graphviz тоже так. Используйте `true`.

В узле с [`fixedsize=true`](./node-size#fixedsize), который слишком мал, картинка всегда
уменьшается. При `imagescale=true` она к тому же центрируется.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Где располагается картинка в узле, который больше неё: `t`, `m` или `b` — вверху, посередине
или внизу, затем `l`, `c` или `r` — слева, по центру или справа.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Вместе с [`labelloc`](./label-position#labelloc) это помещает текст под картинкой:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Список каталогов, в которых Graphviz ищет картинку, если в `image` стоит только имя файла,
без `/`. dot-engine не открывает файлов, поэтому здесь этот атрибут ничего не делает:
пишите в `image` адрес целиком.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile и custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Старый способ. `shapefile` делает картинку формой узла: это прямоугольник размером с
картинку, что бы ни говорил `shape`. Он также имеет преимущество перед `image`.

Делается это заданием `shape=custom`. Сама по себе эта форма — пустой прямоугольник, и
выдаётся предупреждение.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Форма для картинок в PostScript. SVG не может их показать, поэтому на месте узла ничего не
рисуется. Рёбра идут к его центру. В Graphviz они заканчиваются на его границе.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
