---
description: 查看某項功能在這裡是否可用，以及該改用什麼
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 不支援的內容

dot-engine 接收 DOT 文字，並傳回文字給您。Graphviz 對檔案、字型和螢幕
所做的事是刻意省略的。下面各部分若有替代方案，都會指出。
較小的差異請見[已知差異](/zh-tw/divergences)頁面。

如果圖使用了本頁中的屬性，它仍會繪製。該屬性沒有任何效果。

## 輸出格式

要求以下任何一種格式都是錯誤。可用的格式請見
[SVG](./svg)、[資料格式](./formats)和[圖像地圖](./image-maps)頁面。

### 由像素組成的圖片 {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

繪製 SVG 後再轉換。在瀏覽器中，把它繪製到 `<canvas>` 上；
在其他環境，使用 `resvg` 之類的工具。

```dot sample
digraph {
  a -> b
}
```

### 供列印與繪圖程式使用 {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

從瀏覽器把 SVG 列印成 PDF，或用繪圖程式轉換。

```dot sample
digraph {
  a -> b
}
```

### 視窗與終端機 {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

這些格式把圖形顯示在螢幕上，而不是寫成檔案。

```dot sample
digraph {
  a -> b
}
```

### 文字格式的其他名稱 {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

每一種都有另一個相同或幾乎相同作用的格式：

| 原本要用 | 改用 |
|---|---|
| `canon`、`gv` | `dot` |
| `xdot1.2`、`xdot1.4` | `xdot` 加上 [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`、`ismap` | `cmapx` 或 `imap` |
| `svgz` | `svg`，以 gzip 壓縮 |
| `svg_inline` | `svg`，去掉 `<svg` 之前的內容 |

```dot sample
digraph {
  a -> b
}
```

## 屬性

### 分頁列印 {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

用於把一張圖形列印在多張紙上。

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

要讓圖形放進一頁，請使用 [`size`](./drawing-size#size)。

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript 文字沒有編碼。如果您讀取的檔案不是 UTF-8，
請先解碼，例如使用 `TextDecoder`。

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine 不讀取任何字型檔案。[文字量測](/zh-tw/guide/text-measurement)說明
如何向它提供您字型的尺寸。

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### 其他輸出的設定，以及找錯用的設定 {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` 用於由像素組成的圖片。另外兩個供 Graphviz 開發者
查看內部的運作情形。

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz 也已不再支援它，並會寫出警告。請使用
[`ratio`](./drawing-size#ratio)。

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## 程式與函式庫

| 在 Graphviz 中 | 在這裡 |
|---|---|
| `dot` 命令的選項 | [從命令列工具遷移](/zh-tw/guide/migrate-from-c-cli) |
| 檢視和編輯圖的視窗：`gvedit`、`dotty`、`smyrna` | [遊樂場](/zh-tw/playground)在您輸入時即時繪製 |
| 版面配置、輸出和圖片的外掛 | 沒有。[圖片](/zh-tw/guide/images)和文字大小來自您設定的函式 |
| C 函式庫，以及用於 Python、Perl、Tcl 等語言的函式庫 | [JavaScript API](/zh-tw/guide/api) |
| `gvpack`，用來合併圖形 | 在一張圖中使用 [`pack`](./packing#pack) |
| `nop`，用來整理 DOT 檔案 | 輸出格式 [`dot`](./formats#dot)，它會加上位置 |
| `gvpr`、`tred`、`unflatten`、`ccomps`、`acyclic` 和其他會修改圖的程式 | 在把文字傳給 dot-engine 之前先執行它們，或[在程式碼中](/zh-tw/guide/build-a-graph)修改圖 |
