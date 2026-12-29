---
description: Проверьте, работает ли что-то здесь и чем это заменить
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Что не поддерживается

dot-engine принимает текст DOT и возвращает вам текст. То, что Graphviz делает с файлами,
шрифтами и экранами, намеренно оставлено за рамками. В каждой части ниже названа замена,
если она есть. Более мелкие отличия описаны на странице
[Известные расхождения](/ru/divergences).

Если в графе используется атрибут с этой страницы, граф всё равно рисуется. Атрибут не
оказывает никакого действия.

## Форматы вывода

Запрос любого из них — ошибка. Форматы, которые работают, описаны на страницах
[SVG](./svg), [Форматы данных](./formats) и [Карты изображений](./image-maps).

### Картинки из пикселей {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Нарисуйте SVG и преобразуйте его. В браузере нарисуйте его на `<canvas>`; в других местах
используйте инструмент вроде `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Для печати и графических редакторов {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Напечатайте SVG в PDF из браузера или преобразуйте его в графическом редакторе.

```dot sample
digraph {
  a -> b
}
```

### Окна и терминалы {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Эти форматы показывают рисунок на экране, а не записывают файл.

```dot sample
digraph {
  a -> b
}
```

### Другие имена текстовых форматов {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

У каждого из них есть другой формат, который делает то же самое или почти то же:

| Вместо | Используйте |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` с [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` или `imap` |
| `svgz` | `svg`, сжатый с помощью gzip |
| `svg_inline` | `svg` без того, что стоит перед `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Атрибуты

### Страницы {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Для печати одного рисунка на нескольких листах бумаги.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Чтобы рисунок поместился на странице, используйте [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

У текста в JavaScript нет кодировки. Если вы читаете файл не в UTF-8, сначала декодируйте
его, например с помощью `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine не читает файлы шрифтов. Как сообщить ему размеры ваших шрифтов, описано в
разделе [Измерение текста](/ru/guide/text-measurement).

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Настройки для другого вывода и для поиска ошибок {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` предназначен для картинок из пикселей. Два других показывают разработчикам
Graphviz, что происходит внутри.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

В Graphviz его тоже больше нет, и он выдаёт предупреждение. Используйте
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Программы и библиотеки

| В Graphviz | Здесь |
|---|---|
| Параметры команды `dot` | [Миграция с утилиты командной строки](/ru/guide/migrate-from-c-cli) |
| Окна для просмотра и редактирования графов: `gvedit`, `dotty`, `smyrna` | [Песочница](/ru/playground) рисует, пока вы печатаете |
| Плагины для компоновок, вывода и картинок | Нет. [Изображения](/ru/guide/images) и размеры текста берутся из функций, которые задаёте вы |
| Библиотеки на C, а также для Python, Perl, Tcl и других языков | [API для JavaScript](/ru/guide/api) |
| `gvpack` для объединения рисунков | [`pack`](./packing#pack) в одном графе |
| `nop` для приведения файла DOT в порядок | Формат вывода [`dot`](./formats#dot), который добавляет позиции |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` и другие программы, изменяющие граф | Запустите их до передачи текста в dot-engine или измените граф [в коде](/ru/guide/build-a-graph) |
