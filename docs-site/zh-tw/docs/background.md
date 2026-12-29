---
description: 在圖的後面繪製您自己的形狀
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 在背景上繪製

您可以用輸出格式 `xdot` 所使用語言中的繪圖命令，
在圖的後面畫線條和形狀。

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

它只能設在圖上。位置是完成後版面配置中的位置，
以點 (pt) 為單位，`0 0` 在左下角。
所以您必須知道節點在哪裡：請先計算版面配置，
再[從輸出中讀取](./results)。

圖形不會為這些形狀擴大。超出的部分會被裁掉。

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

如果繪圖命令中有錯誤，什麼都不會畫出，並會發出警告。

## 繪圖命令 {#type-xdot}

<KeywordFacts ids="type:xdot" />

| 繪圖命令 | 繪製內容 |
|---|---|
| `E x y w h`、`e x y w h` | 以 `x y` 為中心的橢圓，半寬為 `w`、半高為 `h`；`E` 會填滿 |
| `P n …`、`p n …` | 有 `n` 個角的多邊形，每個角是一組 `x` 和 `y`；`P` 會填滿 |
| `L n …` | 通過 `n` 個點的線 |
| `b n …`、`B n …` | 有 `n` 個控制點的曲線；`b` 會填滿 |
| `C n -…` | 設定填滿用的顏色 |
| `c n -…` | 設定線條用的顏色 |
| `S n -…` | 設定線條的[樣式](./line-styles#style) |

後三者中的 `n` 是 `-` 之後的字母數。

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

文字，即繪圖命令 `T`，不會畫出。Graphviz 也是如此。

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/outputs/canon/#xdot)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
