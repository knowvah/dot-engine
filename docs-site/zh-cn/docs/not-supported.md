---
description: 查看某项功能在这里是否可用，以及可以改用什么
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 不支持的内容

dot-engine 接收 DOT 文本，并把文本返回给您。Graphviz
对文件、字体和屏幕所做的事情，这里是有意省略的。
下面每一部分在有替代办法时都会指出。较小的差异见
[已知差异](/zh-cn/divergences)页面。

如果图使用了本页列出的属性，它仍会被绘制。该属性没有任何效果。

## 输出格式

请求这些格式之一会得到错误。可用的格式见
[SVG](./svg)、[数据格式](./formats)和[图像映射](./image-maps)页面。

### 由像素组成的图片 {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

绘制 SVG 再转换它。在浏览器中，把它画到 `<canvas>` 上；
在其他环境中，使用 `resvg` 之类的工具。

```dot sample
digraph {
  a -> b
}
```

### 用于打印和绘图程序的格式 {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

从浏览器把 SVG 打印为 PDF，或用绘图程序转换它。

```dot sample
digraph {
  a -> b
}
```

### 窗口和终端 {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

这些格式把图形显示在屏幕上，而不是写入文件。

```dot sample
digraph {
  a -> b
}
```

### 文本格式的其他名称 {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

每一个都有另一种效果相同或几乎相同的格式：

| 不用 | 改用 |
|---|---|
| `canon`、`gv` | `dot` |
| `xdot1.2`、`xdot1.4` | `xdot` 配合 [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`、`ismap` | `cmapx` 或 `imap` |
| `svgz` | `svg`，再用 gzip 压缩 |
| `svg_inline` | `svg`，去掉 `<svg` 之前的部分 |

```dot sample
digraph {
  a -> b
}
```

## 属性

### 分页 {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

用于把一个图形打印到多张纸上。

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

要让图形适合一页，请使用 [`size`](./drawing-size#size)。

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript 文本没有编码问题。如果您读取的文件不是 UTF-8，
请先解码，例如使用 `TextDecoder`。

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine 不读取字体文件。[文本测量](/zh-cn/guide/text-measurement)
说明如何向它提供您的字体的尺寸。

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### 用于其他输出和查错的设置 {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` 用于由像素组成的图片。另外两个向 Graphviz
的开发者展示内部运行情况。

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz 也已不再支持它，并会写出警告。请使用
[`ratio`](./drawing-size#ratio)。

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## 程序和库

| 在 Graphviz 中 | 在这里 |
|---|---|
| `dot` 命令的选项 | [从命令行迁移](/zh-cn/guide/migrate-from-c-cli) |
| 查看和编辑图的窗口程序：`gvedit`、`dotty`、`smyrna` | [演练场](/zh-cn/playground)在您输入时实时绘制 |
| 用于布局、输出和图片的插件 | 没有。[图片](/zh-cn/guide/images)和文字尺寸来自您设置的函数 |
| C 库，以及用于 Python、Perl、Tcl 等语言的库 | [JavaScript API](/zh-cn/guide/api) |
| `gvpack`，用于合并图形 | 在一个图中使用 [`pack`](./packing#pack) |
| `nop`，用于整理 DOT 文件 | 输出格式 [`dot`](./formats#dot)，它会添加位置 |
| `gvpr`、`tred`、`unflatten`、`ccomps`、`acyclic` 以及其他修改图的程序 | 在把文本传给 dot-engine 之前运行它们，或[用代码](/zh-cn/guide/build-a-graph)修改图 |
