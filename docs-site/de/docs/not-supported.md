---
description: Prüfen, ob etwas hier funktioniert und was Sie stattdessen verwenden
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Was nicht unterstützt wird

dot-engine nimmt DOT-Text entgegen und gibt Ihnen Text zurück. Was Graphviz mit Dateien,
Schriften und Bildschirmen tut, ist absichtlich weggelassen. Jeder Teil unten nennt eine
Alternative, wenn es eine gibt. Kleinere Unterschiede stehen auf der Seite
[Bekannte Abweichungen](/de/divergences).

Verwendet ein Graph ein Attribut von dieser Seite, wird er trotzdem gezeichnet. Das Attribut
hat keine Wirkung.

## Ausgabeformate

Eines davon anzufordern ist ein Fehler. Die Formate, die funktionieren, stehen auf den Seiten
[SVG](./svg), [Datenformate](./formats) und [Imagemaps](./image-maps).

### Bilder aus Pixeln {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Zeichnen Sie eine SVG-Ausgabe und wandeln Sie sie um. In einem Browser zeichnen Sie sie auf
ein `<canvas>`; anderswo verwenden Sie ein Werkzeug wie `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Für Druck- und Zeichenprogramme {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Drucken Sie die SVG-Ausgabe aus einem Browser in ein PDF, oder wandeln Sie sie mit einem
Zeichenprogramm um.

```dot sample
digraph {
  a -> b
}
```

### Fenster und Terminals {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Diese zeigen die Zeichnung auf dem Bildschirm, statt eine Datei zu schreiben.

```dot sample
digraph {
  a -> b
}
```

### Andere Namen für Textformate {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Zu jedem gibt es ein anderes Format, das dasselbe oder fast dasselbe tut:

| Statt | Verwenden Sie |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` mit [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` oder `imap` |
| `svgz` | `svg`, mit gzip komprimiert |
| `svg_inline` | `svg`, ohne das, was vor `<svg` steht |

```dot sample
digraph {
  a -> b
}
```

## Attribute

### Druckseiten {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Um eine Zeichnung auf mehrere Blätter Papier zu drucken.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Damit eine Zeichnung auf eine Seite passt, verwenden Sie [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Text in JavaScript hat keine Kodierung. Wenn Sie eine Datei lesen, die nicht in UTF-8 ist,
dekodieren Sie sie zuerst, zum Beispiel mit `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine liest keine Schriftdateien. [Textvermessung](/de/guide/text-measurement) erklärt,
wie Sie ihm die Größe Ihrer Schriften angeben.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Einstellungen für andere Ausgaben und zur Fehlersuche {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` ist für Bilder aus Pixeln. Die anderen beiden zeigen den Entwicklern von Graphviz,
was im Inneren vorgeht.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz hat es auch nicht mehr und schreibt eine Warnung. Verwenden Sie
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programme und Bibliotheken

| In Graphviz | Hier |
|---|---|
| Optionen des Befehls `dot` | [Migration von der Kommandozeile](/de/guide/migrate-from-c-cli) |
| Fenster zum Ansehen und Bearbeiten von Graphen: `gvedit`, `dotty`, `smyrna` | Der [Playground](/de/playground) zeichnet, während Sie tippen |
| Plugins für Layouts, Ausgabe und Bilder | Keine. [Bilder](/de/guide/images) und Textgrößen kommen aus Funktionen, die Sie setzen |
| Die C-Bibliotheken und die für Python, Perl, Tcl und andere | Die [JavaScript-API](/de/guide/api) |
| `gvpack`, um Zeichnungen zusammenzufügen | [`pack`](./packing#pack) in einem Graphen |
| `nop`, um eine DOT-Datei aufzuräumen | Das Ausgabeformat [`dot`](./formats#dot), das Positionen hinzufügt |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` und andere Programme, die einen Graphen ändern | Führen Sie sie aus, bevor Sie den Text an dot-engine übergeben, oder ändern Sie den Graphen [im Code](/de/guide/build-a-graph) |
