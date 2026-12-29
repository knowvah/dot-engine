---
description: 여기서 동작하는지, 대신 무엇을 쓸지 확인합니다
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 지원하지 않는 것

dot-engine은 DOT 텍스트를 받아 텍스트를 돌려줍니다. Graphviz가 파일,
글꼴, 화면으로 하는 일은 의도적으로 뺐습니다. 아래 각 항목에는 대안이
있으면 적었습니다. 더 작은 차이는 [알려진 차이](/ko/divergences)
페이지에 있습니다.

그래프가 이 페이지의 속성을 사용해도 그래프는 그려집니다. 그 속성은 아무
효과가 없습니다.

## 출력 형식

이 가운데 하나를 요청하면 오류가 납니다. 동작하는 형식은
[SVG](./svg), [데이터 형식](./formats), [이미지 맵](./image-maps)
페이지에 있습니다.

### 픽셀로 된 그림 {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

SVG를 그린 다음 변환하세요. 브라우저에서는 `<canvas>`에 그리고, 그
밖에서는 `resvg` 같은 도구를 사용하세요.

```dot sample
digraph {
  a -> b
}
```

### 인쇄와 그리기 프로그램용 {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

브라우저에서 SVG를 PDF로 인쇄하거나, 그리기 프로그램으로 변환하세요.

```dot sample
digraph {
  a -> b
}
```

### 창과 터미널 {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

이 형식들은 파일을 쓰는 대신 화면에 그림을 보여 줍니다.

```dot sample
digraph {
  a -> b
}
```

### 텍스트 형식의 다른 이름 {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

각각 같거나 거의 같은 일을 하는 다른 형식이 있습니다:

| 이것 대신 | 사용할 것 |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | [`xdotversion`](./formats#xdotversion)을 지정한 `xdot` |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` 또는 `imap` |
| `svgz` | `svg`를 gzip으로 압축 |
| `svg_inline` | `svg`에서 `<svg` 앞부분을 제거 |

```dot sample
digraph {
  a -> b
}
```

## 속성

### 페이지 {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

그림 하나를 여러 장의 종이에 나눠 인쇄하기 위한 것입니다.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

그림을 한 페이지에 맞추려면 [`size`](./drawing-size#size)를 사용하세요.

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript의 텍스트에는 인코딩이 없습니다. UTF-8이 아닌 파일을 읽는다면
먼저 `TextDecoder` 등으로 디코딩하세요.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine은 글꼴 파일을 읽지 않습니다. 글꼴의 크기를 알려 주는 방법은
[텍스트 측정](/ko/guide/text-measurement)에 있습니다.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### 다른 출력용 설정과 오류 찾기용 설정 {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor`는 픽셀로 된 그림을 위한 것입니다. 나머지 둘은 Graphviz
개발자에게 내부에서 일어나는 일을 보여 줍니다.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz에도 더 이상 없으며, 경고를 냅니다.
[`ratio`](./drawing-size#ratio)를 사용하세요.

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## 프로그램과 라이브러리

| Graphviz에서는 | 여기서는 |
|---|---|
| `dot` 명령의 옵션 | [명령줄에서 마이그레이션](/ko/guide/migrate-from-c-cli) |
| 그래프를 보고 편집하는 창: `gvedit`, `dotty`, `smyrna` | [플레이그라운드](/ko/playground)는 입력하는 동안 그립니다 |
| 레이아웃, 출력, 그림용 플러그인 | 없습니다. [이미지](/ko/guide/images)와 텍스트 크기는 직접 지정하는 함수에서 옵니다 |
| C 라이브러리와 Python, Perl, Tcl 등의 라이브러리 | [JavaScript API](/ko/guide/api) |
| 그림을 합치는 `gvpack` | 그래프 하나에서 [`pack`](./packing#pack) |
| DOT 파일을 정리하는 `nop` | 위치를 더하는 출력 형식 [`dot`](./formats#dot) |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` 등 그래프를 바꾸는 프로그램 | 텍스트를 dot-engine에 넘기기 전에 실행하거나, [코드에서](/ko/guide/build-a-graph) 그래프를 바꾸세요 |
