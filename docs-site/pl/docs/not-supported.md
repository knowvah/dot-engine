---
description: Sprawdź, czy coś tu działa i czego użyć zamiast tego
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Co nie jest obsługiwane

dot-engine przyjmuje tekst DOT i oddaje ci tekst. To, co Graphviz robi z plikami, czcionkami
i ekranami, celowo pominięto. Każda część poniżej podaje zamiennik, jeśli taki istnieje.
Mniejsze różnice opisuje strona
[Znane rozbieżności](/pl/divergences).

Jeśli graf używa atrybutu z tej strony, i tak zostaje narysowany. Atrybut nie ma żadnego
skutku.

## Formaty wyjściowe

Żądanie jednego z nich to błąd. Formaty, które działają, opisują strony
[SVG](./svg), [Formaty danych](./formats) i [Mapy obrazu](./image-maps).

### Obrazy złożone z pikseli {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Narysuj SVG i skonwertuj go. W przeglądarce narysuj go na `<canvas>`; gdzie indziej użyj
narzędzia takiego jak `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Dla drukowania i programów graficznych {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Wydrukuj SVG do PDF z przeglądarki albo skonwertuj go programem graficznym.

```dot sample
digraph {
  a -> b
}
```

### Okna i terminale {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Te formaty pokazują rysunek na ekranie zamiast zapisywać plik.

```dot sample
digraph {
  a -> b
}
```

### Inne nazwy formatów tekstowych {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Dla każdego jest inny format, który robi to samo lub prawie to samo:

| Zamiast | Użyj |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` z [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` lub `imap` |
| `svgz` | `svg`, skompresowany gzipem |
| `svg_inline` | `svg`, bez tego, co poprzedza `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Atrybuty

### Strony {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Do drukowania jednego rysunku na kilku arkuszach papieru.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Aby rysunek zmieścił się na stronie, użyj [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Tekst w JavaScripcie nie ma kodowania. Jeśli czytasz plik, który nie jest w UTF-8, najpierw
go zdekoduj, na przykład za pomocą `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine nie czyta plików czcionek. [Pomiar tekstu](/pl/guide/text-measurement) mówi, jak
podać mu rozmiary twoich czcionek.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Ustawienia dla innych wyników i do szukania błędów {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` służy do obrazów złożonych z pikseli. Dwa pozostałe pokazują programistom
Graphviz, co dzieje się w środku.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz też go już nie ma i wypisuje ostrzeżenie. Użyj
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programy i biblioteki

| W Graphvizie | Tutaj |
|---|---|
| Opcje polecenia `dot` | [Migracja z narzędzia wiersza poleceń](/pl/guide/migrate-from-c-cli) |
| Okna do przeglądania i edycji grafów: `gvedit`, `dotty`, `smyrna` | [Plac zabaw](/pl/playground) rysuje w trakcie pisania |
| Wtyczki układów, wyników i obrazów | Brak. [Obrazy](/pl/guide/images) i rozmiary tekstu pochodzą z funkcji, które ustawiasz |
| Biblioteki C oraz biblioteki dla Pythona, Perla, Tcl i innych | [API JavaScript](/pl/guide/api) |
| `gvpack`, do łączenia rysunków | [`pack`](./packing#pack) w jednym grafie |
| `nop`, do porządkowania pliku DOT | Format wyjściowy [`dot`](./formats#dot), który dodaje pozycje |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` i inne programy zmieniające graf | Uruchom je, zanim przekażesz tekst do dot-engine, albo zmień graf [w kodzie](/pl/guide/build-a-graph) |
