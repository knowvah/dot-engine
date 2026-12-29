---
description: 노드를 표로 배치합니다
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML 유사 레이블: 표

따옴표 대신 `<`와 `>` 사이에 쓴 레이블은 HTML처럼 보이는 작은 언어로
읽습니다. 그 안에 표를 넣으면 노드는 크기가 서로 다른 행, 열, 셀을
가질 수 있습니다.

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

시작하기 전에 알아야 할 것이 세 가지 있습니다:

- `shape=plain`을 지정하세요. 그러면 표가 노드 전체가 됩니다. 다른
  모양에서는 표가 모양 안에 들어갑니다.
- HTML이 아닙니다. 이 페이지들에 있는 요소와 속성만 존재하며, 모든
  요소는 닫아야 합니다. `<HR>`이 아니라 `<HR/>`입니다.
- 이름은 대문자로 써도 되고 아니어도 됩니다. 이 페이지들은 대문자를
  씁니다.

모든 크기의 단위는 포인트이며, 72포인트가 1인치입니다.

## 표, 행, 셀 {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE`은 행을 담고, `TR`은 셀을 담으며, `TD`는 텍스트, 이미지, 또는
다른 표를 담습니다. 셀은 이 가운데 하나를 담으며, 섞어서 담지는
않습니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

`TR`의 다른 이름입니다. HTML에서와 달리 머리글 셀이 **아닙니다**.
머리글에는 굵은 텍스트를 넣은 `TD`를 사용하세요.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## 여러 칸에 걸치는 셀 {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

셀이 차지하는 열 또는 행의 수입니다. 행에는 그 행에서 시작하는 셀만
쓰므로, 여기서 두 번째 행의 셀은 셋이 아니라 둘입니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## 셀 사이의 선

### HR과 VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

두 행 사이, 또는 한 행의 두 셀 사이에 긋는 선 하나입니다. 셀에
테두리가 없을 때 가장 잘 보입니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS와 COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

모든 행 사이, 또는 모든 열 사이에 같은 선을 긋습니다. 값은 `*`
하나뿐입니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## 크기

### 표의 크기 {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH`와 `HEIGHT`는 표가 차지하는 최소 크기입니다. 내용에 더 필요하면
그래도 커집니다. 내용에 덜 필요하면 셀은 크기를 유지하고 왼쪽 위에
머무릅니다. 셀을 크게 하려면 셀에 크기를 지정하세요.

`FIXEDSIZE="TRUE"`이면 커지지 않습니다. 이때는 `WIDTH`와 `HEIGHT`가
모두 필요합니다. 들어가지 않는 내용은 밖으로 삐져나오며 경고가
나옵니다.

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### 셀의 크기 {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

셀 하나에 대해서도 같습니다. 같은 열의 나머지도 그만큼 넓어지고, 같은
행의 나머지도 그만큼 높아집니다. `FIXEDSIZE="TRUE"`인 셀은 내용의
크기를 무시하지만, 열과 행은 여전히 채웁니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## 정렬

### 셀 안에서 {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

셀이 내용보다 클 때 내용이 놓이는 곳입니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

텍스트의 줄들은 한 덩어리로 함께 움직입니다. `ALIGN="TEXT"`이면 각
줄이 그 `BR`이 정하는 대로 셀 전체 너비에 따로 놓입니다.

### 텍스트의 줄 {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

텍스트 덩어리 안에서 줄이 놓이는 곳입니다. 자체 `ALIGN`이 있는 `BR`로
끝나는 줄을 제외한 셀의 모든 줄에 적용됩니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### 셀 안의 표 {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

둘러싼 셀 안에서 표가 놓이는 곳입니다. `FIXEDSIZE="TRUE"`인 표에서만
동작합니다. 그 밖의 표는 셀을 채울 만큼 커집니다. 셀 안에 있지 않은
표에서는 둘 다 아무 일도 하지 않습니다.

`ALIGN`의 두 값은 이상하게 동작합니다. `RIGHT`이면 표가 셀의 가장자리를
넘어 지나치게 넓게 그려지며, Graphviz에서도 마찬가지입니다. `LEFT`이면
여기서는 표가 자기 너비를 유지하지만, Graphviz는 높이만큼 넓게
그립니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## 간격

### 셀 안쪽 {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

셀의 테두리와 내용 사이의 간격입니다. 표에 지정하면 모든 셀에,
셀에 지정하면 그 셀에만 적용됩니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### 셀 사이 {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

두 셀 사이, 그리고 셀과 표의 테두리 사이의 간격입니다.
`CELLSPACING="0"`이면 셀의 테두리가 서로 맞닿습니다.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### 셀의 CELLSPACING {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

셀은 `CELLSPACING`을 받지만 아무것도 바뀌지 않으며, Graphviz에서도
마찬가지입니다. 표에 지정하세요.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/shapes.html#html)를 바탕으로 합니다.*
