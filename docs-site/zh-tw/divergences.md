---
sourceHash: 12e049203426e13c7eb44063b32533dd79b0c4da6f11ebcabd9896a019643825
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# 與 C 版 Graphviz 的已知差異 {#known-divergences-from-c-graphviz}

@knowvah/dot-engine 力求與標準的 C 實作達到最高程度的忠實度。C 原始碼就是規格；
未列出的差異會被視為缺陷，而不是被接受的行為。

> **此處「相符」的意義。** 語料庫對齊判定 `conformant` 是一種**嚴格的決定性容許誤差**，
> *不是* SVG 逐位元組完全相同：數值座標與路徑必須在 **±0.01** 內一致，
> 所有非數值內容（標籤、顏色、文字）必須完全相等
> （`compareSvg(…, 'deterministic')`）。在本文件中，「相符」與「一致」
> 皆指這項容許誤差判定。完整定義：
> [一致性](./conformance.md)。

輸出*確實*有差異時，恰好落入三類之一：

1. **已接受的差異** — 我們已經調查、釐清根本原因，並且**刻意選擇不使其一致**的差異。
   每一項都有界限、有特徵描述，並在下方說明理由。這些不是錯誤，除非有另行界定範圍的具體理由，
   否則不會被「修正」。
2. **持續追蹤的長尾** — 已知且*將會*補上的缺口，每一項都有以參照程式為基準的修正方案。
   它們連同即時計數列於
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)。
3. **非目標** — 刻意劃定的範圍邊界（我們從未打算重現的格式與機制）。

具權威性、持續更新的紀錄為
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
（針對原生 `dot` 的逐輸入對齊度儀表板）與
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
（演算法層級的移植狀態清單）。

哪些圖屬於*已接受*（下方第 1 類）的**機器可讀**權威來源是
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json)。
工具會在產生報告時將它合併進來：`PARITY-dot.md` 將**已接受的差異**與**持續追蹤的**待辦項目分開，
規則閘門的允許清單也由它而來。下方的文字段落說明每一個條目（A1 為現行；
A2、A3、A6b 與 A8 已結案，作為歷史保留；自 graphviz 16.1.3 把它的 id 移出掃描起，A10 已沒有現行條目，作為歷史保留）。
兩項 CI 測試防止這份清單悄悄腐化：`accepted-divergences.test.ts` 確保每一張已接受的圖仍然存在差異，
而 `registry-staleness.test.ts` 會在某個引擎登錄檔中的條目不再與其已提交的掃描列相符時失敗。

---

## 已接受的差異（我們刻意不使其一致） {#accepted-deltas-we-deliberately-do-not-make-conformant}

只有在下列條件**全部**成立時，我們才會接受差異——而不是追求逐位元組一致：

- 根本原因是**可攜性限制**（JavaScript／瀏覽器執行環境無法精確重現的事物），
  而不是移植版中的邏輯錯誤。
- 差異**低於可察覺程度**，且可證明是**有界的**。
- 相對於回報，修正會有**不成比例的成本與影響範圍**（通常是：它會動到被數百張
  已一致的圖共用的基礎元件，為了只差零點幾個像素的收益而冒著迴歸的風險）。

當我們接受某項差異時，會在此描述其特徵，讓使用者不會感到意外。
受已接受差異影響的圖，是以**結構／容許誤差**的標準而非逐位元組的標準來驗證。

### A1. 浮點數決定性（力導向引擎） {#a1-floating-point-determinism-force-directed-engines}

**受影響：** `neato`、`fdp`、`sfdp`、`circo`、`twopi`、`osage`（迭代式的彈簧模型引擎）。
`dot` 引擎的*版面配置***不受**這種迭代模型決定性的影響；`dot` 樣條繞線先前的
浮點差異（A3、A8）已結案，並在下方作為歷史保留。

> **範圍，歷史上是一項未量測的但書——現在已部分量測。**
> **主要的 dot 引擎 SVG 調查**（`test/corpus/survey.ts`）仍然**只涵蓋 dot**：
> 原生參照程式在 `GVBINDIR=/tmp/ghl1613-carried` 下執行，該目錄**只**以符號連結
> `core` + `dot_layout` 外掛
> （`test/corpus/gen-headless-gvbindir.sh` 只迴圈處理 `core dot_layout`
> ——不存在 `neato`／`fdp`／`circo`／`twopi`／`osage`／`sfdp` 的版面配置外掛），
> 而參照程式與移植版都是以 `dot` 引擎呼叫。因此像 `*_neato`／`*_circo`／`root_twopi`
> 這類語料庫 id，在該調查中只是以 `dot` 排版的*檔名*，並非使用其原生引擎，
> A1 在那裡符合**零**張圖——並不是因為這些引擎已被證明一致，
> 而是因為該特定調查從未執行過它們。
>
> **但所有六個 A1 引擎現在都有各自使用原生引擎的調查**，透過
> `test/corpus/engine-walk.ts` + `parity-report.ts`（與 `GVBINDIR` 無關——
> 每個都直接啟動 `dot -K <engine> -Txdot`），並有兩種不同的嚴謹程度，於下方分別記載：
> `circo`／`twopi`／`osage` 採用與 dot 調查相同的 **±0.01 決定性**容許誤差，
> 並逐 id 進行根本原因分級處理（見下方「引擎軌道接受」）；
> `neato`／`fdp`／`sfdp` 則採用較寬鬆的 **±0.5 特徵描述**容許誤差，
> 並逐 id 歸因（見下方「迭代式引擎的特徵描述」）。目前各引擎的整體數字：
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)。

**特徵描述。** 這些引擎執行迭代式數值版面配置，其結果取決於浮點數捨入——特別是
融合乘加（FMA）與 `Math.pow`，這兩者在不同的 JavaScript 引擎與 CPU 架構之間可能有所不同。
移植版在可能之處與 C 的運算順序一致（`src/common/fma.ts`、
`src/common/arm-pow.ts`）——例如 `sfdp` 在使用相符的 PRNG 與 `fma` 時，
與原生參照程式相符到約 6 位有效數字——但**不保證跨平台**能精確重現出完全相同的座標。
拓撲會被保留；可能的差異在於細微的節點座標。

**為何接受。** 這是在 JS 中執行的硬性限制，而不是設計上的選擇
——與 A3／A8（其後已結案）的 `hypot`／FMA 敏感性屬同一族。無法保證在所有目標執行環境中
超越函數／FMA 的結果位元相同，因此逐位元組的標準不只是昂貴，而是無法測試。
要**評估 A1**（而不只是附註但書），需要一條獨立的原生引擎對齊軌道——
於 2026-07-11 建成，即 `test/corpus/engine-walk.ts` + `parity-report.ts`，
以每個輸入自己的引擎而非 `dot` 進行調查。這項工作誠實的上限，是把 A1
**縮小**為「在參考平台上沒有現行差異」，而絕不是消除跨平台的但書；
目前的結果（見下）都守住了這個上限：`circo`／`twopi`／`osage` 各自揭露並找出了
少數真正的 A1／A9 案例的根本原因，而 `neato`／`fdp`／`sfdp` 如今在 942 項的範圍（graphviz 16.1.3，於 #336 之前測得）內，
與原生版相差 0.5pt 以內的比例分別為 99.9／97.3／69.0%，
意味著移植的算術（`fma.ts`、`arm-pow.ts`、相符的 PRNG）對大多數圖成立——
而且 942 項範圍中每個差異 id 都是透過注入個別歸因（求解器漂移 vs. 移植缺陷），
而不是留作未分級處理的漂移。請見下方迭代式引擎的特徵描述。

**引擎軌道接受：twopi 箭頭家族。** <a id="a1-twopi-arrows-family"></a>
上方的引言區塊描述的是 dot 引擎的 SVG 調查，其中 A1 符合零張圖；
而獨立的 `twopi` **xdot 引擎軌道**（`parity-twopi.json`，原生
`dot -K twopi -Txdot` 參照程式，`test/corpus/engine-walk.ts`）*確實*在其原生引擎下執行，
並在 9 個語料庫 id 上揭露了一個具體、經驗證的 A1 案例：
`graphs-arrows`、`graphs-newarrows`、`graphs-arrowsize`、`linux.x86-arrows_dot`、
`macosx-arrows_dot`、`nshare-arrows_dot`、`share-newarrows`、`windows-newarrows`，
以及（2026-07-28 新增，屬於 905 項範圍內的新成員）directed/ 中的同類項目
`tree-graphs-directed-oldarrows`——每一個都在單一主要邊上出現差異
（`Z->I` 或 `i->Z`；12–64 個繪製操作差異）。注入 A/B（決策日誌，2026-07-10 的
「injection A/B verdicts: twopi arrows family EXONERATED...」條目）直接證明了其機制：
傾印原生 `spline_edges` 入口處的 `ND_pos`，並將它注入移植版的
`splineEdgesShifted`，會在 `graphs-arrows` 上產生**完全一致**的輸出
（`Z->I` 與參照程式逐位元組相同，同樣是 7/14 個點的樣條）——
因此，差異 100% 是來自 `twopi` 的 PRISM 重疊移除求解器、發生在繞線之前的節點位置漂移，
移植版的樣條繞線與輸出則被免責。8 個 id 中有 6 個的可見症狀是貝茲點數翻轉
（`unfilled_bezier[ptCount]: 8 vs 14`）：`Proutespline` 擬合出的段數，
對漂移後的節點位置落在障礙物邊界的哪一側很敏感，所以在 PRISM
迭代求解之後、低於 1 ULP 的位置差異，就會翻轉擬合樣條的段數
（另外 2 個 id，`graphs-arrowsize`／`nshare-arrows_dot`，呈現相同的漂移，
只是較小的純位置差異，並未發生段數翻轉）。透過
`test/corpus/accepted-divergences-engines.json` 在引擎軌道層級被接受，
並由 `parity-report.ts` 合併進 `PARITY-twopi.md`——這與 `accepted.ts`
對 dot 軌道的 `PARITY-dot.md` 所做的合併相同。

`oldarrows` 的 RCA（2026-07-28）找出了該家族點數症狀確切的翻轉位置。
其 `i`–`Z`–`I` 扇形共線於環的直徑上，而 pathplan `directVis` 的 `intersect()`
在障礙物頂點「位於」線段上時會阻擋視線——其中 `wind()` 的 1e-4 共線容許誤差，
讓距離線段 270pt 的節點都被視為共線，而 `inBetween()`（假設共線）隨之退化為
只測試 **x 投影**：頂點阻擋視線，若且唯若它的 x 嚴格落在兩個端點 x 座標之間、
寬度僅一個 ULP 的區間內。因此，兩條鏡像的放射狀邊中哪一條會彎曲，取決於
PRISM 求解所得、名義上相等的三個 x 值在最後一個 ULP 上的順序——
C 彎曲 `Z->I`（節點 `i` 的軸頂點落入其區間），移植版彎曲 `i->Z`
（節點 `I` 的頂點落入它自己的區間）。在雙方各自傾印出的障礙物集合上離線重現
`directVis`，可以精確重現雙方各自的決策，而將參照程式繞線前的 `ND_pos`
注入移植版會得到 0 個差異（`attribution-twopi.json`）——繞線與輸出都與原版位元組忠實一致。

**原生程式不會重複畫出這些邊（2026-12-13，#336）。** 由於 GTS 依配置位址排序邊，原生程式在不同的執行中會以兩到三種方式繪製 `Z->I` 與 `i->Z`。以原生程式最常畫出的圖為準，自 #336 起移植版的錯誤邊從兩條減為一條；若與把 `Z->I` 畫成直線的那次執行相比，移植版則比以前更差。上文描述的是 #336 之前的狀態。已在 [#391](https://github.com/knowvah/dot-engine/issues/391) 請求裁定。

`1855` 是同一個繞線前 PRISM 浮點機制的放射狀／星形**鏡像**變體
（2026-07-11 接受）：它的 31 片葉節點恰好共圓，因此星形版面配置具有反射對稱性，
而 PRISM 的重疊移除處於一個對稱不穩定的平衡點；`circleLayout` 的
`setAbsolutePos` 中，5 個葉節點角度上 V8 與 libm 的 `cos`／`sin` 相差 1 ULP，
就選到了相反的鏡像盆地，使整個放射狀版面配置成為參照程式版面在 x 軸上的精確鏡像
（最大節點位移 6.04pt，bb 不變）。注入 A/B 證明了兩個方向：
把 C 精確的 `circleLayout` 位置餵給移植版的 PRISM，會逐節點重現參照程式（3e-14），
而只還原那 5 個存在 ULP 差異的葉節點位置，就會讓整個版面配置翻回移植版的鏡像。
完整 RCA：`.agent-notes/twopi-radial-drift-rca.md`（決策日誌 2026-07-11）。

同一個星形圖在 `circo` 軌道上也有偏差（2026-10-16 接受，599 處繪製操作差異，最大 0.71pt）。移植版重現了 clang 在 `circpos.c` 中的 FMA 收縮與求值順序，因此進入 PRISM 的 32 個位置中有 31 個位元精確。最後一個相差 1 ULP，因為 V8 與 Apple libm 在 `positionChildren` 的三個子區塊角度上對 `cos`／`sin` 的捨入不同。接著 PRISM 的 Delaunay 三角剖分在鏡像軸上翻轉了一條近乎共圓的對角線。注入 A/B：給定原生的 `cos`／`sin` 值時，移植版與參照程式一致。給定 V8 的值時，原生建置在 30 次執行中有 22 次產生參照程式的版面配置，其餘 8 次產生移植版的版面配置，因為 GTS 依配置位址排列其邊。

**迭代式引擎的特徵描述：neato/fdp/sfdp。** <a id="a1-iterative-characterization"></a>
與上方以 ±0.01 為標準的 `circo`／`twopi`／`osage` 引擎軌道不同，`neato`／`fdp`／`sfdp`
以 ±0.5pt 比較，其每個差異 id 均已歸因（見下文）——`engine-walk.ts` 為這三者記錄 `tolerance: 0.5`
欄位，而 `parity-report.ts` 將它們呈現於
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)
中獨立的「Iterative engines (±0.5 characterization)」章節，
明確**不可**與本文件其他地方 ±0.01 決定性的通過率相比較。針對 graphviz 16.1.3 的目前計數
（942 項範圍；通過率排除 C 參照程式無法轉譯的輸入以及原生輸出每次執行都會變化的輸入，
依據[一致性](./conformance.md)）：

| 引擎 | 調查數 | ±0.5pt 內 | 不一致 | 移植版錯誤／逾時 | 參照程式錯誤 | 參照程式非確定 |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 942 | 939 (99.9%) | 1 | 0 | 1 | 1 |
| `fdp`   | 942 | 907 (97.3%) | 24 | 1 | 7 | 3 |
| `sfdp`  | 942 | 649 (69.0%) | 292 | 0 | 0 | 1 |

