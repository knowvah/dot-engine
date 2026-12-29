---
description: Verificați dacă ceva funcționează aici și ce să folosiți în loc
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ce nu este acceptat

dot-engine primește text DOT și vă dă înapoi text. Ce face Graphviz cu fișiere, fonturi și
ecrane este lăsat deoparte intenționat. Fiecare parte de mai jos numește o alternativă, dacă
există una. Diferențele mai mici sunt pe pagina [Divergențe cunoscute](/ro/divergences).

Dacă un graf folosește un atribut de pe această pagină, tot este desenat. Atributul nu are
niciun efect.

## Formate de ieșire

A cere unul dintre acestea este o eroare. Formatele care funcționează sunt pe paginile
[SVG](./svg), [Formate de date](./formats) și [Hărți de imagine](./image-maps).

### Imagini alcătuite din pixeli {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Desenați un SVG și convertiți-l. Într-un browser, desenați-l pe un `<canvas>`; în altă parte,
folosiți un instrument precum `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Pentru tipărire și programe de desen {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Tipăriți SVG-ul în PDF dintr-un browser sau convertiți-l cu un program de desen.

```dot sample
digraph {
  a -> b
}
```

### Ferestre și terminale {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Acestea arată desenul pe ecran în loc să scrie un fișier.

```dot sample
digraph {
  a -> b
}
```

### Alte nume pentru formate text {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Fiecare are un alt format care face același lucru sau aproape:

| În loc de | Folosiți |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` cu [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` sau `imap` |
| `svgz` | `svg`, comprimat cu gzip |
| `svg_inline` | `svg`, fără ce vine înainte de `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Atribute

### Pagini {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Pentru tipărirea unui singur desen pe mai multe foi de hârtie.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Pentru ca un desen să încapă pe o pagină, folosiți [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Textul JavaScript nu are o codificare. Dacă citiți un fișier care nu este în UTF-8,
decodificați-l mai întâi, de exemplu cu `TextDecoder`.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine nu citește fișiere de fonturi. [Măsurarea textului](/ro/guide/text-measurement) vă
spune cum să îi dați dimensiunea fonturilor dumneavoastră.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Setări pentru alte rezultate și pentru găsirea erorilor {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` este pentru imagini alcătuite din pixeli. Celelalte două le arată dezvoltatorilor
Graphviz ce se petrece în interior.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Nici Graphviz nu îl mai are și scrie un avertisment. Folosiți [`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programe și biblioteci

| În Graphviz | Aici |
|---|---|
| Opțiunile comenzii `dot` | [Migrarea de la linia de comandă](/ro/guide/migrate-from-c-cli) |
| Ferestre pentru vizualizat și editat grafuri: `gvedit`, `dotty`, `smyrna` | [Zona de testare](/ro/playground) desenează în timp ce scrieți |
| Pluginuri pentru aranjări, rezultate și imagini | Niciunul. [Imaginile](/ro/guide/images) și dimensiunile textului vin din funcții pe care le stabiliți dumneavoastră |
| Bibliotecile C și cele pentru Python, Perl, Tcl și altele | [API-ul JavaScript](/ro/guide/api) |
| `gvpack`, pentru a uni desene | [`pack`](./packing#pack) într-un singur graf |
| `nop`, pentru a face ordine într-un fișier DOT | Formatul de ieșire [`dot`](./formats#dot), care adaugă pozițiile |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` și alte programe care modifică un graf | Rulați-le înainte de a transmite textul către dot-engine sau modificați graful [în cod](/ro/guide/build-a-graph) |
