---
description: 표의 셀을 꾸미고, 링크를 걸고, 에지를 연결합니다
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML 유사 레이블: 테두리, 색, 링크

[표](./html-tables)를 원하는 모양으로 만드는 방법과, 에지와 링크가 표의
셀을 사용하는 방법입니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

첫 줄의 설정은 기억해 둘 만합니다. 선이 한 겹인 표가 됩니다.

## 테두리

### BORDER와 CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

선의 굵기이며 단위는 포인트입니다. `0`은 선이 없다는 뜻입니다. 표의
`BORDER`는 표를 두르는 선이며, 셀에도 적용됩니다. 셀에 표와 다른 선을
주려면 모든 셀에는 `CELLBORDER`를, 셀 하나에는 `BORDER`를 사용하세요.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

선을 그을 변입니다. 왼쪽, 위, 오른쪽, 아래를 뜻하는 `L`, `T`, `R`,
`B`를 원하는 대로 씁니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

빈 값이면 네 변 모두입니다. 선을 없애려면 `BORDER="0"`을 사용하세요.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED`는 모서리를 둥글게 합니다. `DASHED`와 `DOTTED`는 선을 바꾸고,
`INVIS`는 선을 감춥니다. `RADIAL`은
[그라데이션](#table-gradientangle)을 위한 것입니다. 여러 개를 쓰려면
`"ROUNDED,DASHED"`처럼 쉼표를 사용하세요.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphviz 문서는 `ROUNDED`와 `RADIAL`만 언급합니다. 다른 값들도
Graphviz에서 동작합니다.

## 색

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

선의 색입니다. 색이 없는 셀은 표의 색을, 색이 없는 표는 노드의 색을
따릅니다. 텍스트에는 [`FONT`](./html-text#font)를 사용하세요.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

표나 셀의 뒤에 칠하는 색입니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### 그라데이션 {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

`BGCOLOR`에 두 색을 쓰면 왼쪽에서 오른쪽으로 한 색이 다른 색으로
이어집니다. `GRADIENTANGLE`은 이를 시계 반대 방향으로 지정한
각도(도)만큼 돌립니다. `STYLE="RADIAL"`이면 첫 번째 색이 가운데에
옵니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## 그림 {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

셀은 텍스트 대신 그림을 담을 수 있습니다. `SRC`는 그림의 주소입니다.
[노드 안의 이미지](./images) 페이지의 설명은 여기에도 해당합니다.
텍스트는 별도의 셀에 넣습니다. 둘을 모두 담은 셀은 오류입니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"`는 그림을 셀이 허용하는 만큼 크게 만듭니다. 그 밖의 값은
[`imagescale`](./images#imagescale)의 값과 같고, 같은 단점이 있습니다.
`SCALE`이 없으면 노드의 `imagescale`이 적용됩니다.

## 셀로 가는 에지 {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT`는 표나 셀에 이름을 줍니다. 에지는 `node:name`으로 거기에
연결됩니다. 변까지 고르려면 방향을 덧붙이세요. `node:name:e`는
오른쪽 변입니다.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## 링크

### HREF와 TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

표나 셀을 링크로 만듭니다. `TARGET="_blank"`는 새 탭에서 엽니다.
`TARGET`은 `HREF`가 없으면 아무 일도 하지 않습니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE과 TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

한 가지를 가리키는 두 이름으로, 표나 셀에 포인터를 올리면 나타나는
텍스트입니다. `HREF`는 필요하지 않습니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

둘 중 하나만 쓰세요. 둘 다 있으면 dot-engine은 `TITLE`을, Graphviz는
마지막 것을 보여 줍니다.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

스크립트나 스타일시트를 위한, SVG 안 링크의 id입니다. `HREF`, `TITLE`,
`TOOLTIP` 가운데 하나가 있을 때만 기록됩니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/shapes.html#html)를 바탕으로 합니다.*