原生輸出每次執行都會變化的非確定輸入不計入各自的通過率：`fdp` 3 個，`neato` 與 `sfdp` 各 1 個。Graphviz
16.1.3 依建立順序為 fdp 的節點排序
（[#362](https://github.com/knowvah/dot-engine/issues/362)），這使 `fdp` 在 16.1.2 中的八個非確定輸入裡有五個變為確定。
其中四個現在通過，`2475_1` 則因求解器漂移而有差異。`fdp` 的移植版錯誤是 `1879`（`splines=compound`：
避開 cluster 的邊路由尚未移植，
[#354](https://github.com/knowvah/dot-engine/issues/354)）。它在 16.1.3 重新執行調查時回到了掃描中：
自 [#314](https://github.com/knowvah/dot-engine/issues/314) 起，原生版從語料庫根目錄執行，
能在那裡找到它的影像。`neato` 與 `sfdp` 沒有移植版錯誤。
`2783` 是 16.1.2 中每個引擎的移植版錯誤
（[A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)），
它在 16.1.3 中離開了每個掃描
（[#358](https://github.com/knowvah/dot-engine/issues/358)）。`fdp` 的七個參照程式錯誤中，有四個就是
`fdp` 自身上的[轉譯略過](#render-skip-16-1-2)。

（範圍在 graphviz 16.1.3 中從 933 增至 942，移植版並無改動。
11 個 id 進入了 `dot` 調查的 conformant 集合：`1367`（逐位元組一致的輸入，
`678646ad`）、原生版現在能找到影像的五個 #314 id，以及 #298 接納的五個輸入。
`2783` 與 `2784` 離開了該集合（#358）。）

（範圍在 graphviz 16.1.2 中從 898 增至 933，移植版並無改動：
先前的移植修復已使 53 個 id 變為 conformant，它們在重新執行 `dot` 調查時進入了掃描，
而 18 個轉譯略過的 id 則離開了。）

（`fdp` 的通過率自 77.5% 上升，是因為先前提交的那次掃描早於上一個任務的移植狀態。`neato` 的通過率自 90.5% 上升，是因為 16.1 反組譯得到的融合 stress 核心進入了正式環境的 kD 路徑（16.1 後續跟進第 5 部分，T15）：先前因求解器漂移而有差異的 83 個 id 現已通過，其中包括先前被接受的逐 id 殘餘 `2619_2`，該接受已撤銷；在 graphviz 16.1.2 中，±0.5pt 之外的兩個 `neato` id 是 `2784`（A10）和 `2371`（A1 漂移）；在 16.1.3 中 `2784` 已不在掃描中，`2371` 是唯一的一個。）

（2026-07-11 在 762 項時進行的第一次掃描，量得 ±0.5pt 內的數量為 263/311/260
——躍升到目前的比率，來自此後落地的逐 id 修正，
主要是 neato 未移植的 `user_pos`／`P_SET` 處理、引擎初始化的整併，
以及 `setEdgeType` 巨集與函式的修正。）

與第一次掃描時不同，942 項範圍中每一列差異都已針對 graphviz 16.1.3 個別歸因：
注入工具（`test/corpus/attribute-divergence.ts`）將原生參照程式繞線前的
`ND_pos` 餵給移植版並重新比對，而目前每個差異 id 除了 fdp `2717`（一項[待處理的 16.1.2 移植](#pending-16-1-2-ports)）、fdp `1436`（[#211](https://github.com/knowvah/dot-engine/issues/211)：它的七個子圖共用同一個名稱，所以該工具無法擺放它們的方框）與 sfdp `graphs-clustlabel`（[#315](https://github.com/knowvah/dot-engine/issues/315)）之外，都是
`drift-exonerated`（一旦移除求解器漂移，移植版的繞線與輸出就能精確重現參照程式）。
fdp 的六列 `2768`、`2768_1`、`2768_2`、`2769`、`2769_1` 與 `2769_2` 顯示為 `drift-exonerated`，但它們是確定性缺陷 [#224](https://github.com/knowvah/dot-engine/issues/224)；它們並未在 A1 下被接受。
其中一個是另行接受的逐 id 殘留項：sfdp `241_0` 的宿主 libm `pow` 漂移（由 T28 重新診斷；自 `12dddc48` 起其注入列為 `drift-exonerated`）。sfdp `2556` 的 NaN 版面曾是第二個；自 [#208](https://github.com/knowvah/dot-engine/issues/208) 起它與原生一致，其接受已退場（[A6b](#a6b-degenerate-nan-layout)）。自 `fix(T9): start swapped cdt faces at the new diagonal as gts does` 起，fdp `241_0` 已通過（見 A9 下的 fdp 段落）。
fdp `2471` 與 sfdp `2371` 先前在注入之後保留的邊標籤位置（`lp`）仍不相同，亦即 xlabel 放置器挑選了不同的候選。移植版的 `dotneato_closest` 改為依 clang 融合後的 de Casteljau 求值與 DIST2 方式捨入後，`2471` 已經消除：先前邊標籤錨點相差 1–2 ULP，使放置器的嚴格包含判斷翻轉。
移植版的 R 樹像 C 一樣以值複製矩形之後，`2371` 已經消除。
`2471` 的原生 fdp 版面每次執行都會變動，因此其列只記錄一次執行。
（sfdp 的 `42` 是 A1 漂移，見 [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)。）
下方的類別接受將被免責的集合正式化；即時計數見各引擎儀表板
（[`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md)、
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md)、
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)）。

**sfdp 求解器漂移從哪裡開始（第 10 部分，T2）。** 對插樁的原生 sfdp 在小 id 上與移植版對照追蹤，首次分歧出現在斥力中 `pow(dist, 1-p)` 的最後一位（`lib/sfdpgen/spring_electrical.c:625,617`；移植版 `spring-electrical.ts:260`）。在 `flatedge` 上，`pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` 在原生中得到 `...8811p+2`，在移植版中得到 `...8812p+2`；`graphs-p` 和 `1767` 的開頭相同。自適應冷卻會放大這一位：它在第 5 次迭代到達 `x[0]`，`max|dx|` 在第 100 次迭代為 2.4e-9、第 200 次為 3.9e-5，步長在第 244 次迭代翻轉。兩次受控執行證實了這一點。在恰好這 8 次呼叫上採用原生的位元，`flatedge` 的 62090 行追蹤即完全一致；在 Node-API 外掛後使用 macOS 真實的 `pow`，292 個未通過的 id 中有 288 個追蹤逐位元一致（其餘 4 個皆為 `overlap=false`，只在 `xfinal` 處不同）。求解器、多層部分、四元樹和稀疏程式碼中的運算順序與融合已被排除。這是主機的 libm，在 A1 下被接受（見下方已知缺口清單中的 `pow` 一項）；`src/` 沒有變動，所以計數仍是 929 中的 632。僅限 macOS 的實驗達到了 929 中約 923；這衡量的是預言機的 `pow`，並不是函式庫在每台主機上都能做到的事。在斥力中使用 `Math.pow` 能通過這 292 個中的 153 個，但會使 6 個目前通過的 id 退步，因此沒有採用。表中的 sfdp 列與 [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md) 的列相同：在 graphviz 16.1.1 下，0 個分歧加 286 個已接受得到 286，且該處沒有 id 被列為預言機非確定。

**A1-drift 類別接受（迭代式引擎，成員為計算得出）。**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
為每個迭代式引擎（`neato`、`fdp`、`sfdp`）各帶有一個 `"A1-drift"` **類別**條目
——`{ class: true, attributionFile, ref }`——有別於上方 `circo`／`twopi`／`osage` 軌道所用的
逐 id 條目（D2，`plans/iterative-parity-campaign/decisions.md`）。與逐 id 條目不同，
類別成員從不在登錄檔中手動列舉：`parity-report.ts` 於產生報告時，
從對應的 `attribution-<engine>.json`
（T1 的注入歸因工具，`test/corpus/attribute-divergence.ts`）計算出來
——每個差異 id，只要將其原生繞線前的 `ND_pos` 注入移植版並重新比對後，在 ±0.5 內達成一致，
就會在該檔案中得到 `verdict: 'drift-exonerated'`，意思是兩個引擎的迭代式求解器收斂到
數值上不同、但各自內部一致的版面配置（依上方 A1 的特徵描述，屬於浮點數累加差異，
而不是移植版的繞線或輸出缺陷）。逐 id 的證據——分組形態、基準與注入後的差異數、
均勻平移／鏡像偵測——都在歸因產物本身，不重複寫進本文件或登錄檔（D2）。
之後開始完全通過、或重新歸因後判定改變的 id，會在下次報告重新產生時自動退出該類別
——不需要修改過時的接受條目，也不會導致防護測試失敗。尚未產生
`attribution-<engine>.json` 的引擎，會將該類別呈現為
「attribution pending」且成員數為零，與完全沒有任何接受條目相同
——類別條目可以先於其資料存在（見
`test/corpus/accepted-divergences-engines.test.ts`）。

### A2. 文字量測（字型度量）→ 由標籤驅動的版面配置 — 已結案 <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**狀態（2026-07-01）：已結案。** 目前沒有任何語料庫 id 在此類別下被接受；
本節作為該機制，以及用來化解它的可注入 `TextMeasurer` 替換點的歷史文件而保留。
陸續進行的文字量測修正（`EstimateTextMeasurer` 切換、感知字型的垂直度量、
非 ASCII UTF-8 位元組修正）解決了過去歸於此處的幾乎所有由標籤驅動的版面配置差異。
**`proc3d`**——先前典型的 A2 範例——在三個語料庫目錄
（`graphs-`／`share-`／`windows-proc3d`）上已完全**一致**（`conformant`）：
外框相符、路徑資料零差異、標籤錨點零差異。

**最後的成員已退場（2026-07-01）。** **`NaN` 家族**
（`graphs-NaN`／`share-NaN`／`windows-NaN`）在其節點幾何早已與 C 完全相符
（76/76 個參考點）之後，仍長期被列在此處。它真正的殘留——四組相對的 2-環邊對
（`Target↔TThread`、`Interp↔InterpF`、`Event↔Target`、
`AtomProperties↔NRAtom`）上 8 個直線邊端點偏移了 6–14 pt——經重新診斷後，
結果**完全不是字型度量的影響**，而是 dot 多重邊繞線中的兩個移植缺陷
（任務 `plans/fix-nan-a2-retire/`、
`.agent-notes/nan-edge-endpoint-diagnosis.md`）：

1. **相對邊對的車道順序。** 移植版在分配 Multisep 車道偏移之前，
   會依原始建立序號重新排序每個平行邊群組；C 則依 edgecmp 收集的順序分配車道
   （MAINGRAPH 的正向代表邊在前，AUXGRAPH 的反向成員在後——`dotsplines.c:419`、
   `make_regular_edge:1885-1907`）。若 2-環中的反向成員先被宣告，
   就會讓每條邊都畫在對方那條 18 pt 的通道上。
2. **跨層級合併邊上的偽同層相鄰。** `markAdjacent`
   在標記 `ND_other` 條目時，沒有 C 的同層級防護
   （`flat.c:272-276`），讓 `groupSize` 的同層相鄰短路吞掉了 portcmp 群組分界。

忠實地修正這兩者之後，該家族在三個目錄上都**一致**（逐元素：節點 0、邊 0 個不同），
同一機制也解決了 `42`、`clust2`、`ngk10_4`（structural-match → conformant），
並讓 `b124` 從 diverged 變成 structural-match——全都是在 2-環／平行邊對上。

**調查的兩側都執行同一個估算器——量測已被化解。**
原生 `dot` 參照程式在無頭（headless）的 `GVBINDIR`
（`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`）下執行，該目錄只以符號連結
`core` 與 `dot_layout` 外掛——沒有 `gd`／`pango`／`quartz` 文字版面配置外掛。
該位置為空時，graphviz 會退回其內建的
`estimate_textspan_size`。TypeScript 移植版的 `EstimateTextMeasurer`
（`src/common/textmeasure.ts`）是同一常式的忠實移植，並且是 Node 的預設值，
由 `createMeasurer()`（`src/common/textmeasure-factory.ts`）解析。
**因此每一次對齊度比對的兩側，都以相同的估算器量測文字**——真實的
FreeType／pango 字形前進寬度從未進入比對。這就是為什麼此處的判定迴歸
指向的是版面配置程式碼，而非字型，也是為什麼修正估算器本身的錯誤
（UTF-8 位元組計數、垂直度量對字型的感知）能直接解決此類別的大部分，
而不只是縮小字型度量的差距。

**可注入的 `TextMeasurer` 替換點。** 這種化解之所以可行，
是因為文字量測是一個刻意設計的替換點，而不是寫死在任一引擎之中。
`TextMeasurer` 是一個只有單一方法的介面（`measure(text, font, size,
flags) → {w, h, …}`），以相依性注入的方式傳入每一個標籤尺寸計算的呼叫點——
`polyInit`、`recordInit`、`initEdgeLabels` 與 `makeNodeLabel` 都以參數接收量測器；
沒有任何東西透過全域變數量測文字。在測試／CI 中，可透過 `setTextMeasurer(...)`
或 `GV_TEXT_MEASURER=estimate` 固定它。
這個替換點也讓殘留差異可以被*證明*純屬量測所致：把 C 實際量到的精確寬度
（從參照程式擷取）餵給移植版，再檢查版面配置是否因此精確重現 C。
該實驗最初就是 `proc3d` 的 A2 判定所依據（見下方的歷史附錄）——這項技術仍然有效。
它的反向用法則讓此類別退場：因為兩側的量測都已被證明被化解，
`NaN` 的邊殘留不可能是字型度量效應，這迫使我們重新診斷，
並找出了上述兩個繞線缺陷。

::: details 歷史分析（2026-06-30 起已被取代）— 保留作為紀錄
以下內容描述此類別較早的狀態，當時 `EstimateTextMeasurer` 切換、
感知字型的垂直度量，以及非 ASCII UTF-8 位元組修正，尚未解決其中大部分。
它已不再描述目前的行為——保留僅為了不遺失導出現狀的推理過程。特別是：
(1) 下方量測表中的「原生 C」寬度數字是來自真實字型轉譯路徑的 **FreeType** 數值；
對齊度調查從未執行該路徑——兩側都執行 `estimate_textspan_size`（見上文）——
因此該表並不反映目前對齊度的量測方式；(2) 下方的疊圖與黃金／我方轉譯圖，
描繪的是一個**非語料庫**的 `proc3d`（`graphs/directed/proc3d.gv`，約 2620 pt），
它並不屬於對齊度調查；語料庫中的 `proc3d` 各變體現已一致、零差異，
所以沒有可展示的疊圖；(3) 下方關於 `NaN`／`ratio=compress` 節點 x 的敘述已被取代
——目前的量測顯示全部 76 個節點點位都完全相符，因此其所描述的
寬度誤差 → 節點偏移的因果鏈，對 `NaN` 已不再成立。

**`ratio=compress` 下的 `NaN`（歷史）。** `NaN.gv` 家族
（`orientation=landscape; ratio=compress; size="16,10"`）是一個 A2 案例，
當時的判定結果落在 *diverged* 而不是 *structural-match*。compress 的
x 網路單純形路徑是忠實的——每一項約束輸入都與 C 相符（寬度約束值、
`containNodes` 的 minlen、輔助邊數 471／wt 1612、`lrBalance`，以及層內順序全部相同），
*唯獨* 9 個節點的半寬例外，量測器回報的寬度比 C 寬 0.5–1.03 pt。
`ratio=compress` 的權重 1000 打包方式，使通常有餘裕的由左到右間隔約束變成**緊繃**，
於是這個在沒有 compress 時看不見的次像素寬度誤差，浮現為 −3..−5 pt 的內部 x 位移。
該位移讓 `Target<->TThread` 的直線樣條超出節點方框邊界 0.55 pt，
路由器因此把它彎成多出一段貝茲曲線（7 個點，而 C 是 4 個）——一個*結構性*差異，
因而是 *diverged*。把這 9 個寬度強制設為 C 的值就能精確重現 C
（節點 x 偏差 53/76→0/76；樣條 7→4 個點），
證實**對於那項先前的差異**，殘留 100% 是上游的字型度量，而不是 compress 或樣條程式碼。
完整證據（附有黃金與我方並排的視覺比較，以及 4 對 7 個點的樣條差異疊圖）：
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html`
（文字說明：`…/nan-compress-xcoord.md`）。

**字型度量量測範例（歷史——FreeType 與估算）。**
原生 Graphviz 在搭配真實文字版面配置外掛執行時（而非對齊度調查所用的無頭參照程式），
以 FreeType／libgd 的字形前進寬度量測文字。移植版的 `EstimateTextMeasurer`
並不複製字形點陣化器。對大多數字串，兩者完全一致；對某些字串，
則相差零點幾個點。實測範例——Times-Roman 14 pt，字串
`"/home/ek/work/src/lefty/lefty.c"`（31 個字元）：

| | 寬度 |
|---|---|
| 原生 C（FreeType） | 176.00 pt |
| @knowvah/dot-engine（估算） | 176.75 pt |
| 差異 | **+0.75 pt (+0.43%)** |

同一節點的另一行標籤 `"93736-32246"`，量測結果**完全相同**
（兩者皆為 96.00 pt）——誤差取決於字串，並且逐字形累積，
而不是一個均勻的縮放係數。這項 FreeType 與估算之間的差距確實存在，但
**不是**對齊度調查所量測的對象（兩側都執行 `estimate`）；
只有在把 @knowvah/dot-engine 的輸出與本調查之外、使用真實字型的 C 轉譯結果比較時，
它才會有影響。

**對先前 `proc3d` 差異的下游影響（歷史）。** 標籤寬度會影響節點尺寸，
節點尺寸又會影響版面配置：

1. 較寬的標籤 → 節點方框稍寬（對*橢圓*節點，寬度還會再乘以 √2，
   因此 +0.75 pt 的文字 → +0.53 pt 的半寬）。
2. 節點半寬決定 x 座標網路單純形的由左到右間隔約束；這些約束會經過 `ROUND()`
   取整為整數，所以次像素的寬度變化就可能把約束從 *N* 推到 *N+1*。
3. 網路單純形接著選出另一組——但同樣最佳的——整數 x 指派，
   使某些節點的 x 位置偏移 1–2 個單位。

對於非語料庫的 `proc3d.gv`（`graphs/directed/proc3d.gv`，約 2620 pt，
不是對齊度調查的成員），這造成 x 範圍上 **≤ 3.55 pt** 的差異
（**0.13%**），疊圖如下——**綠色 = 原生 C `dot`（黃金），紅色 =
@knowvah/dot-engine（我方）**：

![proc3d 黃金與我方疊圖：綠色 = C，紅色 = @knowvah/dot-engine](/img/proc3d-overlay.svg)

放大後，邊緣的差異幾乎全部出現在長的檔案路徑橢圓標籤上：

![proc3d 疊圖，放大至寬路徑標籤橢圓：綠色 = C，紅色 = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| 黃金 — 原生 `dot` | 我方 — @knowvah/dot-engine |
|---|---|
| ![由 C Graphviz 轉譯的 proc3d](/img/proc3d-golden.svg) | ![由 @knowvah/dot-engine 轉譯的 proc3d](/img/proc3d-ours.svg) |

獨立的撰寫說明（根本原因、各項度量數字、重現指令）
在它自己的頁面：
[**proc3d——典型的 A2 字型度量差異（歷史）**](/zh-tw/divergences-proc3d-a2)。
該頁面描述的是一個非語料庫輸入上已解決的差異；目前語料庫中的
`proc3d` 各變體皆已一致。

**當時為何接受。** 要與 FreeType 在每種字型與每個字串上的逐字形前進寬度達成位元組相符，
就必須複製它的度量表、hinting 與捨入——龐大、脆弱，而且仍不保證精確。
文字量測器是共用的基礎元件：語料庫中的每個標籤都會流經它，
所以針對某一個字串的修正，會為了低於可察覺程度的回報而冒著讓其他字串迴歸的風險。
:::

### A3. 樣條繞線中的 `hypot` 平手判定（`dot`）— 已結案 {#a3-hypot-tie-break-in-spline-routing-dot}

**狀態（2026-10-12）：已結案。** 不再有語料庫 id 被歸入此類別而被接受；本節作為該機制的歷史文件保留。先前的成員（`2368`、`graphs-b100`、`graphs-b104`、`241_1`、`2413_1`、`2413_2`、`graphs-decorate`、`2371`）在最新掃描（`test/corpus/parity-probe.json`）中全部為 **`conformant`**。

**機制，以及是什麼讓它結案。** 樣條擬合器（`Proutespline` -> `findMaxDev`，`src/pathplan/route.ts`）在偏差最大的內部路徑點處拆分擬合出的貝茲曲線。在幾何對稱的通道上，候選偏差相差約 1 ULP，所以勝者由算術的最後一位元決定。先前移植版被歸因於一個無法消除的差距（「Apple `hypot` 與任何可攜的 `hypot` 都不相符」），並以一個容忍的、平移等變的平手判定來補償。這項歸因已被推翻：平手由 C 的*精確*算術決定，而這是可重現的。提交 `cdf597bc`（`fix(pathplan): split splines at C's max-deviation point bit for bit`）移植了它：距離使用 libm 的 `hypot`（`route.c:448`）、C 嚴格的 `>` 比較（`route.c:139`），以及 clang 對貝茲求值（`route.c:137-138`）、`mkspline` 行列式（`route.c:181-183`）、`dot`（459）、`normv`（413）、`B01`（488）與 `B23`（494）的 `fp-contract` 融合。容忍的平手判定已移除；`241_0` 的結點被固定在 C 的繞線座標系中，因為 C 在這類平手上並不具備平移等變性。這讓 `2368`、`2371`、`2413_1`、`2413_2`、`graphs-b100`、`graphs-b104` 與 `graphs-decorate` 結案。 在 graphviz 16.1.1 下，`2368` 因一個無關的原因再次出現分歧：原生版本對 `flat_reorder` 的改動（[#158](#pending-16-1-1-ports)）。

`241_1` 並不是 `hypot` 平手：它由 `87347711`（`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`）結案。C 將共用同一條主邊的所有相鄰同層邊歸入一次 `make_flat_adj_edges` 呼叫，並在整組範圍內檢查連接埠，所以帶連接埠邊的無連接埠同級邊會經由輔助圖繞線。移植版依有無連接埠把該組拆開，並讓同級邊經由 `makeSimpleFlat` 繞線，其裁切落在不同的 `bezier_clip` 點（54.28，而原生為 54.46）。

兩項修正都經過全新的語料庫掃描驗證，且零回歸（日誌列「T5 land」與「T6 land」，`plans/plantuml-tracker-2/decision-journal.md`）。

**修正之前的證據（歷史）。** `2368` 是參考成員。它的 `376->76` 弧朝與 C 相反的角落拆分；該圖以及該弧修正前 C 與移植版的路徑保留作紀錄。

::: details 圖定義（`2368.dot`）
```dot
digraph G {
  compound=true;
  concentrate=true;
  node[shape=box,fontsize="8",color="#909090",height="0.1"];
  edge[style="dashed",fontsize="8",color="#808080",arrowsize="0.5"];
  line7[label="#7"];
  {rank=same; line7;136;}
  line7 -> 136[style=invis];
  line11[label="#11"];
  line7 -> line11[weight=100,style=invis];
  {rank=same; line11;16;}
  line11 -> 16[style=invis];
  line16[label="#16"];
  line11 -> line16[weight=100,style=invis];
  {rank=same; line16;76;376;256;196;436;316;}
  line16 -> 316[style=invis];
  316 -> 76[style=invis];
  76 -> 376[style=invis];
  376 -> 256[style=invis];
  256 -> 196[style=invis];
  196 -> 436[style=invis];
  76 -> 376[label="from1"];
  376 -> 76[label="to1"];
  16 -> 76[label="ignore"];
  196 -> 376[label="from2"];
  376 -> 196[label="to2"];
  136 -> 196[label="ignore"];
  256 -> 436[label="to2"];
  256 -> 376[label="to1"];
  256 -> 316[label="as"];
  436 -> 256[label="from2"];
  376 -> 256[label="from1"];
}
```
:::

```
C    376->76 : M273.31,-4.56 C268.33,-3.14 263.11,-1.9  258.11,-1.15 250.49,0     242.34,-0.98 234.83,-2.8
port 376->76 : M277.29,-4.51 C268.27,-1.69 257.65,0.32  247.89,-1.15 244.92,-1.59 241.88,-2.21 238.85,-2.94
```


### A4. 參照程式處於已知損壞狀態（init_rank／pathplan 家族） {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **自 graphviz 16.1.2 起，參照程式對這個家族不寫出任何內容。** 版面回報錯誤時，`dot` 現在會略過轉譯，
> 所以 `1581`、`1939`、`2470`、`2471`、`2796`、`2825` 與 `graphs-structs` 在調查中是參照程式錯誤，
> 而不是 conformant 或 diverged 列；`1435` 不受影響。移植版仍照下文所述轉譯它們。
> 請見 [16.1.2 轉譯略過](#render-skip-16-1-2)。下文描述的是直到 graphviz 16.1.1 的狀態。

**受影響（graphviz 16.1 掃描）：** `1435`（structural-match，一個樣條控制點上的 maxΔ 0.39；
對 15.x 參照程式時為 503——該下降未經二分定位）與 `1581`（diverged：頂層子元素數為 39 對 22，maxΔ 0）。
家族成員 `1939` 與 `2825` 為**一致**，不帶任何條目；`2470`
與 `graphs-structs` 於 2026-07-11 加入它們的行列（兩者在 ortho 相鄰溢出／chancmpid、
fmadd `polylineMidpoint`，以及 half-even 平手捨入的修正落地後，都變成一致——
移植版現在能精確重現參照程式的復原輸出，包括相同的遺失邊）；它們的
接受條目已退場。**`2796` 與 `2471` 在 graphviz 16.1 加入了它們的行列**（兩者在最新掃描中均為 `conformant`，接受條目已退場）：移植版與 16.1 參照程式現在對 `init_rank` 復原輸出（包括遺失的邊）一致。原因未經二分定位（候選是 16.1 的 dotgen 移植 `3cfbf55c` 與遺失邊消耗修正 `5b6b9bfc`）；下方對 `init_rank` 的描述作為該類別的機制保留，而這兩個 id 由對齊度掃描固定為 conformant。

`1581` 與 `2825` 是當機復原案例（fix-element-count-bucket
任務）：fuzzer／退化輸入，上游測試**只**斷言 dot 不會當機
（`test_1581`：無 ASan 違規；`test_2825`：當 `rebuild_vlists` 回傳 -1 時不當機）。
C 遇到內部的 `Error:`（`install_in_rank`／`rebuild_vlists: lead is null`），
其復原機制會丟棄版面配置內容；移植版做出**完全相同的 rankset 刪除決策**
（警告對等已驗證：`mark_clusters` 的「already in a rankset」警告中出現相同的
節點／圖名稱，cluster.c:317-320）。

`2825` 現已完全結案。fix-2825-rebuild-vlists 任務（接續 1581 之後）
先在一個層面上縮小了差距：移植版到達 C *完全相同*的內部錯誤狀態
——stderr 逐位元組相同，包括訊息順序
（`Error: rebuild_vlists: lead is null for rank 1`，接著是沒有前綴的
`agerr(AGPREV, ...)` 續行 `concentrate=true may not work
correctly.`）——且 `dotLayoutPipeline` 正確傳遞
`dot_position` 的失敗，以略過 `dot_splines`／`dotneato_postprocess`，
與 C 的 `dotLayout` 一致（`dot_position` 之後的 `if (r != 0) return r;`，
dotinit.c:322-325）。後續（第 2 部分）接著補上了剩餘的轉譯層差距：
C 的 `emit_node` 以 `node_in_box(n,
job->clip)` 把關每個節點（emit.c:1806-1809），而在這條中止路徑上，
`job->clip` 是退化的，因為 `GD_bb` 從未被 `set_aspect`（位於被略過的
`dot_position` 尾端）設定——所以 C *不輸出任何*節點，只輸出（同樣退化的）
叢集外框。移植版移植了同一個 `node_in_box` 閘門
（`src/gvc/device.ts:renderNode`，以 `job.bb`／`job.pad` 作為
`job->clip` 的單頁等價物），並且在 `g.info.bb` 未設定時，
不再依據即時節點位置重新計算一個看似合理的外框
（`src/gvc/device.ts:render`，`job.bb = g.info.bb` 原樣沿用，對應
`init_gvc` 的 `gvc->bb = GD_bb(g)`，emit.c:3272）——每個版面配置引擎
在每條非中止路徑上、於 `render()` 執行之前，都已自行設定 `g.info.bb`，
因此這對健康的圖是位元組相同的，只會改變這條中止路徑上的輸出。
`2825` 現在是 `conformant`（4 個元素的輸出，
與參照程式位元組相同）。兩個部分完整的機制追蹤請見
`.agent-notes/2825-rebuild-vlists-abort.md`。`1581` 根本不會到達那個不一致的狀態
（是*另一個*上游叢集視窗錯誤，而非 `rebuild_vlists`），所以它會完整排出它倖存的圖
——該差距仍然開放。`1581` 的參照輸出是沒有上游定義語意的復原殘骸。證據：
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md)。
在這些輸入上，依 graphviz 自己的說法，損壞的都是 **C 參照程式**：`2471`、`1939` 與 `1435` 在上游是
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
（議題
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471)、
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939)、
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435)，參見
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)）；唯一的修正嘗試，
[草稿 MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849)，
仍是未合併的草稿（最後編輯於 2026-03-20）。`graphs-structs` 是
古老的 record 繞線遺失類別（#102/#242/#274/#1323），穩定版
graphviz 15.0.0 能正確轉譯——這是開發版建置參照程式的迴歸。

**C 做了什麼。** 在 `init_rank` 成員（`2796`、`2471`、`1939`）上，
原生 dot 的 x 座標輔助圖會經由叢集牆約束邊閉合出一個有向環；其
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
無法掃描每個節點，會印出 `Error: trouble in init_rank`，而版面配置從該復原狀態繼續進行
——在 `2471`／`2796` 上，最終得到 `Pshortestpath` 三角剖分殘骸與遺失的邊。在 `1435` 與
`graphs-structs` 上，損壞的階段是 pathplan 本身（耳切三角剖分走進死路；
一條 record 連接埠邊遺失）。

**先驗證輸入，再使其忠實（這是承重的部分）。**
`verify-oracle-bug-family` 任務
（[簡報](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md)）
逐行傾印了兩側餵給網路單純形的約束圖，涵蓋家族中的每個成員——並發現移植版先前在這個家族上
「乾淨」的行為，來自**四個真正的移植缺陷**，全部已修正：

1. `flatEdges` 略過了 C 的
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   呼叫，導致在同層邊標籤虛擬節點插入之後，叢集層級視窗仍是過期的
   （光是這點就讓移植版在 `2471` 上遺失 **9** 條邊，而 C 遺失 6 條）。
2. 同 `group` 邊懲罰在自環上觸發，而不是在端點屬於同一個非空群組時觸發
   （[`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)）。
3. `CL_CROSS` 使用了 C 的 `_WIN32` 值 100；參照程式平台使用 1000
   （[`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)）。
4. 三角剖分死路讓 `Pshortestpath` 中止，而不是 C 的
   警告後繼續 + 直線後備
   （[`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)）。

修正之後，該家族的 NS 約束傾印與 C **逐行相同**
（`2471` 上 253 次 rank2 呼叫；`1939`／`1435`／`graphs-structs` 上所有呼叫），
而移植版會沿著 C 走過已知損壞的復原過程：相同的遺失邊
（2796 上的 `3->16`；2471 上相同的 6 條）、相同的元素樹。
`1939` 變成完全一致。其餘的數值差異（以及 1435 不同的 pathplan 殘骸）屬於復原狀態
*之中*的行為，專案政策刻意不去追逐。

**`2723`（segfault；已固定，不追逐）。** 原生 `dot` 在
`tests/2723.dot`（無向、`rank=same` 群組、帶標籤的邊）上發生 segfault（結束碼 139），因此 C
沒有可比對的輸出。上游
[議題 #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) 仍開放，
且 `tests/test_regression.py:test_2723` 為 `xfail`。移植版擲出
`InternalError`（`INTERNAL_ERROR`，附帶來自
`src/layout/dot/flat.ts:flatLabelYpos` 的 `TypeError` 成因，其中 `rank[r-1]` 為 undefined）。
在沒有正確參照程式的情況下，誠實的失敗保持原狀，移植版不予更動；
`src/layout/dot/flat-2723.test.ts` 將它固定下來。若上游修正了該議題，請更新該測試。

**政策說明。** 先前 A4 的立場（「移植版符合該議題的期望；不要複製」）
是基於一個信念：移植版的無環輔助圖來自某個無害的局部變體。事實並非如此——它來自
缺陷 (1)，而該缺陷明確地讓 `2471` 走錯了路。對 C
原始碼的忠實獲勝：移植版現在從驗證為相同的輸入，重現 C 已知損壞的結果，
而這裡的每個條目都應該在
**上游修正對應議題時重新量測**（參照輸出會改變；預期這些 id 會在該次升級時
亮起迴歸警示——這是設計使然，不是腐化）。

**證據。** 逐 id 的比較頁面（並排轉譯圖 + 證據紀錄）：
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md)、
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md)、
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md)、
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md)、
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
（修正前的基準保留於
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)）。
診斷產物：`.agent-notes/2471-stale-cluster-windows-missing-reset.md`、
`.agent-notes/1939-group-penalty-clcross-misports.md`。

### A5. 無效的輸入位元組（編碼表示） {#a5-invalid-input-bytes-encoding-representation}

**受影響：** `1367`（diverged，maxΔ 0——恰好一項結構差異）。

**差異之處。** 輸入檔案在某個節點名稱內含有一個裸露的 UTF-8 尾位元組（`0x80`）。
C 將 0x80–0xBF 的裸露尾位元組視為「代表它們自身的有效字元」
（`lib/common/utils.c:1200-1207`，無警告），而節點名稱的 `<title>` 文字完全繞過字元集轉換
（`agnameof` 的位元組直接流向 `gvputs_xml`）。因此參照程式輸出的 SVG
含有原始位元組，且儘管宣告了編碼，它**並非有效的 UTF-8**。移植版以 latin1 後備
解碼無效的 UTF-8 輸入（`0x80 → U+0080`），並輸出格式正確的 UTF-8（`\xc2\x80`）。

**為何接受。** 移植版的 I/O 邊界是 JS 字串（瀏覽器函式庫）。
原始的無效位元組無法經由 `renderSvg` 回傳的字串往返；
與 C 逐位元組相符，意味著要為每位使用者破壞輸出編碼。
latin1 後備反映了 C 自己「視為 Latin-1」的復原語意
（`utils.c:1249`）。這是程式碼之下——表示層——的限制，
而不是我們拒絕移植的可攜行為。
1367 中的其他一切都是一致的：元素數量（23 個 polyline／
103 個 text／44 個 polygon／24 個 path），且所有座標在 decorate（T6）修正後都相符。

**同樣的情況也適用於 HTML 的 `SIDES` 警告。** `sidesfn`（`lib/common/htmllex.c`）對值中每個不是 `l`、`t`、`r` 或 `b` 的位元組各警告一次。
它以 `%c` 列印該位元組，以 `%d` 列印其有號 `char` 值。對於非 ASCII 字母（`é` 是 `0xC3 0xA9`），
原生版本寫出兩個孤立的位元組，因此它的 stderr 也不是有效的 UTF-8。移植版以相同的數值（`-61`、`-87`）
列印相同的兩則警告。因為它的警告是 JS 字串，所以把每個位元組顯示為具有該 Latin-1 碼位的字元（`Ã`、`©`）。

**標籤中的部分數字字元參照同樣如此。** `htmlEntityUTF8`（`lib/common/utils.c`）自行將參照的值寫成一到三個位元組。對於 `&#127;`、`&#2047;`、代理碼位（`&#55296;` 至 `&#57343;`）以及任何大於 `0xFFFF` 的值（`&#128512;` 得到 `FF 98 80`），這些位元組不是有效的 UTF-8，原生版本按原樣寫出。移植版寫出參照所指的字元。文字寬度按位元組估算，因此標籤寬度也可能不同。HTML 標籤不受影響：expat 會將其參照解碼為有效的 UTF-8。

**證據。**
[`1367`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
比較頁面（並排轉譯圖 + 證據紀錄）。

---

### A6. 退化輸入時的 `unsigned int` 畫布溢位 {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**受影響：** 無。sfdp 的 `2556`（一個 NaN 版面）自 [#208](https://github.com/knowvah/dot-engine/issues/208) 起與原生一致；見 [A6b](#a6b-degenerate-nan-layout)。`1314`——一個由 fuzzer 衍生的輸入（`fontsize="991836031967s8"`），
其荒謬的字型大小使繪圖膨脹到約 2.75e11 pt——在 graphviz 16.1 為 **conformant**，其接受已退場：移植版現在像原生 `ROUND` 轉換那樣縮窄頁面尺寸（`47f3165d`），並依 `setup_page` 的順序建立頁面裁切（`da6c4a53`）。下方的機制段落描述的是最初的差異。

**發生什麼事。** C 將 `job->width`／`job->height` 儲存為 **`unsigned int`**
（`gvcjob.h:327-328`）。巨大點數大小的 `ROUND(...)`（`emit.c:1249-1250`）
會溢位 32 位元並以 2³² 為模回繞，而 SVG 後端透過**有號**的 `%d`
輸出它（`gvrender_core_svg.c:258-259`）——所以 C 印出
`height="-425618343"`。移植版保留數學上一致（未回繞）的值。
其他所有值——節點橢圓的 `cx/cy/rx/ry`、根的 `translate`、
多邊形、文字的 `font-size`——都位元組相同；只有最上層 `<svg>` 的
width/height 不同。

**為何我們不去追逐它。** 重現 C 的 32 位元整數溢位不是值得移植的版面配置行為，
而且輸入本身是退化的。若上游修正了溢位（例如加寬該欄位或箝制大小），請重新檢視。

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. 退化的 NaN 版面配置（`sfdp`，病態的 `repulsiveforce`） — 已結案 {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**狀態（2026-11-30）：已結案。** 自
[#208](https://github.com/knowvah/dot-engine/issues/208) 起，`2556` 在 `plain`、
`plain-ext`、`dot`、`xdot`、`svg` 與 `json` 中與原生一致，其接受已退場。本節作為歷史文件保留。

**類別。** `repulsiveforce=100`（⇒ 斥力使用 `pow(dist, 101)`）使彈簧電力求解器在**兩個引擎中都變成
NaN**。原生參照程式本身輸出全是 `nan` 的節點與邊位置，以及退化的外框。不同的只是兩邊各自如何寫出該版面配置。

**機制。** 本節過去曾說 C 將 `NaN` 捨入為 `int`，這是錯的。`compute_bb` 以
`{INT_MAX, INT_MAX}` / `{-INT_MAX, -INT_MAX}` 作為其外框的起點（`lib/common/utils.c:596-597`），
並以 `fmin` / `fmax` 擴張它（`expandbp` 與 `expandbbf`，
`lib/common/geomprocs.h:45-66`），當其中一個運算元為 NaN 時，它們會回傳另一個運算元。
沒有任何節點外框或樣條點進入該外框，所以它保持起始值，再依左下角平移，得到
`bb="0,0,-4.295e+09,-4.295e+09"`。移植版從 ±Infinity 起步，以 `Math.min` /
`Math.max`（它們回傳 NaN）擴張外框，並退回到零外框。

**已結案（[#208](https://github.com/knowvah/dot-engine/issues/208)）。** 移植版中
`compute_bb` 的兩份副本使用 C 的起始值與 `fmin` / `fmax`，並像 `addLabelBB` 那樣比較標籤（`src/common/compute-bb.ts`）；
`plain` 像 C 的 `%.5g` 那樣輸出 `nan`、`inf` 與 `-0`（`lib/common/output.c:71`）。
本節還列出的邊繪製操作在 #208 開始時已經沒有差異：`xdot` 只在 `bb` 與背景多邊形上有差異。
同一項變更也使 neato 的 `mode=sgd` 在某一項的兩個節點重合時得到原生的 NaN 版面配置（`lib/neatogen/sgd.c:223-225`
沒有零值檢測；移植版過去會跳過該項）。
這類版面配置上還有一處差異尚未解決，也未被接受：當帶標籤的邊的每個點都是 NaN 時，原生程式會在 `polylineMidpoint` (`lib/common/splines.c:1224`) 中中止（abort），而移植版會回傳輸出（[#344](https://github.com/knowvah/dot-engine/issues/344)）。

**使此情形得以到達的移植版修正（不是被追逐掉的——是真正的錯誤）。** 在這些修正之前，
移植版甚至無法到達退化狀態：(1) `armPow`
（`src/common/arm-pow.ts`）遇到任何非快速路徑的引數就擲出例外；它現在移植了 ARM
`pow.c` 完整的特殊情況分支，因此 `pow(NaN, y) = NaN`，與 libm 相同。(2)
`bezierClip`（`src/common/splines-geom.ts`）在 NaN 控制點上會無限迴圈，
因為它的收斂測試是 C 的 `while (ABS > .5)` 的單純否定
（對有限值等價，對 NaN 則不然）；它現在與 C 完全一致，並在 NaN 時終止。
兩者都忠於 C，且只影響 NaN 輸入。

---

### A7. `round()` 方框牆捨入邊界（`dot`） {#a7-round-box-wall-rounding-boundary-dot}

**受影響：** `graphs-honda-tokoro`，以及（2026-07-28 新增，屬於 905 項範圍內的新成員）
其 `graphs/directed/` 中的同類項目 `tree-graphs-directed-honda-tokoro`
（兩者皆為 structural-match，單一條邊 `n012->n011` 上 maxΔ ≈ 1 pt）。
該同類項目僅在 `samearrowhead` 屬性上不同，這不影響這對邊的繞線——
它的 `n012->n011` 幾何在移植版與參照程式兩側，都與已接受的 id 位元組相同，
因此下方的機制可以原封不動地套用。

**差異之處。** 對於兩條 `n012->n011` 平行邊共用的 `samehead` 連接埠，
`maximal_bbox` 的頭端通道方框牆在 C 中落在內部
x=90，而在移植版中是 x=89。共用連接埠的建構（`buildSharedPort`）與
平行邊分組都與 C 位元組一致；這 1 px 的差距純粹是 `round()`
捨入邊界的假象——約 1e-14 的上游浮點雜訊，
把恰好位於 `.5` 邊界上的值推向相鄰的整數。
移植版的 `maximal_bbox` 公式本來就與 C 的完全一致。

**為何我們不去追逐它。** `round()` 是語料庫中每條被繞線的邊都會流經的基礎元件；
為了符合這一個案例而微調它的邊界行為，是為了 2 條邊上的 1 px，而冒整個語料庫迴歸的風險——
與 `bbox-class-control-hull-vs-curve` 中所記載的控制凸包捨入
屬於同一種共用基礎元件的限制。完整診斷：
`.agent-notes/honda-samehead-shared-port.md`。

---

### A8. `fp-contract`／FMA 捨入與嚴格 IEEE 的差異（`dot`）— 已結案 {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**狀態（2026-10-12）：已結案。** 不再有語料庫 id 被歸入此類別而被接受；本節作為歷史文件保留。兩個已知案例均為 **`conformant`**：`2620`（2026-07-11）與 `2646`（2026-10-12）。

**每一處都已有結論（2026-12-13，#336）。** 參照程式自身的編譯器輸出列出了 clang 收縮的每一個乘加。對於移植版擁有的 C 函式中的每一處，台帳（`plans/issue-336-fma-contraction/harness/ledger/`）記錄了移植版的處理方式：透過 `fma()` (`src/common/fma.ts`) 融合；因乘積精確而維持一般運算；或者在參照程式的向量主迴圈不融合之處同樣不融合。對 `fmin`/`fmax` 的呼叫經由 `src/common/libm-fminmax.ts`。`poly_init` 在 #336 之前就已融合。以下為歷史記錄。

**類別。** clang arm64 以 `-ffp-contract=on` 編譯參照程式二進位檔，
將選定的乘加序列融合成單一 FMA 指令；
移植版執行於執行嚴格 IEEE-754 捨入的 V8。在位元相同的輸入上，兩者會在編譯器選擇收縮的任何運算式上相差 1-2 ULP。
已知有兩個案例，位於兩個不同的位置，具有兩種不同的放大機制：

- **2646**——ULP 出現在 `Proutespline` 的 `points2coeff`／`solve3`
  三次方程求解內，直接翻轉了樣條擬合器的根數。
- **2620**——ULP 出現在 `poly_init` 的多邊形頂點範圍迴圈
  （節點尺寸計算）中，並被下游 `ortho` 忠實的逐次鬆弛
  整數截斷，放大為等成本迷宮通道的平手翻轉。

**已結案：`2646`（`0cc05181`，`fix(pathplan): mirror clang fma contraction in spline intersection`）。** 三條 smode 長邊的線段（`edge2575`、`edge3905`、`edge15467`）終止於切線平行的障礙壁，所以 `splinefits` 的求交三次方程有一個近似二重根。`points2coeff` 透過災難性抵消來建構該三次方程；參照程式融合了 `route.c:397-398` 與 `solvers.c:43`，所以嚴格 IEEE 的移植版得到了不同的 `solve3` 根數、一個虛假的交點與一次額外的 `a` 減半（maxΔ 42.09）。先前認為此問題無法消除的結論（「在整個樣條擬合器中做軟體 FMA 模擬」，且部分修正被證偽）已被推翻：收縮位置是有限且可列舉的。移植版現在鏡射了 `points2coeff`（`route.c:397-398`）、`splineintersectsline`（371-372、374、360-361、383-384）、`solve3`（`solvers.c:41, 43, 46`）及其內嵌的 `solve2`（80、85）中的每一處收縮，並且 `solve3`／`solve2`／`solve1` 已依 C 的形態重新移植。`2646` 擷取到的全部 42,432 次 `Proutespline` 呼叫都與參照程式位元相同（日誌列「T7 land」）。原始診斷（對機制仍然有效）：`plans/residual-cleanup/analysis/2646-fp-contract.md`。

**受影響（歷史）：** `2620`（曾為 structural-match，maxΔ 585；24 條邊路徑與 22 個箭頭上共
423 項差異）。**於 2026-07-11 轉為一致**：
忠實的 `sgraph` 鄰接緩衝區溢出 + `chancmpid` 雙向
包含關係移植（見 `.agent-notes/ortho-maze-circo-rca.md`）消除了
該差異；接受條目已退場，本節保留作為
A8 類別的文件。

**差異之處。** 在輸入相同時，`ortho`（`splines=ortho`）管線與 C 位元組一致
——透過將 C 精確的迷宮輸入（座標、`xsize`／`ysize`）注入移植版的 ortho 階段來證明：
378/378 條被繞線的線段都位元組相同地輸出，因此 `src/ortho` 沒有任何錯誤。
真正的差異是迷宮*輸入*上的 1-2 ULP：節點的 `ysize`（以及透過
層內累積而影響 `ND_coord.y`）是在 C 的 `poly_init`
多邊形頂點範圍迴圈（`shapes.c`）中計算的，該迴圈在
`-ffp-contract=on` 之下，將 `R.x += sidelength*cosx` 融合成一個 FMA，其結果比移植版
嚴格 IEEE 的算術大約 1
ULP（兩邊實作的都是算術上完全相同的運算式）。`2620` 有 173 個小數寬度的
多邊形節點；全都顯示 C ≥ 移植版 1-2 ULP。該 ULP 被 `ortho` 的 Dijkstra 鬆弛
放大——而不是由它引入——後者忠實地對其執行中的距離逐步截斷
（`sgraph.c:165`，移植版對應為
`Math.trunc`），所用的權重源自原始單元格範圍
（`maze.c:257`）。受 ULP 偏移的幾何，使 4 條被繞線的邊（路徑及其箭頭）
翻轉了等成本通道的平手；其餘的差異是這 4 次翻轉
引發的 ±1 軌道重新編號連鎖效應。

**當時為何接受（由對照實驗顯示；歷史記錄）。** 一個
獨立的 C 測試工具僅改變 `-ffp-contract`，就在有差異的六邊形頂點上重現了兩側：
`-ffp-contract=on` → `310.29250168188713`
（與參照程式相符），`-ffp-contract=off` → `310.29250168188707`（與移植版相符），
有差異的運算被隔離到頂點 `i=3`
（`R.x=-0.50000000000000011` 融合 vs. `-0.5` 未融合）。第二個
輸入注入實驗（唯一變數：ortho 輸入值）證實了放大器：把 C 精確的
`coord`／`xsize`／`ysize` 餵給移植版自己的 `orthoEdges`，會讓全部 4 個通道差異降為 0——
ortho 程式碼沒有缺陷，它只是對輸入中 1-2 ULP 的偏移很敏感（C 自己的迷宮成本
繞線也一樣）。
當時它作為編譯產物而被接受；現在移植版也融合了這一處。
完整診斷：`plans/ortho-2620-residual/analysis/2620-ortho-route.md`。

**已模擬的例外（不被接受）：`triang.c:ccw`。** 有一個收縮位置
*確實*被逐位元重現，而不是被接受：pathplan 的 `ccw`
編譯為 `fnmul`+`fmadd`（精確的第一個乘積 − 捨入後的第二個乘積），因此與線段端點
位元相等的查詢點，會被判為 ISCW/ISCCW 而不是
ISON。`shortest.c:pointintri` 隨後會拒絕多邊形頂點端點
（「destination point not in any triangle」），而 `makeMultiSpline`
對每個合併的 2-環都退回一般繞線——這是一項龐大、離散、
涵蓋整個語料庫的行為，移植版必須與之相符。與上述的 `solve3`／`poly_init`
位置（深藏於已編譯的運算式樹之中，修正已被推翻）不同，`ccw` 是
單一獨立的已編譯函式，語意明確，所以
`src/pathplan/triang.ts` 模擬了它：純 double 的快速路徑，附帶保守的誤差界限，
在純運算與融合運算的符號可證明一致時使用；
而在接近零的情況，則使用精確的 Dekker 乘積 + 二進位有理數 BigInt 路徑。

---

### A9. libm 三角函數 1 ULP → CDT 共圓平手翻轉（`circo`/`twopi` 多重樣條） {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**類別。** V8 的 `Math.sin`/`Math.cos` 與 Apple libm 的
`sin`/`cos` 並非位元相同（已證明：在 `2π·4.5/8` 處有 1 ULP 的差異，這是八個
橢圓障礙角度之一）。V8 的三角函數捨入還取決於 CPU 與 Node 版本：在該角度，arm64 上的 Node 22–26 回傳偏差 1 ULP 的值，而 x64 上的 Node 26 與 arm64 上的 Node 20 回傳正確捨入的值。本帳冊中的排查與根因分析（RCA）是在參照程式所在的 macOS arm64 主機上與其並排執行的。`makeObstacle` 的外切八邊形角點
繼承了該 ULP，因此三角形路由器的輸入座標與
參照程式的相差 ≤6e-14。對稱的版面配置（同一層級／環上大小相同的節點）使
路由器的四邊形在實數運算中**恰好共圓**，所以精確的
內切圓判定處於刀口上：輸入的 ULP 翻轉了它的符號，
受限 Delaunay 對角線隨之翻轉，而在參照程式中使 `Pshortestpath` 失敗的通道多邊形
（「destination point not in any triangle」→
退回一般樣條）在移植版中成功了（或反之）。最終的
樣條相差約 0.2–0.5pt。（現已結案的）**A3**／**A8** 的同類：這是低於 C 原始碼語意的
無法消除的浮點數可攜性限制——要比對，就需要在 JS 中重現 Apple libm 精確的 `sin`/`cos` 捨入。

**16.1 重新基線。** 多重樣條通道的幾何缺少 clang 的 FMA 收縮（橢圓角點的被開方數、`mkCtrlPts`、`DIST` = sqrt(fmadd)、`line_intersect` 的內積）；`f66ac638`（`fix(neato): mirror fma contraction in multispline routing geometry`）鏡射了它。twopi 與 neato 的 `241_0`——該類別曾將它們歸因於下方的共圓平手——變為 **conformant**（接受已退場），而 sfdp 的 `42` 被證明根本沒有平手（它是 A1 漂移，見 [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)）。fdp 的 `241_0` 後來也變為 **conformant**，那是移植版在三角剖分上的第二次修正（邊交換之後的面頂點順序；見下方的 fdp 段落）。circo 的 `241_0` 隨 `fix(T28): use host libm cos/sin for the ellipse obstacle 8-gon` 變為 **conformant**：在 arm64 上，V8 的 `Math.sin(9π/8)` 與正確捨入的 libm 值相差 1 ULP，這使每個橢圓障礙物的一個角點發生移動並翻轉了通道（接受已退場）。移植版現在從宿主 libm 的表中讀取全部九個角點值，因此結果不再依賴執行環境的 `Math.sin`。sfdp 的 `241_0` 由同一任務重新診斷，現在屬於 A1（見下方的 sfdp 段落）。

**受影響：** `2343`、`2239`、`share-b29`、`windows-b29`（twopi，
各有 1–2 項邊標籤位置差異——libm 的 1 ULP 出現在
`poly_init` 的單位頂點三角函數（`hypot`/`atan2`/`sin`），使某個節點
計算出的高度比參照程式恰好落點的最小尺寸箝制值高出一個 ULP，
並經由 xlabel R-tree 載入中的 `floor()` 串連，造成單一
標籤候選位置的翻轉。曾嘗試正確捨入 hypot 的修正，結果
被推翻：它修正了 `2343`，卻讓 `2168_3` 發生迴歸，後者的八邊形尺寸計算
流經同一個呼叫，而參照程式的值並非正確
捨入的結果——沒有任何決定性的 hypot 策略能在兩者上都與參照程式相符）。
`2168_1` 原本歸於此類，但在移植版模擬了參照程式經 fp-contract 的 `ccw`
（pathplan `triang.ts`）之後，就變成了
一致：它的通道失敗是由經 FMA 的
`pointintri` 頂點端點拒絕所決定，移植版現在已逐位元重現，
因此 CDT 對角線的 ULP 平手不再出現在那裡。

**為何接受（無法消除性已由對照實驗證明）。**
CDT 本身已被免責：移植版的 `mkSurface` 是 GTS
0.7.6 增量插入的忠實移植（`cdt.c`：1→3 分割 + 遞迴的
`swap_if_in_circle`、預先建立且不可交換的約束邊、
`remove_intersected_*` + `triangulate_polygon` 約束強制執行），
而一個連結**真實 GTS 函式庫**、並餵入移植版位元精確路由器輸入的
獨立 C 測試工具，會逐面重現移植版的三角剖分
（2168_1：22/22；241_0：185/185）。對兩組輸入的內切圓行列式進行精確有理數求值，
證實了符號翻轉（移植版輸入為 +1，參照程式輸入為 −1）。其餘的變數——1 ULP 的
三角函數差異——是透過直接比較 `Math.sin`/`sin` 的位元模式而被隔離出來的。

**引擎軌道接受（`accepted-divergences-engines.json`）。**
<a id="a9-engine-track-twopi-circo"></a> twopi／circo 的 **xdot 引擎
軌道**（`parity-twopi.json`／`parity-circo.json`，原生 `dot -K <engine>
-Txdot` 參照程式，`test/corpus/engine-walk.ts`，在
±0.01 下進行語意繪製操作比對——見 `test/golden/compare-xdot.ts`）獨立於上述引用的
dot 引擎 SVG 調查，揭露了同一個機制：twopi 的 `2239`（1 項
繪製操作差異——`_ldraw_` 邊標籤文字位置翻轉，同樣是
`poly_init` 單位頂點三角函數的 ULP，經由 `floor()` xlabel
R-tree 鏈串連；`2343`、`share-b29` 與 `windows-b29` 原本在此條目下被接受，
於 2026-07-11 透過 `polylineMidpoint` 中忠實的 fmadd 收縮而被*修正*——見下方的 b29 家族段落）以及 circo 的 `241_0`（41
項繪製操作差異，邊 `1->2` 的繞線貝茲曲線上 Δ≈0.2pt——同樣是
CDT 對角線通道翻轉；決策日誌，2026-07-10 的「CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed」條目；**2026-10-23 退場**——自移植版對障礙物的八邊形採用宿主 libm 的 `cos`/`sin` 起即為 conformant，見上方的 16.1 重新基線）。透過
`test/corpus/accepted-divergences-engines.json` 在引擎軌道層級被接受，並由 `parity-report.ts` 合併進
`PARITY-twopi.md`／`PARITY-circo.md`——這與 `accepted.ts`
對 dot 軌道的 `PARITY-dot.md` 所做的合併相同。

**circo `2475_2` 與 `2095_1`——共圓 closestNode 的 hypot 平手（已修正）。** 在這張 10762 個節點的圖中，
某個 28 個節點的元件裡，circo 的 `getRotation`
（`circpos.c:73-92`）透過 `hypot` 挑選離版面配置原點最近的區塊節點，
以決定子區塊的旋轉。兩個共圓的節點
實際上等距；V8 正確捨入的 `Math.hypot` 與 Apple
libm 的 `hypot` 對該距離的捨入相差 2 ULP，這翻轉了嚴格的 `<`，
選到不同的節點，並使子區塊旋轉／反射約 20°（18 個節點
移動，最大 296.7pt；其他 10744 個節點位元相同，區塊樹、
圓周順序與每個 `centerAngle` 也是）。`2095_1` 也落在同一個平手上（2197 處繪製操作差異，三次剛性區塊旋轉）。兩者一直被接受到 2026-10-16；那天最近節點搜尋改用移植版中 Apple `hypot` 的位元精確模型（`src/common/libm-hypot.ts`），現在兩者都符合。獨立重現：
`.agent-notes/circo-2475-590-repro.dot`；完整 RCA：
`.agent-notes/circo-b81-2475-rca.md`。

**twopi `2470`——被 xlabel R-tree 放大的放射座標 ULP。**
（自 graphviz 16.1.2 起的歷史：`2470` 隨[轉譯略過](#render-skip-16-1-2)離開了所有引擎掃描，它的登錄檔條目已退役。
原生 `twopi` 仍然會轉譯它。）
2470 是一張 140 條邊的圖，其 HTML `<table>` 邊標籤聚集在
幾乎重合的放射錨點上。在 neato 家族中，邊標籤是由貪婪 xlabel 擺放器（`label/xlabels.c`）
作為外部標籤擺放，該擺放器透過 Hilbert 排序的 R-tree 選出重疊最少的候選角點。
移植版的樣條與節點座標在輸出精度上與參照程式相符
（即使在 1e-7 下，樣條／節點／bbox 差異也是零），但有一個節點的放射
`ND_coord.y` 相差約 2 ULP（Apple libm `sin`/`cos` 與 V8 `Math`）——遠低於
一致性標準，卻在 `objplpmks` 中恰好跨越 `floor(pos.y − sz.y/2)`
在 0 處的邊界，使該物件的 R-tree 矩形翻轉了
一個單位。Hilbert 順序／樹分組的改變，使 `RTreeSearch` 修剪
了不同的分支，於是約 140 個標籤各自吸附到相鄰的候選
角點（每項差異都是固定的（+寬度，−行高）一步）。擺放器、物件
順序、矩形捨入、`CombineRect`（忠實反映 C 的 min-min
怪癖）與 int32 Hilbert 鍵都已逐一驗證為忠實；
差異來自上游的放射三角函數 ULP，其無法消除的原因與
twopi `1855` 相同。2026-07-11 接受；完整 RCA：
`.agent-notes/twopi-2470-rca.md`（其中也記載了該 id
早上的「通過」是過期的參照程式二進位檔造成的假象，而不是移植版
迴歸）。

**osage `1855`——障礙頂點的 fp-contract 污損。** 有別於上方 twopi
`1855` 的放射鏡像條目：在 osage 下，節點中心與參照程式位元精確相符，
而 110 項繪製操作差異來自三條障礙繞線的邊，
被放置在節點列的鏡像側（X 位元精確，Y 鏡像）。來自
`circumscribed_polygon_corner_about_ellipse`（`neatosplines.c:301`）的
八邊形障礙頂點與 C 相差 3–4 ULP，因為 clang 的 `-ffp-contract=on` 把
`ellipse_tangent_slope`／`line_intersection` 中的 `a·b±c`
鏈融合為單次捨入的 FMA，而 V8 則逐運算捨入：C 融合後的捨入使一欄間隙角點 x 值
塌縮為單一位元相同的 double（恰好共線），
移植版則將它分裂為相差 1 ULP 的兩個值。這翻轉了可視性
`clear()` 的相切測試——間隙不再被阻擋——增加了約 20 條
可視性邊，而 Dijkstra 將上／下同倫的平手解析到
鏡像側。對照實驗：把 C 精確的障礙
座標注入其餘部分未動的移植版，會得到**零**條差異的
邊，完全免除了合法排列、可視性、Dijkstra 與樣條
鏈的責任；單獨注入 C 的 libm `cos`/`sin` 則沒有任何作用。2026-07-11
接受；完整 RCA：`.agent-notes/osage-spline-family-rca.md`。

**b29 家族（twopi，已修正）。** 四個 b29 變體曾共享同一個刀口：
`EqmtTyp` 邊標籤（`Node14732->Node14731`）曾處於 placeLabels
邊選擇的精確平手上，其結果曾取決於周圍物件 1 ULP 的 twopi 版面配置漂移。
在 `polylineMidpoint` 中採用忠實的 fmadd 收縮之後（states 家族修正，2026-07-11），移植版的標籤錨點
變得與參照程式位元相同，但平手在四個變體中的
兩個（`graphs-b29`、`linux.i386-b29`）上仍朝相反方向解析，而另外
兩個（`share-b29`、`windows-b29`）當時已一致——`2343` 已接受的 A9
標籤差異也完全消失。界限：1 項繪製操作，標籤 y 相差 Δ12pt。2026-10-20 起，移植版中的每一次 Bezier 求值
都改為經由同一個融合的 `bezier()`，因為 clang 會收縮
graphviz 的 `Bezier`（`e37e72f0`）。這消除了上游的漂移：
`graphs-b29` 與 `linux.i386-b29` 現在也已一致，它們的接受已撤銷。完整 RCA：
`.agent-notes/twopi-states-rca.md`。

同樣的 placeLabels 刀口也曾出現在 **osage** 軌道上（2026-07-11
接受，完整 RCA：`.agent-notes/osage-small-tail-rca.md`）：
`linux.i386-b29` 與 `share-b29`（各 2 項繪製操作差異——一個邊標籤的
x 錨點落在 878.28 而非 841.06，對稱地放置於
位元相同的樣條中點 859.67 兩側，即 ±標籤寬度的一半；這兩個
變體互為鏡像）以及 `1652`（2 項繪製操作差異——兩條邊各
圍繞相同的中點翻轉一個標籤錨點，一個在 x，一個在 y，
樣條與箭頭位元相同；參照程式完整轉譯，
因此這不是已知的原生逾時偶發問題）。在每個案例中，邊的幾何當時都是位元精確的，
只有標籤的邊選擇平手在 1 ULP 漂移的周圍環境下朝相反方向解析。
2026-10-20 的融合 `bezier()`（`e37e72f0`）同樣消除了這個漂移：
這三者現在都已一致，未被接受的 osage `2371` 也是如此，
它們的接受已撤銷。

osage 軌道帶有 `polypoly` 三件組（`graphs-polypoly`、
`share-polypoly`、`windows-polypoly`；2026-07-11 接受，完整 RCA 見
`.agent-notes/patchwork-tail-rca.md`）：唯一有差異的運算是
在變形四邊形 180 度方向頂點上的純超越函數 `cos(π+θ)`——
V8 的 `Math.cos` 是正確捨入的，而 Apple libm 的 `cos` 帶有
±1 ULP 與引數相關的誤差（所以只有在 libm 下才會 `|cos(π+θ)| ≠
|cos(θ)|`）；那 1 ULP 的節點尺寸差異餵入 pack 的 `GRID`／`ceil`，推翻
周長的平手，而 qsort 把兩個元件放進彼此的打包
格子——這是整個節點的剛性對調，沒有形狀或繞線錯誤。沒有任何決定性的改寫
能重現未正確捨入的 libm
超越函數，這是教科書式的 A9 形態。

2026-07-28 在較大的同類項目
`tree-graphs-directed-polypoly`（`graphs/directed/polypoly.gv`，屬於
905 項範圍內的新成員；112 項繪製操作差異，僅限 osage）上證實了同一個機制。
有差異的運算是同一個節點 `9004` 的 `cos(π+θ)` 1 ULP 位置——C 與移植版的 `bb.x`
值與原始 RCA 逐位元組相符——但在這個 76 個節點的輸入上，
傳播是經由 osage 的 `arrayRects`：`acmpf` 依原始 `width+height` 總和對打包
格子排序，而 libm 偏高 1 ULP 的寬度使
`9004` 嚴格排在它旋轉的同類 `9000/9002/9006` 之前，
而 V8 正確捨入的值則留下精確的 4 方平手，讓不穩定的
qsort 以不同方式排序——不同的列優先格子、`9002`/`9006`
對調，以及一次欄寬 `fmax` 連鎖，使 8 個鄰居在 x 上移位。
把 C 的節點尺寸與移植版的節點尺寸分別餵給移植版自己的 `arrayRects`，
會重現掃描中那 10 個移動的節點，且 x 位移量位元組相符，
完成了因果鏈。

另有兩個引擎軌道案例在 2026-07-11 找出根本原因並被接受
（完整 RCA：`.agent-notes/circo-edge-tail-rca.md`）：twopi `241_0`（6 項繪製操作
差異，當時歸因於與上方 circo 條目相同的 CDT 共圓
內切圓平手；**已在 graphviz 16.1 退場**——自 `f66ac638` 起它已是 conformant，
所以 14 點與 8 點通道的翻轉是未鏡射的 FMA 收縮，而不是平手）以及 circo
`windows-tree`（一條扇形邊上 10 項繪製操作差異——circo 的擺放三角函數
使 `node2.y` 比 `node8.y` 高出恰好一個 ULP，圍繞精確對稱的
值 18.0，而 `closestSide` 的動態頭端連接埠選擇在
該精確平手處翻轉 TOP/BOTTOM；節點位置與方框在其他方面
與參照程式位元相同；**2026-10-18 已撤銷**——移植版的 DIST2 採用 clang 的融合形式後，像 C 一樣判定這一精確平手，現已一致）。

**sfdp 引擎軌道——`241_0`（2026-10-23 從 A9 重新歸類為 A1）。**
<a id="a9-sfdp-fp-ties"></a> sfdp 的 xdot 引擎軌道（`parity-sfdp.json`，
原生 `dot -Ksfdp -Txdot`，±0.5）曾把 `241_0` 列在這裡，視為 CDT 共圓內切圓平手。
`fix(T28)` 以加了儀器的原生 sfdp 重新診斷了它：

- `241_0`——邊 1->2 上有 7 項繪製操作差異（`ptCount 8 vs 20`）。版面從第一個排斥力項開始漂移，此處 macOS libm 的 `pow(dist, 2)` 回傳的值比正確捨入低 1 ULP（最粗層級，第 22 次迭代；見版面配置保真度缺口下的宿主 libm `pow` 條目），自適應冷卻將其放大為刀刃上的位置，邊 1->2 在這些位置上的繞線方式不同。注入原生的 `pow` 值後，每一行追蹤輸出以及最終的 xdot 都完全一致。注入位置後所見的繞線殘留，一部分是注入的假象，另一部分是障礙物八邊形中 V8 的 `Math.sin(9π/8)`（在 arm64 上相差 1 ULP），移植版現在改用宿主 libm 的值（這項修正也使 circo 的 `241_0` 變為 conformant）。剩下的是 A1 漂移。

> **sfdp `42` 由 A9 重新分類為 A1-drift（graphviz 16.1 同步）。** 它先前被列在這裡，作為 CDT／libm 內切圓平手。該任務發現並非如此（[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)）：先前的通道翻轉是多重樣條通道幾何中移植版這一側的 FMA 錯誤移植，已由 `f66ac638`（`fix(neato): mirror fma contraction in multispline routing geometry`）修正；注入原生位置後，移植版現在精確重現原生的 xdot。其餘的殘留（節點偏移 0.06-0.65 pt）是迭代漂移，其種子是最粗層級上 Apple libm 的 `pow(dist, 2)` 與移植版的 ARM `pow` 之間的一處 1 ULP 不一致，並被更細的層級放大——A1（見 [A1](#a1-floating-point-determinism-force-directed-engines)）。

> **`2095` 由 A9 重新分類為 A1-drift（2026-07-22）。** 它先前被列在
> 這裡，作為「hypot 的同類」（名稱為空的
> 節點 `""->"4"` 的邊上有低於 0.7pt 的漂移）。該殘留是**測試工具的假象**：
> 歸因注入器的 `GVTS_POS` 正規表示式要求至少 1 個名稱字元，所以名為 `""` 的節點從未
> 被注入，並拖累了它的兩條相連邊。將注入器修正為可比對空名稱
> （`(.+)`→`(.*)`，`src/layout/neato/splines.ts`）後，sfdp `2095`
> 注入後殘留為 **0**——純粹是力導向漂移，由計算得出的 A1-drift
> 類別涵蓋，而不是繞線浮點平手。它的逐 id 接受已從
> `accepted-divergences-engines.json` 移除。（與下方 fdp `2095` 的發現相同。）

**新的對照實驗（2026-07-21）。** 一項原生與 V8 的 `hypot` 探測
（`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`）：編譯
系統的 C `hypot`，並與 Node 的 `Math.hypot` 在具代表性的
同層邊偏差輸入上比較，6 個中有 2 個出現 1 ULP 的差異（Δ 7.1e-15 與
5.7e-14）——這是翻轉細分次數的分割門檻刀口。
無法消除：沒有任何可攜的 hypot 能重現 Apple libm（同一邊界上
`arm-pow.ts` 的先例）。`sfdp.241_0` 曾在此類別下被接受，
自 T28 起屬於 A1 漂移（見上文）。`sfdp.42` **不**屬於此類別：它的登錄條目是 A1（`comparisons/sfdp-42.md`），而上方的探測並未解釋它。

**fdp** 的 xdot 引擎軌道（`parity-fdp.json`，原生 `dot -Kfdp -Txdot`，±0.5）
先前把同一張圖 `241_0` 顯示為屬於這個類別：注入參照程式精確的繞線前位置後，
一條邊（`0->1#0`，maxΔ 3.39pt）上仍殘留 11 項數值 `unfilled_bezier` 差異，
並被歸因於共圓內切圓平手。該歸因是錯誤的。`fix(T9): start swapped cdt faces at
the new diagonal as gts does`（2026-10-22）發現了移植版一側的誤移植：GTS 的
`swap_if_in_circle` 將它的兩個新面建構為 `gts_face_new(en, e5, e2)` 與
`gts_face_new(en, e3, e4)`（`cdt.c:509-511`），而 `gts_triangle_vertices` 依邊的
順序讀取一個面，因此原生版本將它們列為 (v3, v4, v2) 與 (v4, v3, v1)；移植版把
兩者都存成了旋轉一位的順序，多重樣條繞線器的 `triCenter` 即依該順序加總頂點。
順序修正後，fdp `241_0` 在每條軌道上都與原生版本一致（xdot 通過，json
conformant，plain 與 stderr 相同），其在 `accepted-divergences-engines.json` 與
`accepted-divergences-json.json` 中的條目已退場。相對地，fdp 的 `2095` 是 **A1-drift，而非 A9**：注入
那個名稱為空的單一節點（在歸因注入器修正為可比對
`""` 名稱的節點之後），其殘留塌縮為零——先前的「A9 尾巴」是
未被注入的空節點拖累了它相連的邊。sfdp `2095` 的接受是
同樣的盲點——使用修正後的注入器重新產生 sfdp 歸因（2026-07-22），
證實它同樣注入後為 0，其接受條目已移除（見上方
`2095 reclassified` 的說明）。

**sfdp `2168_3` — `poly_init` 中 Apple libm `sin` 的 1 ULP 差異（已關閉，不可約）。** **受影響：** sfdp `2168_3`（僅 stderr：移植版多輸出一則 `Pshortestpath` 警告；xdot 引擎軌道走訪通過，因為雙方都退回直線）。 **差異：** `shapes.c:2329` 計算 `temp = GAP / sin(gamma)`（移植版 `src/common/poly-sizing.ts:379`）；當 gamma = 1.0092081171617377 時，macOS libm 回傳 0.8464104077694533，V8 回傳正確捨入的 0.8464104077694532（1 ULP）。該差異以路由器點 10/18、y 28.391789367446776 對 …78 的形式進入 multispline 路由器（`neatosplines.c:428,444` → `multispline.c:598`），共圓梯形（點 9、10、15、16）隨後以另一條 Delaunay 對角線三角化，使邊 1 的走廊多邊形不同，`Pshortestpath` 在移植版的多邊形上失敗。 **接受理由：** 僅注入該 `sin` 值的對照實驗使 stderr、三角形、多邊形與 xdot 和原生一致（僅 `atan2` 不行）；sfdp 位置逐位元相等，incircle 謂詞、pathplan、`makeObstacle` 的 hypot 與輪廓環運算順序均已排除。要符合需要 Apple `sin` 的逐位元精確模型，其原始碼未公開，可移植程式碼無法重現（與 `arm-pow.ts` 先例同一邊界）。 **證據：** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md)，2026-10-20 T13 列。

---

### A10. 多米諾塊打包中的 V8 `Map` 大小上限（`2784`，五個以打包為基礎的引擎） {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**graphviz 16.1.3 中的狀態：沒有現行條目。** 16.1.3 的分頁變更
（[#358](https://github.com/knowvah/dot-engine/issues/358)，`lib/common/emit.c:init_job_pagination`）使 `2783` 與
`2784` 在 `dot` 調查中成為 structural match，因此它們離開了調查的 conformant 集合
與每個掃描，它們的登錄檔條目也已退役。該上限本身沒有變化，如果它們重新進入掃描，
仍然適用。本節其餘部分描述的是 graphviz 16.1.2。

**受影響：** `circo`、`twopi`、`neato`、`fdp` 與 `sfdp` 上的 `2784` 和 `2783`。移植版在全部五個引擎的 xdot、`json` 與 imagemap 掃描中擲出錯誤。在 `plain` 掃描中，原生參照程式本身無法在掃描 300 秒的預算內完成，所以這些列是參照程式錯誤（`sfdp` `plain-ext` 上的 `2783` 是例外：原生版完成，而移植版擲出錯誤）。原生版在這些輸入上需要 180 到 410 秒，所以機器負載較高時，`json` 或 imagemap 列也可能表現為參照程式錯誤。在 `dot`、`osage` 與 `patchwork` 上兩者都會通過。

`2783` 與 `2784` 形態相同，在 graphviz 16.1.2 中進入掃描。它的 15 個移植版錯誤列尚無登錄檔條目，所以儀表板把它們顯示為未被接受的移植版錯誤；`2784` 在 `twopi`、`neato`、`fdp` 與 `sfdp` 上的 `json` 列也是如此。

**發生了什麼。** `lib/pack/pack.c` 將一個元件佔用的儲存格記錄在一個 `PointSet` 中。對於 `2784`（一個高 3e16 pt 的單一節點，`splines="ortho"`），忠實的整數 `step`／擺放算術需要 2,011,656,764 個儲存格；原生 16.1.0 以 482 秒完成，常駐記憶體 67.3 GB（峰值 101 GB）。移植版的 `PointSet` 是一個 JavaScript `Map`，V8 將它限制在 2^24 個項目，所以它擲出 `Map maximum size exceeded`。

**為何接受。** 這是低於程式碼的執行階段上限，而不是邏輯缺口；原因是 `97fcccd8` 的忠實算術（在它之前，移植版算出的是一個很小的錯誤版面，從未觸及該上限）。接受的結果是擲出錯誤而不是 `diverged` 判定，所以 `accepted-divergences-engines.json`、`accepted-divergences-json.json` 與 `accepted-divergences-map.json` 中的條目宣告 `verdict: "port-error"` 並搭配 `errIncludes: "Map maximum size exceeded"`：只有當移植版錯誤帶有該訊息時，它們才接受它。`2784` 上的其他失敗會以未接受的故障呈現，而 `registry-staleness.test.ts` 會將該條目標記為過時。證據：[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md)。

### A11. 退化輸入下 GTS 的 Delaunay 面順序 — 不可約 {#a11-gts-delaunay-face-order-on-degenerate-input}

**受影響：** 輸入退化（點位於邊上、共圓網格）時經由 GTS 做三角剖分的版面配置（`lib/neatogen/delaunay.c`；16.1 的 oracle 連結 GTS 0.7.6）。

**有何不同。** 移植版依建立順序為 Delaunay 面編號，並依建立順序排列每個面的鄰接面（`neigh`）。原生 GTS 依 `GHashTable` 的順序為面編號：`closest_face` 走訪以指標為鍵的雜湊表，因此面 id 與鄰接順序取決於堆積位址，且每次執行都不同。因此，凡由面順序導出的結果都可能與某次特定的原生執行不同。

**為何接受。** 不存在確定性的目標。在同一個退化輸入上執行原生執行檔 60 次，即使關閉 ASLR 並設定 `MallocNanoZone=0`，仍得到 22 種不同輸出；這種波動是程式碼之下 oracle 自身的性質，而非移植缺陷。比較面時請依頂點集合，而不是依 id。證據：第 3 部分的 GTS 筆記（`.agent-notes/post-16-1-followups-3.md`，「GTS face vertex order and nondeterminism」）。

### A12. 詞法分析器錯誤沒有 `<stdin>: ` 前綴 {#a12-no-stdin-prefix-on-lexer-errors}

**受影響：** 詞法分析器（`aagerror`）向 stderr 回報的 DOT 語法錯誤。

**有何不同。** 讀取標準輸入的原生 `dot` CLI 會輸出 `<stdin>: syntax error in line N …`；移植版輸出相同訊息，但沒有 `<stdin>: ` 前綴。

**為何接受。** 僅當設定了 `InputFile` 時，`aagerror`（`lib/cgraph/scan.l:157`）才會加上 `InputFile: `。CLI 在讀取標準輸入時將其設為 `<stdin>`；移植版所對應的函式庫入口 `agmemread` 不設定它，也就不輸出前綴。移植版沒有 CLI，因此無可回報。stderr 探針在比較時會正規化該前綴。

### A13. 重播 `_background` 時被釋放的填色（svg） {#a13-freed-fill-in-the-background-replay}

**受影響：** svg 輸出：輸入含手寫的 `_background`（或圖的 `_draw_`），其第一個填色操作沒有自己的填色，且圖帶有漸層 `bgcolor`，例如 `bgcolor="red:blue"`。

**有何不同。** 原生在該操作上輸出 `fill=""`；移植版輸出漸層的第一個色標。xdot 解析為 RGBA，與移植版一致，因此只有 svg 不同。

**為何接受。** `emit_background` 釋放了 `clrs[0]`（`lib/common/emit.c:1518`），而 svg 的填色狀態仍指向它（`gvrender_resolve_color` 保留 `color->u.string = name`，`lib/gvc/gvrender.c:193`），所以原生輸出是已釋放的記憶體，而不是顏色；在測得的 8 次執行中 8 次都是 `fill=""`。移植版輸出 C 本意要輸出的顏色。語料庫中沒有輸入會走到這裡；`src/gvc/emit-xdot.test.ts` 固定了該行為。

### A14. 每對兄弟叢集一條輔助邊（`2475_1`，dot） {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**受影響：** `dot` 上的 `2475_1`，一個包含 5,711 個兄弟叢集的圖。在 V8 的預設堆積（參考主機上為 4,192 MB）下，移植版的渲染以 `JavaScript heap out of memory` 結束，因此 dot 調查只為這一個 id 提供較大的堆積（`test/corpus/survey.ts` 中的 `PORT_HEAP_MB`）。

**發生了什麼。** `separate_subclust`（`lib/dotgen/position.c:454`）會為每一對 `rank` 範圍重疊的兄弟叢集，在 x 座標的約束圖中加入一條輔助邊，而且它們全部維持已配置狀態，直到 `remove_aux_edges`。在 `2475_1` 中每一對都重疊：共 16,304,905 條邊。原生 16.1.0 每條邊約使用 423 B，常駐記憶體峰值為 8.41 GB。移植版以相同的順序建立相同的邊（`separateSubclust`，`src/layout/dot/position-cluster.ts`）。

**為何接受。** 這種成長是 C 演算法本身的，與兄弟叢集數量的平方成正比，而光是原生程式的峰值就是 V8 預設堆積的兩倍。移植版自身的部分已經消除：一條輔助邊原本要 995 B，因為每條邊還帶有兩個 `Port` 物件和一個空的屬性 `Map`；現在是 458 B。表中 `cN` 是 `2475_1` 的前 N 個叢集，每個儲存格列出常駐記憶體峰值和執行時間。

| 輸入 | 叢集對 | 原生 16.1.0 | 修正前的移植版 | 移植版 |
|---|---:|---|---|---|
| c400 | 79,800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319,600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1,279,200 | 844 MB, 35 s | 2,424 MB, 131 s | 1,621 MB, 131 s |
| `2475_1` | 16,304,905 | 8.41 GB, 1,412 s | `JavaScript heap out of memory` | 10.15 GB, 4,197 s, `conformant` |

證據：[issue #145](https://github.com/knowvah/dot-engine/issues/145)。

### A15. svg 的 `fill=` 和 `stroke=` 中被跳脫的顏色字串 {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**受影響：** svg 輸出：顏色清單的第一項是已知顏色名稱，後面的項含有 `"`、`&`、`<` 或 `>`，出現在點節點的填色或箭頭的填色上，例如 `fillcolor="red:\" onclick=\"x"`。

**有何不同。** 對 svg 而言，已知顏色名稱會保留整個清單字串，原生把它原樣寫入屬性（`svg_print_paint`，`plugin/core/gvrender_core_svg.c:126`），於是 `"` 結束了該屬性，`onclick="x"` 成為獨立的屬性：`<ellipse fill="red:" onclick="x" …>`。移植版對該字串做 XML 跳脫：`<ellipse fill="red:&quot; onclick=&quot;x" …>`。文字填色（`svg_textspan`）以同樣方式跳脫。不含這四個字元的顏色字串，按位元組與原生寫出的完全一致。

**為何接受。** 這是一項安全修復，由維護者裁定（#319，2026-12-11）做出，取代了「只有已攜帶的上游修復才可改變移植版行為」的 ADR-0003 規則：原生的輸出會讓不受信任的 DOT 向 SVG 新增屬性，例如事件處理常式。上游 issue：https://gitlab.com/knowvah/graphviz/-/work_items/20。`src/render/svg-color-sink.test.ts` 固定了探針 `plans/issue-319-render-audit/harness/probes/review/color-sink.gv` 的跳脫後輸出。

---

## 待處理的 16.1.1 移植 {#pending-16-1-1-ports}

參照程式已從 graphviz 16.1.0 遷移到 16.1.1（[ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)）。下面每一項上游變更都會讓一些 id 偏離移植版，而移植版在這些地方仍遵循 16.1.0，直到該變更被移植。計數來自重新建立基線時的分類（`plans/graphviz-16-1-1-rebaseline/classification/`），該分類把兩個參照程式之間每一處判定變化都追溯到了原因。這些不是已接受的差異：每一項都是其 issue 上尚未完成的工作。

| issue | 上游變更 | 在 16.1.1 中發生變動的 id | 引擎 |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` 會跳過傳入平邊受限制的 rank | 34 個調查 id 從 conformant 變為 diverged（23 個）或 structural-match（11 個），其中包括 `2368` 和 `2592`；`2854_1` 和 `2855` 在原生版本中不再卡住，現在是 conformant。Golden：`dot-newrank-cluster-ranksame`、`dot-pack-flat-label` 以及 10 個 `pt-issue-*` 夾具（`test/golden/known-failing.json`） | `dot`; 這 34 個 id 也會退出所有採用調查中 conformant id 的引擎走訪 |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | 來自 libc `rand()` 的 ortho 線段排列 | 6: circo `1658` (現在是預言機錯誤), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` 在主體的節點之後依建立順序寫出邊 | 2: `1514`, `1581` | `-Tdot`, `-Txdot` 輸出 |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | 輔助邊過長時讓版面失敗 | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` 為 abomination rank 統計帶標籤的非相鄰 `other` 邊 | 1: `2723` (原生版本在 16.1.0 中當機；現在以結束碼 1 結束並產生 SVG，移植版尚未產生) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | 拒絕所有方框都已退化的路徑 | 1: `2778` (與 `2723` 模式相同) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | 未記載的 `compact` 屬性被移除 | 沒有語料庫 id; Golden `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | 16.1.1 其餘的行為變更 | 語料庫和 golden 中均沒有 | — |

觸及每項變更的輸入記錄在 [#148](https://github.com/knowvah/dot-engine/issues/148) 中。

**graphviz 16.1.2 中的狀態：** 此表中的每個 issue 都已關閉，其變更均已移植。該表作為歷史保留。
#158 的 34 個 id、#160 的 4 個、`2783`（#164）以及 16.1.1 新增的 14 個輸入在 `dot` 上再次為 conformant，並已回到每個掃描中。

## 待處理的 16.1.2 移植 {#pending-16-1-2-ports}

參照程式已從 graphviz 16.1.1 遷移到 16.1.2（[ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)）。重新建立基線時的分類（`plans/graphviz-16-1-2-rebaseline/classification/`）把每個發生變化的結果都追溯到了原因。只有兩項上游變更會改變語料庫結果：下一節描述的轉譯略過，以及下面的 `mapc` 變更。這些不是已接受的差異：每一項都是其 issue 上尚未完成的工作。

| issue | 上游變更 | 在 16.1.2 中發生變動的 id | 引擎 |
|---|---|---|---|
| [#303](https://github.com/knowvah/dot-engine/issues/303) | `mapc` 用 `is_a_cluster` 判斷子圖是否為 cluster，而不是依 `cluster` 名稱前綴 | 1: `2717`。原生版在 16.1.1 當機，在 16.1.2 能轉譯；移植版仍會多加一個節點 `domestic_cats`，並在 xdot、`json` 與 `plain` 掃描中 diverged（imagemap 為 conformant） | `fdp` |
| [#299](https://github.com/knowvah/dot-engine/issues/299) | 版面回報錯誤時，`dot` 略過轉譯 | 34 個調查 id、5 個引擎 id 與 3 個 golden：請見 [16.1.2 轉譯略過](#render-skip-16-1-2) | 全部 |
| [#300](https://github.com/knowvah/dot-engine/issues/300) | `flat_edges` 在 `other` 掃描中略過自環 | 已掃描語料庫中沒有 | `dot` |
| [#301](https://github.com/knowvah/dot-engine/issues/301) | 節點沒有入邊或出邊時，`conc_slope` 退回 | 已掃描語料庫中沒有 | `dot` |
| [#302](https://github.com/knowvah/dot-engine/issues/302) | 找不到分割點時，`reallyroutespline` 失敗 | 已掃描語料庫中沒有（被隔離的輸入 `2746` 在原生版中不再當機；它現在是一項轉譯略過） | 全部 |

16.1.2 新增的七個輸入（`2745`、`2760`、`2762`、`2762_1`、`2764`、`2764_1`、`2870_3`）作為 `pending-input` 被隔離，在 [#298](https://github.com/knowvah/dot-engine/issues/298) 接納它們之前不會被掃描。

**graphviz 16.1.3 中的狀態：** [#298](https://github.com/knowvah/dot-engine/issues/298)、[#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
與 [#314](https://github.com/knowvah/dot-engine/issues/314) 已關閉並已移植，[#299](https://github.com/knowvah/dot-engine/issues/299) 則以未移植關閉
（轉譯略過，見下一節）。

## 16.1.3 移植 {#pending-16-1-3-ports}

參照程式已從 graphviz 16.1.2 遷移到 16.1.3
（[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)）。
重新建立基線時的分類
（`plans/graphviz-16-1-3-rebaseline/classification/`）把每個發生變化的結果都追溯到了原因：
16.1.3 的一項變更、main 上的一次移植提交、一個過時的登錄檔，
或原生版的波動。兩項上游變更會改變語料庫結果。兩者都不是已接受的差異；
每一項都是其 issue 上尚未完成的工作，由
[#363](https://github.com/knowvah/dot-engine/issues/363) 追蹤。

| issue | 上游變更 | 在 16.1.3 中發生變動的 id | 引擎 |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` 與 `init_job_pagination` 飽和（`f9c0849b3`、`9602a6669`） | 2: `2783` 與 `2784`，在 `dot` 調查中 conformant → structural-match。兩者都離開每個掃描（56 列） | `dot`；每個引擎掃描都失去它們 |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp 的 `deriveGraph` 與 `genPorts` 依 `ND_id` 為節點排序（`eb0eda57c`，upstream 2879） | 7 個 id 上的 10 列，在 16.1.2 中全部為 oracle-nondeterministic，現在為確定。`1652`、`2108`、`2371` 與 `2475_2` 通過；`2475_1` 因求解器漂移而有差異；在 `json` 上，`share-b124` 為 conformant，`tree-doc-infosrc-plugins` 為已接受。移植版已像 16.1.3 一樣依建立順序排序 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359)、[#360](https://github.com/knowvah/dot-engine/issues/360)、[#361](https://github.com/knowvah/dot-engine/issues/361)、[#365](https://github.com/knowvah/dot-engine/issues/365) | `basic_merge` 權重飽和；`_background` 文字操作；`parseString` 跳脫反斜線；`pack` 把 `sortv` 讀作無號數 | 語料庫掃描與 golden 中都沒有 | `dot`；xdot；xdot；`pack` |

Graphviz 16.1.3 新增七個輸入。在 [#357](https://github.com/knowvah/dot-engine/issues/357) 接納它們之前，
它們作為 `pending-input` 被隔離。

## 16.1.2 轉譯略過（待 #299） {#render-skip-16-1-2}

Graphviz 16.1.3 保留了這項略過。

自 graphviz 16.1.2 起，版面回報錯誤時 `dot` 命令不再轉譯（上游提交 `19b33b581`，`cmd/dot/dot.c:main`）：它以結束碼 1 結束，且不寫出任何內容。Graphviz 16.1.1 同樣以 1 結束，但會寫出版面做到一半的文件。移植版仍像 16.1.1 那樣轉譯這些輸入。
移植版是否跟進由 [#299](https://github.com/knowvah/dot-engine/issues/299) 決定，它在等待維護者裁決；在此之前，函式庫中不會為此改動任何內容。

沒有原生文件就無從比較，所以下面每一列都是參照程式錯誤，不是差異，也不是已接受的差異。

**`dot` 調查，34 個 id**（除 `2781` 與 `2781_1` 是 structural-match 外，它們在 16.1.1 中全部為 conformant），依版面回報的第一個錯誤分組：

| 第一個錯誤 | id |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1328`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470`, `graphs-structs` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `install_in_rank` | `1581` |
| `rebuild_vlists: lead is null for rank 1` | `2825` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2`，以及 `1879`, `2619`, `2821_0`, `2821_1`, `2821_2` |

最後五個（`1879` 到 `2821_2`）失敗僅僅是因為掃描從儲存庫根目錄執行原生版，而它們的標籤所指的影像檔在那裡找不到（[#314](https://github.com/knowvah/dot-engine/issues/314)）；從它們自己的目錄執行時，兩個 graphviz 版本都能轉譯它們。在 16.1.3 重新執行的調查發現這五個全部為 conformant，它們已回到每個掃描中。

**其他所有掃描。** `-Tdot`、xdot、`json`、imagemap 與 `plain` 掃描，以及全部七個引擎掃描，都從調查的 conformant 集合中取 id，所以其中屬於該集合的 18 個 id 不再在任何引擎或格式上被掃描：`1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1879`, `1939`, `2470`, `2471`, `2516`, `2619`, `2619_1`, `2619_2`, `2796`, `2825` 與 `graphs-structs`。它們在各引擎登錄檔中的已接受條目已退役。其中大多數在其他引擎上仍能原生轉譯（126 個 id 與引擎的組合中有 89 個），所以引擎失去了本可保留的涵蓋範圍。

**引擎自身，5 個 id**（xdot、`json`、imagemap 與 `plain` 列，在 16.1.1 中全部通過）：

| 引擎 | id | 錯誤 |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters`（移植版尚未輸出這一條，[#256](https://github.com/knowvah/dot-engine/issues/256)） |

參照程式錯誤登錄檔把這五個標為 `native-crash`，因為分類器對「每次嘗試都失敗」沒有別的類別；原生版以 1 結束且沒有輸出，並不當機。

**Golden，3 個：** `pt-issue-31-inline`、`pt-issue-31-rubebe` 與 `pt-issue-31-zuduxu` 保留其 graphviz 16.1.1 的參考，因為 16.1.2 與 16.1.3 都沒有寫出任何內容（`test/golden/inputs/PROVENANCE.md`）。

## 持續追蹤的長尾（`dot` 屬性與邊界案例） {#tracked-long-tail-dot-attribute-edge-case}

在**預設值**下，`dot` 引擎在黃金語料庫上以嚴格的決定性容許誤差與 C 二進位檔相符
（`conformant` 判定；見最上方的說明）。其餘的差異是**屬性與邊界案例的長尾**
——這向來是任何 Graphviz 移植中最困難的部分。與上述已接受的差異不同，這些*將會*被補上；
它們連同計數，即時追蹤於
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)：

| 類別 | 差異之處 |
|---|---|
| **path-structure** | 特定配置下的邊樣條繞線（例如某些同層邊與密集通道的案例）。 |
| **element-count** | 某項功能在特定圖中輸出的 SVG 元素比 C 多或少。 |
| **color-stroke** | 特定樣式屬性的描邊／填色輸出差異。 |
| **parser-gap** | 少數解析器尚未完全接受的 DOT 輸入。 |

如果您的圖只使用常見屬性與 `dot` 引擎，您幾乎可以確定是走在決定性容許誤差的相符路徑上。若版面配置看起來不對，請在 `PARITY-dot.md` 中查找
該輸入類別——它很可能是一個已追蹤的項目，並有以參照程式為基準的修正任務，
而不是未知的問題。

> **關於由標籤驅動案例的說明。** 文字量測類別（A2）已結案——
> 目前沒有任何 `dot` 圖在該類別下被接受。今天處於
> structural-match 的圖是已追蹤的缺口，而不是字型度量差異。

### `concentrate=true` 時相對邊的箭頭 {#concentrate-true-opposing-edge-arrowheads}

當 `concentrate=true` 將一對反向平行邊（`A->B; B->A`）合併為一條
保留下來的邊時，該邊必須在**兩端**都畫出箭頭。這現在已被
移植（`arrow_flags` 的 `conc_opp_flag` 分支；見
`src/common/splines-clip.ts:arrowFlags`），因此 `graphs-b135`、`167` 與 `2087`
已相符（缺少箭頭的 `element-count` 差異，以及其未裁剪樣條
`@d` 的副作用都已消失）。

有些 concentrate 圖**仍保有一個獨立、既有的殘留**，是箭頭
修正**並未**處理的——它是節點 **x 座標**位置
差異（x 網路單純形／羅盤連接埠），而不是箭頭缺陷：

- **`graphs-b15`、`graphs-b69`**——大型 record／叢集「電梯」圖。
  Concentrate 啟動並正確合併；殘留是約 1pt 的節點 x 差異，
  被放大為 `element-count`／樣條 `@d` 的差異。箭頭
  輸出本身現在是正確的（b69 取回了它缺少的箭頭多邊形）。x 座標根本原因請見
  `b69-concentrate-undermerge` 代理筆記。
- **`1453`**——仍因頂層的 `element-count` 原因而有差異，與
  conc_opp_flag 箭頭無關。
- **`2825`**——在這次箭頭修正時，因頂層的
  `element-count` 原因而有差異，與 conc_opp_flag 無關（那裡不會
  觸發相對邊對的合併）；此後已由 fix-2825-rebuild-vlists 任務結案，
  見上方 A4。

這些是已追蹤的 x 座標／結構性項目，**不是**箭頭錯誤。

### 2.0 保真度任務遺留的版面配置保真度缺口（neato、sfdp、fdp、twopi、circo） {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

2.0 保真度任務使未移植的屬性值明確地失敗（見
[錯誤與例外](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)
中的 `UNSUPPORTED_FEATURE` 表）。
它留下了下列項目，記錄於 `plans/v2-fidelity/decision-journal.md`。

**明確失敗，未移植。** 在 neato、twopi、circo 與 sfdp 中，節點重疊時的 `overlap=voronoi` 仍會擲出
`UNSUPPORTED_FEATURE`：Voronoi 調整器本身（`vAdjust` 的演算法）尚未移植。
用來決定是否擲出的重疊測試則是 C 自己的（對 `poly.c` 節點多邊形的 `countOverlap`）。

**已知缺口，仍為靜默。** 移植版轉譯這些情況時不會報錯，
但與原生 Graphviz 不同。由 `v2-silent-gaps` 任務找出
（`plans/v2-silent-gaps/decision-journal.md`）；不是已接受的差異。

- **`getAdjustMode` 的「Unrecognized overlap value」警告不會被輸出。**
- **旋轉多邊形的頂點，在最後幾個位元上可能與原生不同
  （無法消除：宿主數學函式庫）。** `poly_init` 以
  `atan2`、`hypot`、`sin` 與 `cos` 決定每個頂點的方向。在位元相同的輸入下，macOS libm 與
  V8 傳回不同的最後幾個位元（例如 `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`：libm 為 `…21d1`，V8 為 `…21d2`；下一個頂點的 `hypot`：
  libm 為 `…fffd`，V8 為 `…fffe`），所以 `orientation=20` 的方框，其頂點 y 在移植版中為
  `-18`，原生則為 `-17.999999999999996`。原生 Graphviz 本身
  會隨平台的 libm 而變，而瀏覽器無法呼叫它。移植版自己的
  算術與 C 一致（`RADIANS` 順序已固定；1664 個抽樣頂點
  座標中有 776 個位元相同，其餘僅透過 libm 而有差異）。影響：
  剛好相切的 `polyOverlap` 判定可能翻轉；使用原生頂點時，每個
  判定都相符。
- **sfdp 在 macOS 上可能與原生不同（無法消除：宿主 libm 的 `pow`）。**
  以插樁的原生 sfdp 診斷：位置保持位元相同，
  直到某一個斥力項 `pow(dist, 1 - p)`（`spring_electrical.c`，
  `p = -1`，所以是 `pow(x, 2)`）從 macOS libm 傳回比 `x*x` 小 1 ulp 的值
  （`pow(1.4116727416983157, 2)`：libm 為 `1.9928198986540394`，正確捨入的結果為
  `…396`；在 16201 個抽樣 `v` 中，有 20 個的 macOS `pow(v, 2) != v*v`）。這改變了
  迭代的 `Fnorm` 的最後一位元；sfdp 的自適應冷卻將它放大
  為不同的（通常是鏡像的）版面配置。移植版的 `armPow` 是 ARM 的
  optimized-routines `pow`（glibc ≥ 2.28），也就是 Linux 版 Graphviz 所計算的；
  macOS 參照程式才是特例。已排除：種子（明確的 `start=` 值
  相符）、`pcp_rotate`（相同輸入得到相同輸出）、位置與
  吸引項（位元相同）。範例：在預設種子下的單一三角形 `a--b; a--c; b--c`。
- **fdp 可能因宿主 libm 的 `cos`/`sin` 而與原生不同。** fdp 遵循 15.0.0 之後的 Graphviz（hypot 距離斥力、`Mlimit`），並逐位元重現宿主 libm 的 `hypot`（`src/common/libm-hypot.ts`，在 40 萬個樣本上 0 不符）。叢集連接埠位置（`layout.c:getEdgeList`、`tlayout.c:initPositions`）的 `atan2` 以正確捨入計算（`src/common/libm-atan2.ts`，在 10 萬個樣本上 0 偏差），除了 macOS 本身未正確捨入的少數輸入外（約占隨機輸入的 0.4%；`windows-KW91` 與 `share-b106` 各遇到一個），都與 macOS libm 一致。dot 的 `conc_slope`（`splines.c`，在 `concentrate=true` 下；移植版中為 `concSlope`）自 [#370](https://github.com/knowvah/dot-engine/issues/370) 起對其四次 `atan2` 呼叫使用同一模型；其餘所有 `atan2` 呼叫都使用 `Math.atan2`。連接埠擺放處的 `cos`/`sin`（`T_Wd * cos(alpha)`）不做建模（#209 的裁定），因此該處 macOS libm 與 V8 的 `Math.cos`/`Math.sin` 之間 1 ulp 的差距仍會移動版面：macOS 的 `cos(-2.3840764867756761)` 與 V8 的值相差 1 ulp，fdp 的力迴圈將它放大到約 3 英寸。黃金輸入 `parallel-cluster-ldbxtried` 以及語料列 `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` 與 `tree-doc-dotguide-compound`（一個叢集的 `bb` 偏差 1.6e-14）僅因此而不同：注入 macOS 的值後即與原生一致（graphviz 16.1.3）。
- **移植版所定義的原生當機。** 原生 Graphviz 在 neato 的 `mode=KK` 搭配 `model=mds` 且邊帶有 `len` 時，幾乎每次執行都以結束碼 139 結束（約 1500 次中僅 1 次存活；`mds_model` 以從 1 開始的序號索引 `GD_dist`：堆積溢位）。移植版會捨棄超出範圍的儲存格，其結果與那次存活的執行在 0.01 容差內一致。`circuit_model` 以從 1 開始的 `AGSEQ` 索引（`circuit.c:46`），因此其矩陣的第 0 列從不被寫入，無論圖是否連通，該矩陣在每個圖上都是奇異的：原生 `mode=KK` 搭配 `model=circuit` 從不產生 circuit 版面配置。行程存活時，會輸出 `Warning: graph <name> is disconnected. Hence, the circuit model` 並退回最短路徑；同一個缺陷在最後建立的節點帶有邊時會讀越列指標陣列，所以原生通常以 139 結束（在探測圖上約 4 次中有 3 次）。移植版一律走存活路徑：先輸出該警告，再使用最短路徑，無論圖是否連通。使用 `pack=true` 時，原生每次執行都當機（兩個圖上各超過 3000 次，存活 0 次）；依決定，移植版以自己的名稱（`_neato_cc0`、`_neato_cc1`、...）逐個連通分量發出警告，使用最短路徑並打包。這個組合沒有原生輸出；版面配置與同一個圖的原生 `model=shortpath` 相同。
- **VPSC 的並列次序依循建立順序，而非堆積位址。** 原生 `IncVPSC::splitBlocks` 一邊對依堆積位址排序的 `std::set<Block*>` 插入，一邊走訪它，而 `CmpNodePos` 以位址決定位置並列，因此 `overlap=vpsc|ipsep` 與帶限制的 `mode=ipsep` 的原生輸出在位置並列時每次執行都可能不同（一個案例在 300 次執行中得到 21 種不同結果）。移植版依建立順序排列並列項，並一律走訪新區塊，因此其輸出是確定的。掃描事件的並列項依循 libc++：移植版包含其 `std::sort` 的移植，因此並列次序與原生一致。在已檢查的並列案例中，它與某次抽樣的原生執行一致。先前與 29 個抽樣的原生結果均不一致的 40 節點案例（`dir1 n40`）已得到解釋：在 332 次原生執行中，預言機的 `libvpsc.a` 給出 17 種不同輸出，而僅依建立索引排序 `Blocks` 的原生副本在 332 次中只給出 1 種輸出，移植版與它逐位元相同。在該案例中，區塊的位址順序就是全部差異；這項結論僅在 `dir1 n40` 上測得（後續事項 110）。

### `dim`、`dimen` 和 `z`（neato、sfdp） {#dim-dimen-and-z-neato-sfdp}

neato 和 sfdp 在每種模式下都以 `dim` 個維度佈局，上限為 C 的 `MAXDIM`（10）。單獨設定 `dim=3` 會以 3-D 佈局，但只輸出 2 個座標；單獨設定 `dimen=3` 會把 `dim` 設為 3 並輸出 3 個；`dim=11 dimen=11` 輸出 10 個。z 座標只能透過 `pos` 和 `z` 屬性取得，`getLayout` 保持不變。fdp、circo、twopi、osage 和 patchwork 仍是 2-D，這是 C 所強制的。超過 2-D 的 `mode=hier` 透過已移植的 `opt_smart_init`（`constrained_majorization.c:95`，`stress.c:874`）從 (`dim`-1) 維佈局開始；沒有有向邊或沒有階層的 `mode=hier` 圖現在會渲染，而不是擲出錯誤。`mode=major start=self` 仍會擲出錯誤。渲染器的 `GVRENDER_DOES_Z` 分支（`lib/common/emit.c:1660,2734`）沒有移植：它需要一個繪製 z 的裝置，而這裡沒有任何裝置這樣做。

### 原生當機與堆積位址造成的差異（第 10 部分） {#native-crashes-and-heap-address-variation-part-10}

每一項都說明原生做什麼、移植版做什麼。

- **兩個節點上的 `mode=hier dim=4`。** 原生寫入越過 `directions`（`lib/neatogen/stress.c:514`），在某些執行中中止（結束碼 133，16 次中 5 次）。移植版會渲染。
- **`len=0.001` 的 `mode=hier dim=3`。** 原生被訊號終止：19 個節點時 8 次中 3 次（SIGBUS），27 個節點時 8 次中 8 次（SIGBUS、SIGSEGV、SIGTRAP）。堆疊為 `stress_majorization_kD_mkernel` 之下的 `mfm_alloc`，顯示堆積損毀；確切位置未被證明。移植版會渲染，而在原生倖存的情況下（19 個節點，8 次中 5 次）兩者逐位元組相同。
- **同一個圖上 fdp 的第二次佈局在原生中隨堆積位址變化。** `deriveGraph` 和 `genPorts` 比較節點指標（`lib/fdpgen/layout.c:466,501,637`）。各 12 次原生執行中，`graphs-fdp` 以 `plain` 輸出的第 2 次渲染落入 2 個類別（1 次和 11 次），`1581` 以 `dot` 輸出落入 2 個類別（8 次和 4 次）；移植版與 `plain` 的 1 次類別逐位元組相同，與 `dot` 的 4 次類別相差在 5e-13 以內。把這三處比較改為以 `ND_id` 為準後重新建置的原生版本，8 次中 8 次重複，並且在 `plain` 上與移植版逐位元組相同。一項僅屬於移植版的選擇：原生的 `attach_attrs` 以 `undoClusterEdges` 結束（`lib/common/output.c:403-404`）。移植版的 `json` 和 `json0` 寫出器像 C 一樣在寫出前撤銷代理；其 `dot` 和 `xdot` 寫出器讀取 `__0:` 代理，因此對它們而言，撤銷發生在下一次佈局，而不是渲染時。
- **子圖上的 neato。** 原生在對所測試的那一個圖的兩個子圖（一般子圖和叢集）進行佈局時，都以 139 結束。移植版回傳輸出。
- **不含數字的 `sep` 或 `esep`。** 對於空值、空白或單獨的 `+`，`sscanf` 回傳 EOF，而 `parseFactor`（`lib/neatogen/adjust.c:1019`）把它當作成功：原生程式帶著兩個未初始化的數繼續執行。移植版不從該屬性讀取邊距，因此採用預設邊距。

### 第 11 部分的結果

- **`xdot` 與 `dot` 輸出中的長字串（已關閉）。** 原生在 128 欄後，或在根圖的 `linelength` 為 0 或不小於 60 時在該欄後，用行尾反斜線換行帶引號的值（`lib/cgraph/write.c:160-195,670-677`）。移植版現在以同樣方式換行 `_draw_` 系列字串，與原生逐位元組一致。
- **帶有指向 cluster 的邊的 fdp `json` 和 `json0`（已關閉）。** 原生在寫出 json 前撤銷 cluster 邊代理（`lib/common/output.c:403`）；移植版曾輸出 `__0:` 代理，現在先將其撤銷。原生 fdp 16.1.1 在 `2717` 上於所有格式下都以 139 結束；16.1.2 能轉譯它，自 [#303](https://github.com/knowvah/dot-engine/issues/303) 起，移植版的 `json` 等於原生的多數版面（原生的 `2717` 在 16.1.2 中會在兩種版面之間變化；16.1.3 只給出這一種）。
- **二維 `mode=sgd`（已接受，A1）。** 移植版以 `src/common/libm-hypot.ts` 為 `lib/neatogen/sgd.c:223` 處的 macOS libm `hypot` 建模。佈局與原生的差異仍出自 `exp`（`sgd.c:216`）的最後一位，在所測圖上至多 0.01 點。不計畫為 macOS 的 `exp` 建模（#133，PR 119）。當某一項的兩個節點重合時，佈局與原生一樣為 NaN（[#208](https://github.com/knowvah/dot-engine/issues/208)；見 [A6b](#a6b-degenerate-nan-layout)）。
- **先於根圖渲染的子圖，fdp 和 osage（已關閉）。** 原生輸出已儲存的屬性值（後一次渲染會保留先前渲染的 `_draw_`、`_ldraw_` 和 `xdotversion`），按 C 的 printf 輸出 `inf` 和 `nan`，並將每條邊的樣條框與頁面裁剪區域比對（`edge_in_box`，`lib/common/emit.c:2692`）。移植版現在三者都做到了，並與原生一致，僅有一個 cluster 邊界框數值處於 fdp 自身的漂移中（1.6e-11 對 -3.3e-11）。原生 fdp 自身也會隨堆積位址變化（`lib/fdpgen/layout.c:466,501,637`），包括 `graphs-fdp` 的首次渲染，因此比較使用去掉這些比較的原生版本。附帶效果是，`1581` 的 svg 為帶標籤的自環增加了兩個空的 `<g id="edgeN">` 群組，與原生相同。

---

## 刻意不移植（非目標） {#intentionally-not-ported-non-goals}

這些是刻意的範圍邊界，不是錯誤。本函式庫的目標是 **SVG**
（加上 `json`／`xdot`／`dot`／`plain`／imagemap 這些中介文字格式）。

- **其他輸出格式。** 點陣圖（PNG/JPG/GIF/WebP/BMP）、PostScript/PDF/EPS，
  以及 GUI／互動式後端都不在範圍內。若需要點陣圖，請使用 SVG 輸出，並在
  下游轉換。
- **SVG 的 `page=` 分頁。** 原生 `dot` 同樣不會對 SVG 分頁（
  SVG 裝置不設定分頁旗標），所以 `page=` 在這條路徑上於兩個
  實作中都是空操作——在此記載，只是因為這是常見的
  困惑點。
- **`gvpr`**（圖處理腳本語言）——不在範圍內。
- **C++ 便利包裝層**（`cgraph++`、`gvc++`）——C API 優先
  移植；若有需要，慣用 TypeScript 風格的便利層將會是
  獨立的套件。
- **瀏覽器文字量測中的 `fontnames=svg|ps`。** 在瀏覽器中，
  canvas 量測器是以 PostScript 別名的
  `fontnames=native` 字型族清單建立字型（`Times-Roman` → `Times, serif`），也就是
  SVG 輸出器預設轉譯所用的字型。`TextMeasurer` 不攜帶圖的
  上下文，所以設定了 `fontnames=svg` 或 `fontnames=ps` 的圖，會
  依原生清單量測，而 SVG 卻寫出 svg/ps 的字型族名稱。CSS 未定義的
  別名字重（`book`、`demi`、`light`、`medium`、`roman`）
  與 C 一樣原樣輸出；瀏覽器會忽略它們並以一般
  字重轉譯，而量測器也以一般字重量測以求一致。Node 的輸出
  不受影響（它從不使用 canvas 量測器）。
- **多圖輸入與空輸入的 `NULL`。** `parse` 與 `renderSvg` 讀取單一 DOT 字串的方式與 cgraph 的 `agmemread` 相同。
  在第一個圖的右大括號之後，`endgraph`（`lib/cgraph/grammar.y`）呼叫 `aglexeof`（`lib/cgraph/scan.l`），
  後者會回推一個檔案結尾記號，因此該大括號之後的任何內容都不會被詞法分析：
  尾隨文字、未終止的字串或註解以及後續的圖都會被忽略，既不報錯也不警告。
  `dot` CLI 則會再次呼叫 `agread` 並轉譯檔案中的每個圖，所以含兩個圖的檔案在那裡得到兩份 SVG 文件，在這裡只得到一份
  （在多圖語料檔 `1845`、`2835` 與 `graphs-multi` 上，移植版的轉譯結果與 CLI 的第一份文件一致，這些檔案仍處於隔離狀態）。
  要轉譯多個圖，請拆分原始碼，對每個圖各呼叫一次 `renderSvg`。
  對於空輸入或僅含註解的輸入，`agmemread` 傳回 `NULL`，CLI 不輸出任何內容；
  `parse` 則改為傳回一個空的無向圖，`renderSvg` 會轉譯它，因為 API 每次呼叫傳回一個 `Graph` 與一個 SVG。
- **僅限原生的機制**以瀏覽器安全的等價物取代：動態
  外掛載入（`dlopen`）以靜態的引擎／轉譯器註冊取代；
  檔案系統讀取（字型、圖片、設定）以呼叫端提供的
  回呼取代（例如 `setImageSizer`）。行為保持不變；機制不同。

- **影像類型與 `imagepath` 警告。** 僅透過 `setImageSizer` 得知的影像（沒有 resolver 位元組）沒有類型，因此不輸出 `No loadimage plugin` 警告；原生總是讀取檔案，因此總是知道類型。`GV_FILE_PATH` 與 `SERVER_NAME` 不會被採納，也從不向主機詢問 `imagepath` 的 `<dir>/<name>` 名稱。

---

## 回報差異 {#reporting-a-divergence}

如果您發現輸出與 C 不同，而它**不是**上述已接受的差異、
不在 `PARITY-dot.md` 中，也不是非目標，那就是值得回報的錯誤——C
原始碼就是規格，未列出的差異會被視為缺陷，而不是被
接受的行為。
