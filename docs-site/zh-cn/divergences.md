---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# 与 C 版 Graphviz 的已知差异 {#known-divergences-from-c-graphviz}

@knowvah/dot-engine 力求与权威的 C 实现保持尽可能高的一致度。C 源代码就是规范；未列出的差异一律视为缺陷，而不是被接受的行为。

> **此处“匹配”的含义。** 语料库对齐度判定中名为 `conformant` 的结果，是一个**严格的确定性容差**，*而不是*逐字节相同的 SVG：数值坐标和路径必须在 **±0.01** 以内一致，所有非数值内容（标签、颜色、文本）必须完全相等（`compareSvg(…, 'deterministic')`）。在本文档中，“匹配”和“一致”都指这一容差判定。完整定义：
> [一致性](./conformance.md)。

当输出*确实*不同时，恰好属于以下四类之一：

1. **已接受的差值** — 我们已经调查过、弄清了根本原因，并且**有意选择不使其一致**的差异。每一项都有界限、有特征描述，并在下文给出理由。它们不是缺陷，除非有明确且另行界定范围的理由，否则不会被“修复”。
2. **已跟踪的长尾** — 已知*将会*弥补的差距，每一项都有以参照程序为准的修复方案。它们及其实时计数记录在
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md) 中。
3. **非目标** — 有意设定的范围边界（我们从一开始就不打算复现的格式和机制）。
4. **携带的上游修复（U 系列）** — 参照程序中的一个上游缺陷，我们已将其修复并作为 graphviz 合并请求提交。参照程序构建以补丁形式携带该修复，因此移植版与参照程序一致。参见[携带的上游修复](#u-series)。

权威的、持续更新的记录是
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
（与原生 `dot` 对比的逐输入对齐度仪表板）和
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
（算法层面的移植状态清单）。

哪些图属于*已接受*（下文第 1 类）的**机器可读**权威来源是
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json)。
工具链在生成报告时会将其合并：`PARITY-dot.md` 把**已接受的差值**与**已跟踪的**待办项区分开，规则门禁的允许列表也来自它。下面的叙述性章节解释每一个条目（A1 仍然有效；A2、A3、A6b 和 A8 已关闭，仅作为历史保留；自 graphviz 16.1.3 把它的 id 移出扫描起，A10 已没有有效条目，仅作为历史保留）。两项 CI 测试防止这份列表悄无声息地过时：`accepted-divergences.test.ts` 强制要求每个已接受的图仍然存在差异，而 `registry-staleness.test.ts` 会在某个引擎注册表中的条目不再与其已提交的扫描行相符时失败。

---

## 已接受的差值（我们有意不使其一致） {#accepted-deltas-we-deliberately-do-not-make-conformant}

只有当以下条件**全部**成立时，我们才接受一项差值，而不是去追求逐字节一致：

- 根本原因是**可移植性约束**（JavaScript/浏览器运行时无法精确复现的东西），而不是移植版中的逻辑错误。
- 该差异**肉眼无法察觉**，并且可证明是**有界的**。
- 相对于收益，修复将带来**不成比例的代价和影响范围**（通常是：它会触及数百个已经一致的图所使用的共享原语，为了零点几个像素的收益而冒出现回归的风险）。

当我们接受一项差值时，会在此处对其进行特征描述，使使用者永远不会感到意外。受已接受差值影响的图，采用**结构/容差**标准而不是字节标准进行验证。

### A1. 浮点确定性（力导向引擎） {#a1-floating-point-determinism-force-directed-engines}

**受影响：** `neato`、`fdp`、`sfdp`、`circo`、`twopi`、`osage`（迭代式的弹簧模型引擎）。`dot` 引擎的*布局*不受这种迭代模型确定性的影响；`dot` 样条路由中先前的浮点差值（A3、A8）已经关闭，并在下面作为历史保留。

<!-- Code review: GVBINDIR=/tmp/ghl1613-carried (and the sibling /tmp/ghl* dirs) sit in world-writable /tmp, so on a shared host another user could pre-create the directory and plant plugin libraries the native oracle would dlopen. Revisit if the oracle runs on a shared or multi-user machine or in CI with untrusted co-tenants. -->

> **范围，历史上是一个未经测量的前提 — 现已部分测量。**
> **dot 引擎的主 SVG 调查**（`test/corpus/survey.ts`）仍然**仅限 dot**：原生参照程序在 `GVBINDIR=/tmp/ghl1613-carried` 下运行，该目录**只**符号链接了 `core` + `dot_layout` 插件（`test/corpus/gen-headless-gvbindir.sh` 恰好只遍历 `core dot_layout`——不存在 `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` 布局插件），并且参照程序和移植版调用的都是 `dot` 引擎。因此，像 `*_neato` / `*_circo` / `root_twopi` 这样的语料库 id 在该调查中只是用 `dot` 布局的*文件名*，而不是它们各自的原生引擎，A1 在那里匹配**零个**图——并不是因为这些引擎被证明一致，而是因为该调查根本没有运行过它们。
>
> **但是，现在全部六个 A1 引擎都有各自的原生引擎调查**，通过
> `test/corpus/engine-walk.ts` + `parity-report.ts`（不依赖 `GVBINDIR`——每个都直接启动 `dot -K <engine> -Txdot`），分为两种不同的严格程度，下文分别说明：`circo`/`twopi`/`osage` 以与 dot 调查相同的 **±0.01 确定性**容差运行，并对每个 id 做根因分诊（下文“引擎轨道接受”）；`neato`/`fdp`/`sfdp` 以更宽松的 **±0.5 特征描述**容差运行，并逐 id 归因（下文“迭代式引擎特征描述”）。当前的跨引擎数据：
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)。

**特征描述。** 这些引擎运行迭代式数值布局，其结果取决于浮点舍入——具体来说是融合乘加（FMA）和 `Math.pow`，它们在不同的 JavaScript 引擎和 CPU 架构上可能不同。移植版在可能的地方与 C 的运算顺序保持一致（`src/common/fma.ts`、`src/common/arm-pow.ts`）——例如 `sfdp` 在使用匹配的伪随机数发生器和 `fma` 时，与原生参照程序可对齐到约 6 位有效数字——但精确、坐标完全相同的复现**无法保证跨平台**。拓扑得以保持；潜在的差异出现在精细的节点坐标上。

**为何接受。** 这是在 JS 中运行的硬性约束，而不是设计选择——与 A3/A8 中（此后已关闭的）`hypot`/FMA 敏感性属于同一类。没有办法保证所有目标运行环境上的超越函数/FMA 结果逐位相同，所以字节标准不只是代价高昂，而是无法测试。**评估 A1**（而不仅仅是给出提示）需要一条单独的原生引擎对齐度轨道——于 2026-07-11 作为 `test/corpus/engine-walk.ts` + `parity-report.ts` 建立，它让每个输入在各自的引擎下接受调查，而不是在 `dot` 下。这项工作诚实的上限，是把 A1 **收窄**为“在参考平台上没有活跃的差异”，而绝不是消除跨平台的前提；到目前为止的结果（见下）符合这一上限：`circo`/`twopi`/`osage` 各自暴露并找出了少量真实的 A1/A9 实例的根因，而 `neato`/`fdp`/`sfdp` 现在在 955 项的全集（graphviz 16.1.3）中分别有 100/98.6/69.4% 与原生程序相差不超过 0.5pt，这意味着已移植的算术（`fma.ts`、`arm-pow.ts`、匹配的伪随机数发生器）对大多数图都成立——而且 955 项全集中每一个存在差异的 id 都通过注入逐个归因（求解器漂移还是移植缺陷），而不是留作未分诊的漂移。参见下面的迭代式引擎特征描述。

**引擎轨道接受：twopi 箭头族。** <a id="a1-twopi-arrows-family"></a>
上面的引用块描述的是 dot 引擎的 SVG 调查，其中 A1 匹配零个图；而单独的 `twopi` **xdot 引擎轨道**（`parity-twopi.json`，原生 `dot -K twopi -Txdot` 参照程序，`test/corpus/engine-walk.ts`）*确实*在其原生引擎下运行，并在 9 个语料库 id 上暴露出一个具体的、经过验证的 A1 实例：
`graphs-arrows`、`graphs-newarrows`、`graphs-arrowsize`、`linux.x86-arrows_dot`、
`macosx-arrows_dot`、`nshare-arrows_dot`、`share-newarrows`、`windows-newarrows`，
以及（2026-07-28 新增，属于 905 项全集中的新成员）directed/ 下的同类 `tree-graphs-directed-oldarrows`——每一个都在单条主要的边上出现差异
（`Z->I` 或 `i->Z`；12–64 处绘制操作差异）。注入 A/B（决策日志，2026-07-10 的 “injection A/B verdicts:
twopi arrows family EXONERATED...” 条目）直接证明了其机制：
导出原生 `spline_edges` 入口处的 `ND_pos`，并将其注入移植版的
`splineEdgesShifted`，会在 `graphs-arrows` 上产生**完全一致**的输出（`Z->I` 变得与参照程序逐字节相同，样条同为 7/14 个点）——所以这一差异 100% 是 `twopi` 的 PRISM 重叠消除求解器在路由之前产生的节点位置漂移，移植版的样条路由/输出已被排除嫌疑。在 8 个 id 中的 6 个上，可见的症状是贝塞尔点数翻转（`unfilled_bezier[ptCount]: 8 vs 14`）：`Proutespline` 拟合出的分段数对漂移后的节点位置落在障碍物边界的哪一侧很敏感，所以 PRISM 迭代求解下游一个不足 1 ULP 的位置差异，就会翻转拟合样条的段数（另外 2 个 id，
`graphs-arrowsize`/`nshare-arrows_dot`，表现出同样的漂移，但只是较小的纯位置差值，没有分段数翻转）。该差异在引擎轨道层面通过
`test/corpus/accepted-divergences-engines.json` 被接受，并由 `parity-report.ts` 并入
`PARITY-twopi.md`——与 `accepted.ts` 为 dot 轨道的 `PARITY-dot.md` 所做的合并相同。全部九个 id 现在在 twopi xdot 轨道上都记为 `oracle-nondeterministic`，因为原生程序自身在这些 id 上的输出会变化：见下面的裁定段落。

`oldarrows` 的根因分析（2026-07-28）精确定位了该族点数症状的翻转位置。它的 `i`–`Z`–`I` 扇形共线于一条环的直径上，而 pathplan `directVis` 的 `intersect()` 在障碍物顶点“位于”线段上时会阻断视线——此时 `wind()` 的 1e-4 共线容差使得即使一个距线段 270pt 的节点也被算作共线，而 `inBetween()`（假定共线）随后退化为只测试 **x 投影**：当且仅当顶点的 x 严格落在两个端点 x 坐标之间只有 1 ULP 宽的区间内时，该顶点才阻断视线。因此，镜像对称的两条径向边中哪一条会弯曲，取决于 PRISM 求解结果中三个名义上相等的 x 值在最后一个 ULP 上的排序——C 弯曲的是 `Z->I`（节点 `i` 的轴向顶点落在其区间内），移植版弯曲的是 `i->Z`（节点 `I` 的顶点落在其自己的区间内）。在各方导出的障碍物集合上离线复现 `directVis`，能够精确重现各方的决定，并且把参照程序的路由前 `ND_pos` 注入移植版后得到 0 处差异（`attribution-twopi.json`）——路由和输出都是逐字节忠实的。

**自 [U13](#u13) 起原生程序会重复画出这些边（2026-12-26）。** 在此之前，原生程序在不同的运行中会以两到三种方式绘制 `Z->I` 和 `i->Z`，因为 GTS 按分配地址对边排序，而 twopi 的重叠消除经由 `lib/neatogen/overlap.c:call_tri` 做三角剖分。因此这九个 id 在 twopi xdot 轨道上记为 `oracle-nondeterministic`，其中五个是靠 `test/corpus/oracle-nondeterministic.json` 中的固定（pin）实现的（[#391](https://github.com/knowvah/dot-engine/issues/391)）。现在每个 id 运行 40 次，40 次都给出同一个输出。移植版像原生一样绘制 `i->Z`（自 #336 起），而在原生画直线的地方给 `Z->I` 走曲线：10、20 或 36 处绘制操作差异，全部在这一条边上。注入原生的路由前位置后，九个 id 全部为 0 处差异（`attribution-twopi.json`），所以上述机制仍然成立；变化的只是哪一条边不同，以及哪一侧把它弯折。固定项已经删除，`accepted-divergences-engines.json` 中的九个条目接受这些行。

**固定项（pin）。** 固定列表为空。固定项用来标记这样的行：其原生输出的变化方式是扫描的三次额外抽样常常抓不到的；该文件的注释说明了如何测量。扫描自身对这类抽样的记录按每个原生构建分别保存（`oracle-env.ts:oracleBuildSig`），因为携带的补丁可能终止这种变化。

<a id="a1-fdp-b143-json"></a>fdp `json` 上的 `graphs-b143` 也曾被固定：原生程序给出两组边标签位置。自 [U13](#u13) 起它只给出一组（40 次运行 40 次），移植版与之相等。

`1855` 是同一 PRISM 路由前浮点机制的径向/星形**镜像**变体（2026-07-11 接受）：它的 31 个叶节点恰好共圆，所以星形布局是反射对称的，PRISM 的重叠消除处于一个对称不稳定的平衡点上；`circleLayout` 的 `setAbsolutePos` 中 5 个叶节点角度上 V8 与 libm 的 `cos`/`sin` 相差 1 ULP，选中了相反的镜像吸引盆，整个径向布局最终成为参照程序布局精确的 x 轴镜像（节点最大位移 6.04pt，包围盒保持不变）。注入 A/B 证明了两个方向：把 C 精确的 `circleLayout` 位置送入移植版的 PRISM，会逐个节点复现参照程序（3e-14），而只恢复那 5 个存在 ULP 差异的叶节点位置，就会让整个布局翻回移植版的镜像。完整的根因分析：`.agent-notes/twopi-radial-drift-rca.md`（决策日志 2026-07-11）。

同一个星形图在 `circo` 轨道上也曾有偏差（2026-10-16 接受，599 处绘制操作差异，最大 0.71pt），直到 [U13](#u13) 为止，此后通过：三角剖分不再依赖分配地址。以下为当时的记录。移植版复现了 clang 在 `circpos.c` 中的 FMA 收缩和求值顺序，因此进入 PRISM 的 32 个位置中有 31 个逐位精确。最后一个相差 1 ULP，因为 V8 与 Apple libm 在 `positionChildren` 的三个子块角度上对 `cos`/`sin` 的舍入不同。随后 PRISM 的 Delaunay 三角剖分在镜像轴上翻转了一条近乎共圆的对角线。注入 A/B：给定原生的 `cos`/`sin` 值时，移植版与参照程序一致。给定 V8 的值时，原生构建在 30 次运行中有 22 次产生参照程序的布局，其余 8 次产生移植版的布局，因为 GTS 按分配地址排列其边。

**迭代式引擎特征描述：neato/fdp/sfdp。** <a id="a1-iterative-characterization"></a>
与上面以 ±0.01 为标准的 `circo`/`twopi`/`osage` 引擎轨道不同，`neato`/`fdp`/`sfdp` 按 ±0.5pt 比较，其每个存在差异的 id 均已归因（见下文）——`engine-walk.ts` 为这三个引擎记录了 `tolerance: 0.5` 字段，`parity-report.ts` 将它们渲染在
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md) 中单独的“Iterative engines (±0.5 characterization)”一节里，明确**不能**与本文档其他位置的 ±0.01 确定性通过率相比较。针对 graphviz 16.1.3 的当前计数（955 项全集；通过率不计入 C 参照程序无法渲染的输入以及原生输出每次运行都会变化的输入，依据[一致性](./conformance.md)）：

| 引擎 | 已调查 | ±0.5pt 以内 | 不一致 | 移植版错误 / 超时 | 参照程序错误 | 参照程序非确定 |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

现在没有任何输入是非确定的了。在 graphviz 不再用 GTS 做三角剖分（[U13](#u13)）之前，原生输出每次运行都会变化。`fdp` 上的 `share-b51` 和 `graphs-b143`，以及 `sfdp` 上的 `linux.x86-neatosplines_neato1`，现在每次抽样读数相同，并且通过。`fdp` 上的 `2620` 和 `windows-proc3d` 也是如此（40 次运行 40 次，2026-12-26），它们因求解器漂移而存在差异。`fdp` 上的 `1879`（`splines=compound`）在避开 cluster 的边路由移植（[#354](https://github.com/knowvah/dot-engine/issues/354)）之前是移植版错误；现在它仅因求解器漂移而存在差异。`fdp` 的六个参照程序错误中，有四个就是 `fdp` 自身上的[渲染跳过](#render-skip-16-1-2)。

（全集在 2026-12-25 从 957 缩减到 955：`2783` 和 `2784` 离开了这些引擎以及 `circo` 和 `twopi` 的扫描（[A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)）。）

（原生 fdp 过去会在 `2239` 上崩溃，在某些运行中也会在 `2620` 上崩溃。补丁 `0011`（[U8](#u8)）消除了这两个崩溃。`2239` 现在每次都以相同方式渲染，移植版仅因求解器漂移而不同；`2620` 自 [U13](#u13) 起也是如此。）

（全集随 2026-12-16 至 12-18 的完整扫描从 942 增至 957：15 个 id 进入了 `dot` 调查的 conformant 集合，其中包括 `2783` 和 `2784`。）

（全集在 graphviz 16.1.3 中从 933 增至 942，移植版并无改动。11 个 id 进入了 `dot` 调查的 conformant 集合：`1367`（逐字节一致的输入，`678646ad`）、原生版现在能找到图像的五个 #314 id，以及 #298 接纳的五个输入。`2783` 和 `2784` 离开了该集合。）

（全集在 graphviz 16.1.2 中从 898 增至 933，移植版并无改动：先前的移植修复已使 53 个 id 变为 conformant，它们在重新运行 `dot` 调查时进入了扫描，而 18 个渲染跳过的 id 则离开了。）

（`fdp` 的通过率自 77.5% 上升，是因为先前提交的那次扫描早于上一个任务的移植状态。`neato` 的通过率自 90.5% 上升，是因为 16.1 反汇编得到的融合 stress 内核进入了生产环境的 kD 路径（16.1 后续跟进第 5 部分，T15）：此前因求解器漂移而存在差异的 83 个 id 现已通过，其中包括先前被接受的逐 id 残余 `2619_2`，该接受已退役；在 graphviz 16.1.2 中，±0.5pt 之外的两个 `neato` id 是 `2784`（A10）和 `2371`（A1 漂移）；在 16.1.3 中，`2784` 在下一次 `dot` 调查（#358）之前不在扫描中，`2371` 是唯一的一个。）

（第一次扫描，2026-07-11，762 项时，测得 ±0.5pt 以内的分别为 263/311/260——升至当前比率，是因为此后落地的逐 id 修复，主要是 neato 未移植的 `user_pos`/`P_SET` 处理、引擎初始化的整合，以及 `setEdgeType` 宏与函数的修复。）

与第一次扫描时不同，955 项全集中存在差异的行现在全部针对 graphviz 16.1.3 逐个归因：注入工具（`test/corpus/attribute-divergence.ts`）把原生参照程序路由前的 `ND_pos` 送入移植版并重新比较，每一个存在差异的 id 都是 `drift-exonerated`（一旦消除求解器漂移，移植版的路由和输出就能精确复现参照程序）。最后完成归因的是 sfdp 的新增项 `2753`、`2754`（[#257](https://github.com/knowvah/dot-engine/issues/257)）和 `2825`（[#421](https://github.com/knowvah/dot-engine/issues/421)），时间为 2026-12-26。fdp `1436` 在 [#211](https://github.com/knowvah/dot-engine/issues/211) 之前是例外，fdp `2717` 在 [#303](https://github.com/knowvah/dot-engine/issues/303) 移植 16.1.2 的 `mapc`（见 [16.1.2 移植](#pending-16-1-2-ports)）之前是例外：移植版现在给出原生的多数布局。在 graphviz 16.1.2 中，原生自身对 `2717` 的输出在两种布局之间变化（按格式不同，20 次抽样中有 13 到 18 次为多数布局）；16.1.3 只给出多数布局，`2717` 在每次扫描中都通过。fdp 的 `1436`、`2760`、`2768`、`2768_1`、`2768_2`、`2769`、`2769_1` 和 `2769_2` 是同一个确定性缺陷（[#224](https://github.com/knowvah/dot-engine/issues/224)），自它修复以来在每次扫描中都通过：在原生 `deriveGraph` 中，同名的两个簇，或同名的一个簇和一个节点，共用一个派生节点，而移植版构建了两个。如果有一条边从两个同名兄弟簇中的第一个引出，原生程序会发生段错误（对另一个图的节点调用 `agedge`）；移植版绘制该图，并在放置该簇的节点时忽略那条边。其中一个是单独接受的逐 id 残余：sfdp `241_0` 的宿主 libm `pow` 漂移（由 T28 重新诊断；自 `12dddc48` 起其注入行为 `drift-exonerated`）。自 [#450](https://github.com/knowvah/dot-engine/issues/450) 起它低于 0.01 pt，其接受已退役。sfdp `2556` 的 NaN 布局曾是第二个；自 [#208](https://github.com/knowvah/dot-engine/issues/208) 起它与原生一致，其接受已退役（[A6b](#a6b-degenerate-nan-layout)）。自 `fix(T9): start swapped cdt faces at the new diagonal as gts does` 起，fdp `241_0` 已通过（参见 A9 下的 fdp 段落）。fdp `2471` 和 sfdp `2371` 此前在注入之后保留的边标签位置（`lp`）仍不同，即 xlabel 放置器选了不同的候选。移植版的 `dotneato_closest` 改为按 clang 融合后的 de Casteljau 求值和 DIST2 方式舍入后，`2471` 已经消除：此前它的边标签锚点相差 1-2 ULP，使放置器的严格包含判断翻转。移植版的 R 树像 C 一样按值复制矩形之后，`2371` 已经消除。`2471` 的原生 fdp 布局每次运行都会变化，因此其行只记录一次运行。（sfdp 的 `42` 是 A1 漂移，参见 [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)。）

**sfdp 求解器漂移从哪里开始（第 10 部分，T2）。** 对插桩的原生 sfdp 在小 id 上与移植版对照追踪，首次分歧出现在斥力中 `pow(dist, 1-p)` 的最后一位（`lib/sfdpgen/spring_electrical.c:625,617`；移植版 `spring-electrical.ts:260`）。在 `flatedge` 上，`pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` 在原生中得到 `...8811p+2`，在移植版中得到 `...8812p+2`；`graphs-p` 和 `1767` 的开头相同。自适应冷却会放大这一位：它在第 5 次迭代到达 `x[0]`，`max|dx|` 在第 100 次迭代为 2.4e-9、第 200 次为 3.9e-5，步长在第 244 次迭代翻转。两次受控运行证实了这一点。在恰好这 8 次调用上采用原生的位，`flatedge` 的 62090 行追踪即完全一致；在 Node-API 插件后使用 macOS 真实的 `pow`，未通过的 292 个 id 中有 288 个追踪逐位一致（其余 4 个均为 `overlap=false`，只在 `xfinal` 处不同）。求解器、多层部分、四叉树和稀疏代码中的运算顺序与融合已被排除。这是宿主的 libm，在 A1 下被接受（见下方已知差距列表中的 `pow` 一项）；`src/` 没有改动，所以计数仍是 929 中的 632。仅限 macOS 的实验达到了 929 中约 923；这衡量的是参照程序的 `pow`，并不是库在每台主机上都能做到的事。在斥力中使用 `Math.pow` 能通过这 292 个中的 153 个，但会使 6 个当前通过的 id 回退，因此没有采用。表中的 sfdp 行与 [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md) 的行相同：3 个存在差异加 291 个已接受，得到 graphviz 16.1.3 下的 294，且有一个 id（`linux.x86-neatosplines_neato1`）在那里被列为参照程序非确定。

下面的类别接受将这个被排除嫌疑的集合形式化；实时计数见各引擎仪表板（[`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md)、[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md)、[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)）。

**A1-drift 类别接受（迭代式引擎，成员由计算得出）。**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
为每个迭代式引擎（`neato`、`fdp`、`sfdp`）携带一个 `"A1-drift"` **类别**条目——`{ class: true, attributionFile, ref }`——有别于上面 `circo`/`twopi`/`osage` 轨道所使用的逐 id 条目（D2，
`plans/iterative-parity-campaign/decisions.md`）。与逐 id 条目不同，类别成员从不在注册表中手工枚举：`parity-report.ts` 在生成报告时根据对应的 `attribution-<engine>.json`
（T1 的注入归因工具，`test/corpus/attribute-divergence.ts`）计算它——每一个存在差异、其原生路由前 `ND_pos` 被注入移植版并重新比较后在 ±0.5 下一致的 id，都会在该文件中得到 `verdict: 'drift-exonerated'`，意思是两个引擎的迭代求解器收敛到了数值上不同、但各自内部自洽的布局（依据上文 A1 特征描述，是浮点累加的差异，而不是移植版路由或输出的缺陷）。逐 id 的证据——桶的形状、基线与注入后的差异数量、整体平移/镜像检测——保存在归因文件本身中，而不会重复写入本文档或注册表（D2）。一个 id 如果之后直接通过，或其重新归因后判定改变，会在下一次报告重新生成时自动退出该类别——无需编辑陈旧的接受记录，也不会导致守卫测试失败。其 `attribution-<engine>.json` 尚未生成的引擎，会把该类别渲染为“attribution pending”且成员为零，与完全没有接受记录相同——类别条目允许先于其数据出现（参见 `test/corpus/accepted-divergences-engines.test.ts`）。

### A2. 文本测量（字体度量）→ 由标签驱动的布局 — 已关闭 <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**状态（2026-07-01）：已关闭。** 该类别下不再有任何语料库 id 被接受；本节作为机制以及将其化解的可注入 `TextMeasurer` 替换点的历史文档予以保留。一系列文本测量方面的修复（`EstimateTextMeasurer` 切换、感知字体的垂直度量、非 ASCII UTF-8 字节修复）解决了几乎所有原先归于此处的由标签驱动的布局差异。**`proc3d`**——前一个典型的 A2 示例——在全部三个语料库目录（`graphs-`/`share-`/`windows-proc3d`）中都已完全**一致（`conformant`）**：包围盒匹配，路径数据差异为零，标签锚点差异为零。

**最后一批成员已退出（2026-07-01）。** **`NaN` 族**（`graphs-NaN` / `share-NaN` / `windows-NaN`）在其节点几何早已与 C 完全一致（76/76 个参考点）之后，仍被长期保留在这里。它真正的残余——四对相对的 2 环边（`Target↔TThread`、`Interp↔InterpF`、`Event↔Target`、`AtomProperties↔NRAtom`）上 8 个直线边端点偏移了 6–14 pt——经过重新诊断，结果**根本不是字体度量的影响**，而是 dot 多重边路由中的两个移植缺陷（任务 `plans/fix-nan-a2-retire/`，
`.agent-notes/nan-edge-endpoint-diagnosis.md`）：

1. **相对边对的通道顺序。** 移植版在分配 Multisep 通道偏移之前，按原始创建序号重新对每个平行边组排序；C 则按 edgecmp 收集的顺序分配通道（MAINGRAPH 的正向代表边在前，AUXGRAPH 的反向成员在后——`dotsplines.c:419`，
   `make_regular_edge:1885-1907`）。一个其反向成员先被声明的 2 环，会把每条边画到对方的 18 pt 通道上。
2. **跨层级合并边上的虚假平边相邻。** `markAdjacent` 标记 `ND_other` 条目时没有 C 中的同层级保护
   （`flat.c:272-276`），使 `groupSize` 的平边相邻短路吞掉了 portcmp 的分组边界。

两处都忠实地修复后，该族在全部三个目录中都 **`conformant`**（逐元素：节点 0 处、边 0 处不同），同一机制还关闭了 `42`、`clust2`、`ngk10_4`（structural-match → conformant），并把
`b124` 从 diverged 推进到 structural-match——全部是 2 环/平行边对。

**调查的双方运行同一个估算器 — 测量被化解。**
原生 `dot` 参照程序在无头的 `GVBINDIR`
（`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`）下运行，该目录只符号链接 `core` 和 `dot_layout` 插件——没有 `gd`/`pango`/`quartz` 文本布局插件。
该位置为空时，graphviz 回退到其内置的
`estimate_textspan_size`。TypeScript 移植版的 `EstimateTextMeasurer`
（`src/common/textmeasure.ts`）是同一例程的忠实移植，是 Node 下的默认值，由 `createMeasurer()`
（`src/common/textmeasure-factory.ts`）解析得到。**因此每一次对齐度比较的双方都用相同的估算器测量文本**——真实的 FreeType/pango 字形步进从未进入比较。这就是为什么此处判定出现回退时，问题指向的是布局代码而不是字体；也是为什么修复估算器自身的缺陷（UTF-8 字节计数、垂直度量对字体的感知）能把这个类别整体关闭，而不是仅仅缩小字体度量上的差距。

**可注入的 `TextMeasurer` 替换点。** 这种化解之所以可能，仅仅是因为文本测量是一个有意设置的替换点，而不是硬编码在任一引擎之中。`TextMeasurer` 是一个只有一个方法的接口（`measure(text, font, size,
flags) → {w, h, …}`），通过依赖注入传入每一个标签尺寸计算的调用点——`polyInit`、`recordInit`、`initEdgeLabels` 和 `makeNodeLabel` 都以参数形式接收测量器；没有任何地方通过全局变量测量文本。测试/CI 中通过 `setTextMeasurer(...)` 或 `GV_TEXT_MEASURER=estimate` 将其固定。该替换点还使我们能够*证明*某个残余仅是测量问题：把 C 测得的精确宽度（从参照程序中捕获）喂给移植版，然后检查布局是否因此精确复现了 C。正是这个实验最初为 `proc3d` 的 A2 判定提供了依据（见下面的历史附录）——这一技术依然有效。它的逆向使用则让这个类别退出了：由于测量在调查的双方都被证明已化解，`NaN` 的边残余就不可能是字体度量的影响，这迫使我们重新诊断，进而发现了上面的两个路由缺陷。

::: details 历史分析（2026-06-30 起已被取代）— 为存档而保留
下面的内容描述的是该类别较早的状态，即在 `EstimateTextMeasurer` 切换、感知字体的垂直度量以及非 ASCII UTF-8 字节修复解决其大部分问题之前。它已不再描述当前行为——保留只是为了不丢失引向现状的推理过程。特别要注意：（1）下面测量表中“原生 C”的宽度数值是来自真实字体渲染路径的 **FreeType** 数值；对齐度调查从不运行该路径——双方都运行 `estimate_textspan_size`（见上文）——所以该表并不反映当前对齐度的测量方式；（2）下面的叠加图以及 golden/我们的渲染图，描绘的是一个**非语料库**的 `proc3d`（`graphs/directed/proc3d.gv`，约 2620 pt），它不属于对齐度调查；语料库中的 `proc3d` 变体现在已一致，差异为零，所以没有叠加图可以展示；（3）下面关于 `NaN`/`ratio=compress` 节点 x 坐标的叙述已被取代——当前测量表明全部 76 个节点点位都精确匹配，所以它所描述的宽度误差 → 节点偏移的链条对 `NaN` 已不再成立。

**`ratio=compress` 下的 `NaN`（历史）。** `NaN.gv` 族（`orientation=landscape; ratio=compress; size="16,10"`）曾是一个 A2 案例，其当时的判定落在 *diverged* 而不是 *structural-match*。compress 的 x 方向网络单纯形路径是忠实的——每一个约束输入都与 C 匹配（宽度约束值、`containNodes` 的最小长度、辅助边数 471/权重 1612、`lrBalance`，以及层内顺序都完全相同），*唯独* 9 个节点的半宽除外：测量器报告的结果比 C 宽 0.5–1.03 pt。`ratio=compress` 的权重 1000 打包使原本松弛的从左到右间距约束变得**起作用**，于是这个亚像素级的宽度误差——没有 compress 时不可见——表现为 −3..−5 pt 的内部 x 方向偏移。这一偏移使 `Target<->TThread` 直线样条越过节点框边界 0.55 pt，于是路由器把它弯折成一个额外的贝塞尔段（7 个点，而 C 为 4 个）——这是*结构性*差值，因此判定为 *diverged*。把这 9 个宽度强制设为 C 的值后，精确复现了 C（节点 x：53/76→0/76 处偏差；样条 7→4 个点），证实**对于那个先前的差异**，残余 100% 来自上游的字体度量，而不是 compress 或样条代码。完整证据（含 golden 与我们的结果的可视化并排对比，以及 4 点与 7 点样条的差值叠加图）：
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html`（文字说明：`…/nan-compress-xcoord.md`）。

**字体度量测量示例（历史 — FreeType 与估算对比）。**
原生 Graphviz 在使用真实的文本布局插件（而不是对齐度调查所用的无头参照程序）运行时，用 FreeType/libgd 的字形步进来测量文本。移植版的 `EstimateTextMeasurer` 并不复现字形光栅化器。对大多数字符串，两者完全一致；对某些字符串，它们相差零点几个点。实测示例——Times-Roman 14 pt，字符串
`"/home/ek/work/src/lefty/lefty.c"`（31 个字符）：

| | 宽度 |
|---|---|
| 原生 C（FreeType） | 176.00 pt |
| @knowvah/dot-engine（估算） | 176.75 pt |
| 差值 | **+0.75 pt（+0.43%）** |

同一节点的另一行标签 `"93736-32246"` 测得**完全相同**（两者都是 96.00 pt）——这个误差取决于具体字符串，并随每个字形累积，而不是一个统一的缩放因子。这种 FreeType 与估算之间的差距是真实的，但**不是**对齐度调查所测量的内容（双方都运行 `estimate`）；只有当把 @knowvah/dot-engine 的输出与本调查之外使用真实字体的 C 渲染结果相比较时，它才会起作用。

**对先前 `proc3d` 差异的下游影响（历史）。** 标签宽度决定节点大小，节点大小又决定布局：

1. 更宽的标签 → 节点框略宽（对于*椭圆*节点，宽度还要再乘以 √2，所以 +0.75 pt 的文本 → +0.53 pt 的半宽）。
2. 节点半宽设定了 x 坐标网络单纯形中从左到右的间距约束；这些约束经过 `ROUND()` 取整为整数，所以亚像素级的宽度变化就可能把某个约束从 *N* 推到 *N+1*。
3. 网络单纯形随后选出一个不同——但同样最优——的整数 x 分配，使某些节点的 x 位置偏移 1–2 个单位。

对于非语料库的 `proc3d.gv`（`graphs/directed/proc3d.gv`，约 2620 pt，不属于对齐度调查），这在 x 方向范围上产生了 **≤ 3.55 pt** 的差异（**0.13%**），叠加如下——**绿色 = 原生 C `dot`（golden），红色 =
@knowvah/dot-engine（我们）**：

![proc3d golden 与我们结果的叠加图：绿色 = C，红色 = @knowvah/dot-engine](/img/proc3d-overlay.svg)

放大后，边缘几乎完全出现在较长的文件路径椭圆标签上：

![proc3d 叠加图，放大到较宽的路径标签椭圆：绿色 = C，红色 = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — 原生 `dot` | 我们的结果 — @knowvah/dot-engine |
|---|---|
| ![由 C Graphviz 渲染的 proc3d](/img/proc3d-golden.svg) | ![由 @knowvah/dot-engine 渲染的 proc3d](/img/proc3d-ours.svg) |

独立的分析文章（根因、逐项指标数据、复现命令）位于单独的页面：
[**proc3d — 典型的 A2 字体度量差异（历史）**](/zh-cn/divergences-proc3d-a2)。
该页面描述的是一个针对非语料库输入、已经解决的差异；当前语料库中的 `proc3d` 变体都已一致。

**当时为何接受。** 要在所有字体和字符串上逐字节匹配 FreeType 的逐字形步进，就需要复现它的度量表、hinting 和舍入——庞大、脆弱，而且仍然无法保证精确。文本测量器是一个共享原语：语料库中的每个标签都要经过它，所以针对某一个字符串的修复，有可能为了肉眼无法察觉的收益而使其他字符串出现回归。
:::

### A3. 样条路由中的 `hypot` 平局裁决（`dot`）— 已关闭 {#a3-hypot-tie-break-in-spline-routing-dot}

**状态（2026-10-12）：已关闭。** 不再有语料库 id 被归入该类别而被接受；本节作为该机制的历史文档保留。先前的成员（`2368`、`graphs-b100`、`graphs-b104`、`241_1`、`2413_1`、`2413_2`、`graphs-decorate`、`2371`）在最新扫描（`test/corpus/parity-probe.json`）中全部为 **`conformant`**。

**机制，以及是什么关闭了它。** 样条拟合器（`Proutespline` -> `findMaxDev`，`src/pathplan/route.ts`）在偏差最大的内部路由点处拆分拟合出的贝塞尔曲线。在几何对称的通道上，候选偏差相差约 1 ULP，所以胜者由算术的最后一位决定。此前移植版被归因于一个不可约的差距（“Apple `hypot` 与任何可移植的 `hypot` 都不匹配”），并用一个容忍的、平移等变的平局裁决来补偿。这一归因已被证伪：平局由 C 的*精确*算术决定，而这是可复现的。提交 `cdf597bc`（`fix(pathplan): split splines at C's max-deviation point bit for bit`）移植了它：距离使用 libm 的 `hypot`（`route.c:448`）、C 严格的 `>` 比较（`route.c:139`），以及 clang 对贝塞尔求值（`route.c:137-138`）、`mkspline` 行列式（`route.c:181-183`）、`dot`（459）、`normv`（413）、`B01`（488）和 `B23`（494）的 `fp-contract` 融合。容忍的平局裁决已被移除；`241_0` 的结点被固定在 C 的路由坐标系中，因为 C 在这类平局上并不具备平移等变性。这关闭了 `2368`、`2371`、`2413_1`、`2413_2`、`graphs-b100`、`graphs-b104` 和 `graphs-decorate`。 在 graphviz 16.1.1 下，`2368` 因一个无关的原因再次出现分歧：原生版本对 `flat_reorder` 的改动（[#158](#pending-16-1-1-ports)）；该改动现已移植，它重新为 conformant。

`241_1` 并不是 `hypot` 平局：它由 `87347711`（`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`）关闭。C 把共享同一条主边的所有相邻平边归入一次 `make_flat_adj_edges` 调用，并在整组范围内检测端口，所以带端口边的无端口同级边会经由辅助图路由。移植版按有无端口把该组拆开，并让同级边经由 `makeSimpleFlat` 路由，其裁剪落在不同的 `bezier_clip` 点（54.28，而原生为 54.46）。

两项修复都经过全新的语料库扫描验证，且零回归（日志行“T5 land”和“T6 land”，`plans/plantuml-tracker-2/decision-journal.md`）。

**修复之前的证据（历史）。** `2368` 是参考成员。它的 `376->76` 弧朝与 C 相反的拐角拆分；该图以及该弧修复前 C 和移植版的路径保留作记录。

::: details 图定义（`2368.dot`）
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


### A4. 参照程序处于公认的损坏状态（init_rank / pathplan 族） {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **自 graphviz 16.1.2 起，参照程序对这一族不写出任何内容。** 布局报告错误时，`dot` 现在会跳过渲染，所以 `1939`、`2470`、`2471` 和 `2796` 在调查中是参照程序错误，而不是 conformant 或 diverged 行；`1435` 不受影响。移植版仍按下文所述渲染它们。参见 [16.1.2 渲染跳过](#render-skip-16-1-2)。下文描述的是直到 graphviz 16.1.1 的状态。
>
> **`graphs-structs` 不再是成员。** 一个舍入误差把它的记录端口边的端点放到了路由多边形之外。带补丁的参照程序自 graphviz!5265（[U12](#u12)）起接受该点：它为这条边布线，移植版自 [#450](https://github.com/knowvah/dot-engine/issues/450) 起与之相等。
>
> **`1581` 和 `2825` 不再是成员。** 两者都有一个节点同时处于一个簇和在其后声明的一个 rank 集合中，这破坏了该簇的层级。graphviz!5195 修复了该原因（[U2](#u2)）。带补丁的参照程序含有该修复，移植版自 [#376](https://github.com/knowvah/dot-engine/issues/376) 起也跟进：两个图布局时都不出错，移植版与原生相等。下文对它们的描述是该修复之前的状态。

**受影响（graphviz 16.1 扫描）：** `1435`（structural-match，一个样条控制点上的 maxΔ 0.39；对 15.x 参照程序时为 503——该下降未经二分定位）和 `1581`（diverged：顶层子元素数为 39 对 22，maxΔ 0）。该族成员 `1939` 和 `2825` **已一致**，没有条目；`2470` 和 `graphs-structs` 于 2026-07-11 加入它们（在 ortho 邻接溢出/chancmpid、fmadd `polylineMidpoint` 以及半偶数舍入修复落地后，两者都收敛为 conformant——移植版现在精确复现参照程序的恢复输出，包括相同的丢失边）；它们的接受条目已退役。**`2796` 和 `2471` 在 graphviz 16.1 加入了它们**（两者在最新扫描中均为 `conformant`，接受条目已退役）：移植版与 16.1 参照程序现在对 `init_rank` 恢复输出（包括丢失的边）一致。原因未经二分定位（候选是 16.1 的 dotgen 移植 `3cfbf55c` 和丢失边消耗修复 `5b6b9bfc`）；下面对 `init_rank` 的描述作为该类别的机制保留，而这两个 id 由对齐度扫描固定为 conformant。

`1581` 和 `2825` 是崩溃恢复案例（fix-element-count-bucket 任务）：模糊测试/退化输入，上游测试对它们**只**断言 dot 不崩溃（`test_1581`：无 ASan 违规；`test_2825`：`rebuild_vlists` 返回 -1 时不崩溃）。C 遇到内部 `Error:`（`install_in_rank` / `rebuild_vlists: lead is null`），其恢复过程会丢弃布局内容；移植版做出**完全相同的 rankset 删除决定**（已验证警告一致：`mark_clusters` 的 “already in a rankset” 警告中节点/图的名称相同，cluster.c:317-320）。

`2825` 现已完全关闭。fix-2825-rebuild-vlists 任务（在 1581 之后）首先在一个层面上弥合了差距：移植版到达 C *精确*的内部错误状态——stderr 逐字节相同，包括消息顺序（`Error: rebuild_vlists: lead is null for rank 1`，随后是无前缀的 `agerr(AGPREV, ...)` 延续消息 `concentrate=true may not work
correctly.`）——并且 `dotLayoutPipeline` 正确地传播了 `dot_position` 的失败，从而跳过 `dot_splines`/`dotneato_postprocess`，与 C 的 `dotLayout` 一致（`dot_position` 之后的 `if (r != 0) return r;`，dotinit.c:322-325）。随后的跟进（第 2 部分）又弥合了剩余的渲染层差距：C 的 `emit_node` 以 `node_in_box(n,
job->clip)` 为每个节点设置门槛（emit.c:1806-1809），而在这条中止路径上，`job->clip` 是退化的，因为 `GD_bb` 从未被 `set_aspect`（位于被跳过的 `dot_position` 尾部）设置——所以 C *一个*节点都不输出，只输出（同样退化的）簇边框。移植版移植了同样的 `node_in_box` 门槛（`src/gvc/device.ts:renderNode`，使用 `job.bb`/`job.pad` 作为 `job->clip` 的单页等价物），并且在 `g.info.bb` 未设置时不再根据实时节点位置重新计算一个看似合理的包围盒（`src/gvc/device.ts:render`，`job.bb = g.info.bb` 原样使用，对应 `init_gvc` 的 `gvc->bb = GD_bb(g)`，emit.c:3272）——每个布局引擎在每条非中止路径上都会在 `render()` 运行之前自行设置 `g.info.bb`，所以对正常的图这是逐字节相同的，只改变这条中止路径上的输出。`2825` 现在是 `conformant`（4 个元素的输出，与参照程序逐字节相同）。两部分完整的机制追踪见
`.agent-notes/2825-rebuild-vlists-abort.md`。`1581` 根本不会到达不一致状态（那是一个*不同的*上游簇窗口缺陷，不是 `rebuild_vlists`），所以它完整地布局了其幸存的图；该差距已随 [#376](https://github.com/knowvah/dot-engine/issues/376) 关闭。`1581` 上的参照输出是没有上游定义语义的恢复残骸。证据：
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md)。在这些输入的每一个上，据 graphviz 自己的说法，出问题的都是 **C 参照程序**：`2471`、`1939` 和 `1435` 在上游都是
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
（问题
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471)、
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939)、
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435)，参见
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)）；唯一的修复尝试，
[草稿 MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849)，仍是未合并的草稿（最后编辑于 2026-03-20）。`graphs-structs` 属于古老的记录节点路由丢失类别（#102/#242/#274/#1323），稳定版 graphviz 15.0.0 能够正确渲染它——这是开发版参照程序的回归，已由 graphviz!5265（[U12](#u12)）修复。

**C 做了什么。** 在 `init_rank` 成员（`2796`、`2471`、`1939`）上，原生 dot 的 x 坐标辅助图通过簇壁约束边闭合出一个有向环；它的
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
无法扫描到每一个节点，打印出 `Error: trouble in init_rank`，布局便从该恢复状态继续进行——在 `2471`/`2796` 上以 `Pshortestpath` 三角剖分残骸和丢失的边告终。在 `1435` 和 `graphs-structs` 上，损坏的阶段是 pathplan 本身（耳切三角剖分走进死胡同；丢失一条记录端口的边）。

**输入已验证，然后被改得忠实（这是最关键的部分）。**
`verify-oracle-bug-family` 任务
（[简报](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md)）
逐行导出了双方送入网络单纯形的约束图，对该族的每个成员都是如此——并发现移植版此前在这个族上的“干净”表现，来自**四个真实的移植缺陷**，现已全部修复：

1. `flatEdges` 跳过了 C 的
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   调用，使簇的层级窗口在平标签虚节点插入之后保持陈旧（仅此一项就使移植版在 `2471` 上丢失 **9** 条边，而 C 丢失 6 条）。
2. 同 `group` 的边惩罚被施加在自环上，而不是两端属于同一个非空 group 的边上
   （[`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)）。
3. `CL_CROSS` 使用了 C 的 `_WIN32` 值 100；参照程序所在平台使用的是 1000
   （[`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)）。
4. 三角剖分死胡同使 `Pshortestpath` 中止，而 C 是警告并继续，再回退到直线
   （[`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)）。

修复之后，该族的 NS 约束导出与 C **逐行相同**（`2471` 上 253 次 rank2 调用；`1939`/`1435`/`graphs-structs` 上的全部调用），并且移植版沿着公认损坏的恢复过程与 C 保持一致：丢失的边相同（2796 上是 `3->16`；2471 上是相同的 6 条），元素树相同。`1939` 变为完全一致。其余的数值差值（以及 1435 不同的 pathplan 残骸）是恢复状态*内部*的行为，项目策略有意不去追逐。

**`2723`（段错误；已固定，不再追逐）。** 原生 `dot` 在
`tests/2723.dot`（无向、`rank=same` 分组、带标签的边）上发生段错误（退出码 139），因此 C 没有可供匹配的输出。上游
[问题 #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) 仍未解决，
`tests/test_regression.py:test_2723` 为 `xfail`。移植版抛出
`InternalError`（`INTERNAL_ERROR`，其 `TypeError` 原因来自
`src/layout/dot/flat.ts:flatLabelYpos`，其中 `rank[r-1]` 未定义）。由于没有正确的参照程序，如实的失败保持原样，移植版不作更改；
`src/layout/dot/flat-2723.test.ts` 将其固定。如果上游修复了该问题，请更新那个测试。

**策略说明。** 较早的 A4 立场（“移植版符合该问题的预期；不要复现”）基于这样一种看法：移植版的无环辅助图来自某种无害的局部变体。事实并非如此——它来自缺陷（1），而该缺陷明显使 `2471` 出现了错误。对 C 源代码的忠实赢了：移植版现在从经验证相同的输入出发，复现 C 公认损坏的结果，并且这里的每一个条目都应当在**上游修复相应问题时重新测量**（参照程序的输出会改变；预期这些 id 在那次升级时会作为回归亮起——这是有意为之，不是腐化）。

**证据。** 逐 id 的比较页面（并排渲染结果 + 证据记录）：
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md)、
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md)、
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md)、
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md)、
[`2796 修复后补充`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
（修复前的基线保存在
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)）。
诊断产物：`.agent-notes/2471-stale-cluster-windows-missing-reset.md`、
`.agent-notes/1939-group-penalty-clcross-misports.md`。

### A5. 无效的输入字节（编码表示） {#a5-invalid-input-bytes-encoding-representation}

**受影响：** 自 #207 起，调查中没有受影响的 id。`1367` 曾是唯一的条目（diverged，maxΔ 0，一处结构差异）；它现在是 **conformant**，其接受已退役。仍归在 A5 下的是字符串 API 自身的限制和其下的两个段落。

**有何不同。** `1367` 在一个节点名称内含有一个裸露的 UTF-8 尾字节（`0x80`）。C 把裸露的 0x80–0xBF 尾字节视为“代表其自身的有效字符”（`lib/common/utils.c:htmlEntityUTF8`，无警告），并且节点名称的 `<title>` 文本完全绕过字符集转换（`agnameof` 的字节直接流向 `gvputs_xml`）。因此参照程序的 SVG 包含原始字节，尽管声明了编码，它**并不是有效的 UTF-8**。语料库工具过去把这样的文件按 Latin-1 解码（`0x80 → U+0080`），因此移植版输出合式 UTF-8（`\xc2\x80`）。

**如何关闭的。** [ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md) 为移植版赋予了 C 的字节模型。`parse` 接收 `Uint8Array` 形式的文件字节；不属于任何合式 UTF-8 序列的字节以一个未配对的低位代理项（U+DC00 + 字节值）携带，按一个字节测量，并由 `encodeBytes` 写回该字节。语料库 worker 现在读写字节，因此同一改动也关闭了这一族的其余部分：`1472`（标签宽度、xdot `T` 的字节数、两条 Latin-1 回退警告；在 `-Tdot` 和 `-Txdot` 上与原生逐字节相同）、七个引擎上的 `graphs-b56` `plain` 行，以及 `share-Latin1` 和 `windows-Latin1` 的 `json` 行。

**字符串仍然做不到的事。** `renderSvg`、`tryRenderSvg` 和 `renderSvgAsync` 接收字符串，`parse(string)` 也是如此。字符串无法表达“字节 `0x80`”：U+0080 是有效的双字节序列 `C2 80`，移植版测量和写出的就是它。需要对非有效 UTF-8 文件得到原生结果的调用方，应向 `parse` 传入字节。这是 API 的契约，而不是任何语料库行上的差异。其余残余情形列在 ADR-0005 中：`charset=latin1` 字节输入中的合式多字节序列（C 逐字节转换它，移植版保留该字符），以及含有无效字节的类 HTML 标签。

**HTML 的 `SIDES` 警告把字节显示为字符。** `sidesfn`（`lib/common/htmllex.c`）对取值中每个不是 `l`、`t`、`r` 或 `b` 的字节各警告一次。它用 `%c` 打印该字节，用 `%d` 打印其有符号 `char` 值。对于非 ASCII 字母（`é` 是 `0xC3 0xA9`），原生版本写出两个孤立的字节，因此它的 stderr 也不是有效的 UTF-8。移植版以相同的数值（`-61`、`-87`）打印相同的两条警告。因为它的警告是 JS 字符串，所以把每个字节显示为具有该 Latin-1 码点的字符（`Ã`、`©`）。#207 保留了这一现状（超出其范围）。

**标签中的部分数字字符引用保留其字符。** `htmlEntityUTF8`（`lib/common/utils.c`）自行将引用的值写成一到三个字节。对于 `&#127;`、`&#2047;`、代理码位（`&#55296;` 至 `&#57343;`）以及任何大于 `0xFFFF` 的值（`&#128512;` 得到 `FF 98 80`），这些字节不是有效的 UTF-8，原生版本按原样写出。移植版写出引用所指的字符（代理码位则为 U+FFFD）。文本宽度按字节估算，因此标签宽度也可能不同。HTML 标签不受影响：expat 会将其引用解码为有效的 UTF-8。字节模型现在可以容纳原生的字节，但写出它们会改变字符串输入的输出，#207 的裁定排除了这一点；该问题是 [#339](https://github.com/knowvah/dot-engine/issues/339)。

**`charset=latin1` 下的原始 DEL 保留其一个字节。** `latin1ToUTF8`（`lib/common/utils.c`）只有当值小于 `0x7F` 时才把它写成一个字节，因此在 `charset=latin1` 的图中，原生把字节 `7F` 写成 `C1 BF`，这不是有效的 UTF-8。移植版对字符串和字节输入都保留 U+007F，就像它对 `&#127;` 那样；这是同一个问题，#339。

**证据。** `1367` 在 #207 之前的状态：[比较页面](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)（并排渲染结果 + 证据记录）。关于关闭：[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md) 中的可达行表，以及由 `src/common/html-entities.bytes.test.ts` 重放的 45 个参照程序探针。

---

### A6. 退化输入上的 `unsigned int` 画布溢出 {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**受影响：** 无。sfdp 的 `2556`（一个 NaN 布局）自 [#208](https://github.com/knowvah/dot-engine/issues/208) 起与原生一致；见 [A6b](#a6b-degenerate-nan-layout)。`1314`——一个由模糊测试产生的输入（`fontsize="991836031967s8"`），其荒谬的字体大小把绘图撑大到约 2.75e11 pt——在 graphviz 16.1 为 **conformant**，其接受已退役：移植版现在像原生 `ROUND` 转换那样收窄页面尺寸（`47f3165d`），并按 `setup_page` 的顺序构建页面裁剪（`da6c4a53`）。下面的机制段落描述的是最初的差异。

**发生了什么。** C 把 `job->width` / `job->height` 存为 **`unsigned int`**（`gvcjob.h:327-328`）。对巨大点数大小的 `ROUND(...)`（`emit.c:1249-1250`）溢出 32 位并按 2³² 取模回绕，而 SVG 后端通过**有符号**的 `%d` 输出它（`gvrender_core_svg.c:258-259`）——因此 C 打印出 `height="-425618343"`。移植版保留数学上自洽（未回绕）的值。其他每一个值——节点椭圆的 `cx/cy/rx/ry`、根的 `translate`、多边形、文本的 `font-size`——都是逐字节相同的；只有顶层 `<svg>` 的宽度/高度不同。

**为何我们不去追逐它。** 复现 C 的 32 位整数溢出并不是值得移植的布局行为，而且这个输入是退化的。如果上游修复了该溢出（例如加宽字段或钳制大小），再重新考虑。

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. 退化的 NaN 布局（`sfdp`，病态的 `repulsiveforce`） — 已关闭 {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**状态（2026-11-30）：已关闭。** 自 [#208](https://github.com/knowvah/dot-engine/issues/208) 起，`2556` 在 `plain`、`plain-ext`、`dot`、`xdot`、`svg` 和 `json` 中与原生一致，其接受已退役。本节作为历史文档保留。

**类别。** `repulsiveforce=100`（⇒ 斥力使用 `pow(dist, 101)`）会使弹簧-电场求解器在**两个引擎中都**得到 **NaN**。原生参照程序自身输出的所有节点和边位置都是 `nan`，包围盒也是退化的。不同的只是双方如何把该布局写出来。

**机制。** 本节过去曾说 C 把 `NaN` 舍入为 `int`，这是错误的。`compute_bb` 以 `{INT_MAX, INT_MAX}` / `{-INT_MAX, -INT_MAX}` 作为其包围盒的起点（`lib/common/utils.c:596-597`），并用 `fmin` / `fmax` 扩展它（`expandbp` 和 `expandbbf`，`lib/common/geomprocs.h:45-66`），当其中一个操作数为 NaN 时，它们返回另一个操作数。没有任何节点包围盒和样条点进入该包围盒，所以它保持起始值，再按左下角平移，得到 `bb="0,0,-4.295e+09,-4.295e+09"`。移植版从 ±Infinity 起步，用 `Math.min` / `Math.max`（它们返回 NaN）扩展包围盒，并退回到零包围盒。

**已关闭（[#208](https://github.com/knowvah/dot-engine/issues/208)）。** 移植版中 `compute_bb` 的两份副本使用 C 的起始值和 `fmin` / `fmax`，并像 `addLabelBB` 那样比较标签（`src/common/compute-bb.ts`）；`plain` 像 C 的 `%.5g` 那样输出 `nan`、`inf` 和 `-0`（`lib/common/output.c:71`）。本节还列出的边绘制操作在 #208 开始时已经没有差异：`xdot` 只在 `bb` 和背景多边形上有差异。同一改动也使 neato 的 `mode=sgd` 在某一项的两个节点重合时得到原生的 NaN 布局（`lib/neatogen/sgd.c:223-225` 没有零值检测；移植版过去会跳过该项）。这类布局上还有一处差异尚未解决，也未被接受：当带标签的边的每个点都是 NaN 时，原生程序在 `polylineMidpoint` (`lib/common/splines.c:1224`) 中中止（abort），而移植版会返回输出（[#344](https://github.com/knowvah/dot-engine/issues/344)）。

**使其可达的移植修复（不是被追逐走的——是真实的缺陷）。** 在这些修复之前，移植版甚至无法到达退化状态：（1）`armPow`（`src/common/arm-pow.ts`）遇到任何非快速路径的参数都会抛出异常；现在它移植了 ARM `pow.c` 完整的特殊情况分支，使 `pow(NaN, y) = NaN`，与 libm 一致。（2）`bezierClip`（`src/common/splines-geom.ts`）遇到 NaN 控制点会无限循环，因为它的收敛判断是对 C 的 `while (ABS > .5)` 的朴素取反（对有限值等价，对 NaN 则不然）；现在它精确地镜像 C，并在 NaN 时终止。两者都忠实于 C，且只影响 NaN 输入。

---

### A7. `round()` 箱壁舍入边界（`dot`） {#a7-round-box-wall-rounding-boundary-dot}

**受影响：** `graphs-honda-tokoro`，以及（2026-07-28 新增，属于 905 项全集中的新成员）它位于 `graphs/directed/` 下的同类 `tree-graphs-directed-honda-tokoro`（两者都是 structural-match，单条边 `n012->n011` 上 maxΔ ≈ 1 pt）。该同类与前者的区别仅在于 `samearrowhead` 属性，这些属性不影响这一对边的路由——它的 `n012->n011` 几何在移植版和参照程序两侧都与被接受的 id 逐字节相同，所以下面的机制可以原样适用。

**有何不同。** 对于两条 `n012->n011` 平行边共用的 `samehead` 端口，`maximal_bbox` 的头部通道箱壁在 C 中落在内部 x=90，而在移植版中是 x=89。共享端口的构造（`buildSharedPort`）和平行边分组都与 C 逐字节一致；这 1 px 的差距纯粹是 `round()` 舍入边界的产物——上游约 1e-14 的浮点噪声，把一个恰好位于 `.5` 边界上的值推到了相邻的整数。移植版的 `maximal_bbox` 公式已经与 C 的精确一致。

**为何我们不去追逐它。** `round()` 是语料库中每一条被路由的边都要经过的原语；为了匹配这一个案例而微调其边界行为，会带来整个语料库范围内的回归风险，而收益只是 2 条边上的 1 px——与 `bbox-class-control-hull-vs-curve` 中提到的控制凸包舍入属于同一个共享原语约束。完整诊断：
`.agent-notes/honda-samehead-shared-port.md`。

---

### A8. `fp-contract`/FMA 舍入与严格 IEEE 的对比（`dot`）— 已关闭 {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**状态（2026-10-12）：已关闭。** 不再有语料库 id 被归入该类别而被接受；本节作为历史文档保留。两个已知实例均为 **`conformant`**：`2620`（2026-07-11）和 `2646`（2026-10-12）。

**每一处都已有结论（2026-12-13，#336）。** 参照程序自身的编译器输出列出了 clang 收缩的每一个乘加。对于移植版拥有的 C 函数中的每一处，台账（`plans/issue-336-fma-contraction/harness/ledger/`）记录了移植版的处理方式：通过 `fma()` (`src/common/fma.ts`) 融合；因乘积精确而保持普通运算；或者在参照程序的向量主循环不融合之处同样不融合。对 `fmin`/`fmax` 的调用经由 `src/common/libm-fminmax.ts`。`poly_init` 在 #336 之前就已融合。以下为历史记录。

**类别。** clang arm64 以 `-ffp-contract=on` 编译参照程序的二进制文件，把选定的乘加序列融合为单条 FMA 指令；而移植版运行在执行严格 IEEE-754 舍入的 V8 上。在逐位相同的输入上，两者在编译器选择收缩的任何表达式处会相差 1-2 ULP。已知有两个实例，位于两个不同的位置，具有两种不同的放大机制：

- **2646** — ULP 出现在 `Proutespline` 的 `points2coeff`/`solve3` 三次方程求解内部，并直接翻转了样条拟合器的根数。
- **2620** — ULP 出现在 `poly_init` 的多边形顶点范围循环中（节点尺寸计算），并被下游 `ortho` 忠实的逐次松弛整数截断放大，导致一个代价相等的迷宫通道平局翻转。

**已关闭：`2646`（`0cc05181`，`fix(pathplan): mirror clang fma contraction in spline intersection`）。** 三条 smode 长边的线段（`edge2575`、`edge3905`、`edge15467`）终止于切线平行的障碍壁，所以 `splinefits` 的求交三次方程有一个近似二重根。`points2coeff` 通过灾难性抵消来构造该三次方程；参照程序融合了 `route.c:397-398` 和 `solvers.c:43`，所以严格 IEEE 的移植版得到了不同的 `solve3` 根数、一个虚假的交点和一次额外的 `a` 减半（maxΔ 42.09）。先前认为这不可约的结论（“在整个样条拟合器中做软件 FMA 模拟”，且部分修复被证伪）已被推翻：收缩位置是有限且可枚举的。移植版现在镜像了 `points2coeff`（`route.c:397-398`）、`splineintersectsline`（371-372、374、360-361、383-384）、`solve3`（`solvers.c:41, 43, 46`）及其内联的 `solve2`（80、85）中的每一处收缩，并且 `solve3`/`solve2`/`solve1` 已按 C 的形态重新移植。`2646` 捕获到的全部 42 432 次 `Proutespline` 调用都与参照程序逐位相同（日志行“T7 land”）。原始诊断（对机制仍然有效）：`plans/residual-cleanup/analysis/2646-fp-contract.md`。

**受影响（历史）：** `2620`（曾是 structural-match，maxΔ 585；24 条边路径和 22 个箭头上共 423 处差异）。**于 2026-07-11 收敛为 conformant**：忠实的 `sgraph` 邻接缓冲区溢出 + `chancmpid` 双向包含移植（见 `.agent-notes/ortho-maze-circo-rca.md`）消除了该差异；其接受条目已退役，本节作为 A8 类别的文档予以保留。

**有何不同。** 在输入相同的情况下，`ortho`（`splines=ortho`）流水线与 C 逐字节一致——通过把 C 精确的迷宫输入（坐标、`xsize`/`ysize`）注入移植版的 ortho 阶段得到证明：378/378 条路由线段逐字节相同，所以 `src/ortho` 中没有任何问题。实际的差异是迷宫*输入*中的 1-2 ULP：节点的 `ysize`（以及通过层内累加，`ND_coord.y`）是在 C 的 `poly_init` 多边形顶点范围循环（`shapes.c`）中计算的，在 `-ffp-contract=on` 下，`R.x += sidelength*cosx` 被融合为一条 FMA，结果比移植版严格 IEEE 的算术大约 1 ULP（两侧实现的是算术上完全相同的表达式）。`2620` 有 173 个宽度为小数的多边形节点；全部都是 C 比移植版大 1-2 ULP。这个 ULP 被 `ortho` 的 Dijkstra 松弛放大——而不是由它引入——该松弛忠实地逐步截断其累计距离（`sgraph.c:165`，移植版对应为 `Math.trunc`），所用权重来自原始单元格范围（`maze.c:257`）。ULP 偏移的几何使 4 条被路由的边（路径及其箭头）的一个代价相等的通道平局翻转；其余差异是这 4 次翻转引发的 ±1 轨道重新编号的连锁结果。

**当时为何接受（由受控实验表明；历史记录）。** 一个仅改变 `-ffp-contract` 的独立 C 测试程序，在出现差异的六边形顶点上复现了双方：`-ffp-contract=on` → `310.29250168188713`（匹配参照程序），`-ffp-contract=off` → `310.29250168188707`（匹配移植版），出现差异的运算被隔离到顶点 `i=3`（融合时 `R.x=-0.50000000000000011`，未融合时 `-0.5`）。第二个输入注入实验（唯一变量：ortho 的输入值）确认了放大器：把 C 精确的 `coord`/`xsize`/`ysize` 喂给移植版自己的 `orthoEdges`，会使全部 4 处通道差异归零——ortho 代码没有缺陷，它只是对其输入中 1-2 ULP 的偏移很敏感（C 自己的迷宫代价路由也是如此）。当时它作为编译产物被接受；现在移植版也融合了这一处。
完整诊断：`plans/ortho-2620-residual/analysis/2620-ortho-route.md`。

**被模拟的例外（未被接受）：`visibility.c:area2`。** 有一个收缩位置被逐位复现，而不是被接受：pathplan 的 `area2` 编译为 `fnmul`+`fmadd`（精确的第一个乘积 − 舍入后的第二个），因此它的符号并非对线段上的每个点都为 0，即使查询点与线段端点逐位相等也不是如此。`src/pathplan/visibility.ts` 融合了同一个乘积，`src/pathplan/triang.ts:area2Sign` 取其符号：在普通与融合符号可证明一致的地方，由普通差值决定；对接近零的情形，由融合值决定。在 graphviz!5265（[U12](#u12)）之前，该函数是 `triang.c:ccw`，当这个符号把一个端点置于所有三角形之外时（“destination point not in any triangle”），`Pshortestpath` 失败：随后 `makeMultiSpline` 对每一个合并的 2 环都回退到普通路由。自 [#450](https://github.com/knowvah/dot-engine/issues/450) 起，在外侧距离小于 1e-6 的端点在两侧都取最近的三角形。
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm 三角函数 1-ULP → CDT 共圆平局翻转（`circo`/`twopi` 多重样条） {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**类别。** V8 的 `Math.sin`/`Math.cos` 与 Apple libm 的 `sin`/`cos` 并不逐位一致（已证明：在 `2π·4.5/8`，即八个椭圆障碍角度之一，存在 1 ULP 的差异）。V8 的三角函数舍入还取决于 CPU 和 Node 版本：在该角度，arm64 上的 Node 22–26 返回偏差 1 ULP 的值，而 x64 上的 Node 26 和 arm64 上的 Node 20 返回正确舍入的值。本台账中的排查与根因分析（RCA）是在参照程序所在的 macOS arm64 主机上与其并排运行的。`makeObstacle` 的外接 8 边形角点继承了该 ULP，所以三角形路由器的输入坐标与参照程序相差 ≤6e-14。对称的布局（同一层/环上大小相等的节点）使路由器的四边形在实数运算中**精确共圆**，所以精确的内切圆判定恰好处于刀刃边缘：输入的 ULP 翻转了它的符号，受约束 Delaunay 的对角线随之翻转，于是在参照程序中使 `Pshortestpath` 失败的通道多边形（“destination point not in any triangle” → 回退到普通样条）在移植版中成功了（反之亦然）。由此得到的样条曾相差约 0.2–0.5pt。自 graphviz!5265（[U12](#u12)）起，通道不再因舍入把顶点置于外部而失败，因此该类别的这一效应已经消失；翻转的对角线仍可能选出另一条通道。与（现已关闭的）**A3**/**A8** 是同类：位于 C 源代码语义之下的不可约浮点可移植性约束——要匹配，就需要在 JS 中复现 Apple libm 的 `sin`/`cos` 的精确舍入。

**16.1 重新基线。** 多重样条通道的几何缺少 clang 的 FMA 收缩（椭圆角点的被开方数、`mkCtrlPts`、`DIST` = sqrt(fmadd)、`line_intersect` 的点积）；`f66ac638`（`fix(neato): mirror fma contraction in multispline routing geometry`）镜像了它。twopi 和 neato 的 `241_0`——该类别曾把它们归因于下面的共圆平局——变为 **conformant**（接受已退役），而 sfdp 的 `42` 被证明根本没有平局（它是 A1 漂移，参见 [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)）。fdp 的 `241_0` 后来也变为 **conformant**，那是移植版在三角剖分上的第二次修复（边交换之后的面顶点顺序；参见下面的 fdp 段落）。circo 的 `241_0` 随 `fix(T28): use host libm cos/sin for the ellipse obstacle 8-gon` 变为 **conformant**：在 arm64 上，V8 的 `Math.sin(9π/8)` 与正确舍入的 libm 值相差 1 ULP，这使每个椭圆障碍物的一个角点发生移动并翻转了通道（接受已退役）。移植版现在从宿主 libm 的表中读取全部九个角点值，因此结果不再依赖运行时的 `Math.sin`。sfdp 的 `241_0` 由同一任务重新诊断，现在属于 A1（参见下面的 sfdp 段落）。

**受影响：** `2343`、`2239`、`share-b29`、`windows-b29`（twopi，每个有 1–2 处边标签位置差异——libm 的 1 ULP 出现在 `poly_init` 的单位顶点三角运算（`hypot`/`atan2`/`sin`）中，使一个节点计算出的高度比参照程序精确落在的最小尺寸钳制值多出 1 ULP，并通过 xlabel R 树加载中的 `floor()` 级联为单个标签候选的翻转。曾尝试正确舍入的 hypot 修复，并被证伪：它修好了 `2343`，却使 `2168_3` 出现回归，后者的八边形尺寸计算流经同一个调用，而参照程序在那里的值并不是正确舍入的——没有任何确定性的 hypot 策略能同时在两者上匹配参照程序）。
`2168_1` 原本属于这个类别，但在移植版模拟了参照程序经 fp 收缩的 `ccw`（pathplan 的 `triang.ts`）之后变为一致：它的通道失败由经 FMA 的 `pointintri` 顶点端点拒绝所决定，移植版能逐位复现这一点，所以 CDT 对角线的 ULP 平局不再在那里出现。自 graphviz!5265（[U12](#u12)）起，两侧的通道都不再失败，`2168_1` 在 neato、circo、fdp 和 sfdp 上与原生相等。

**为何接受（不可约性经受控实验证明）。** CDT 本身已被排除嫌疑：移植版的 `mkSurface` 是 GTS 0.7.6 增量插入的忠实移植（`cdt.c`：1→3 分裂 + 递归的 `swap_if_in_circle`，约束边预先创建且不可交换，`remove_intersected_*` + `triangulate_polygon` 的约束强制），并且一个链接**真实 GTS 库**、并以移植版逐位精确的路由器输入驱动的独立 C 测试程序，逐面复现了移植版的三角剖分（2168_1：22/22；241_0：185/185）。对两组输入集上的内切圆行列式做精确有理数求值，确认了符号翻转（移植版输入为 +1，参照程序输入为 −1）。剩下的变量——1 ULP 的三角函数差异——是通过直接比较 `Math.sin`/`sin` 的位模式隔离出来的。

**引擎轨道接受（`accepted-divergences-engines.json`）。**
<a id="a9-engine-track-twopi-circo"></a> twopi/circo 的 **xdot 引擎轨道**
（`parity-twopi.json` / `parity-circo.json`，原生 `dot -K <engine>
-Txdot` 参照程序，`test/corpus/engine-walk.ts`，以 ±0.01 做语义化绘制操作比较——参见 `test/golden/compare-xdot.ts`）独立于上文提到的 dot 引擎 SVG 调查，暴露出同一机制：twopi 的 `2239`（1 处绘制操作差异——`_ldraw_` 边标签文本位置翻转，即同一个 `poly_init` 单位顶点三角函数 ULP，经由 `floor()` xlabel R 树链条级联而成；`2343`、`share-b29` 和 `windows-b29` 原本在此条目下被接受，于 2026-07-11 被 `polylineMidpoint` 中忠实的 fmadd 收缩*修复*——见下面的 b29 族段落）以及 circo 的 `241_0`（41 处绘制操作差异，边 `1->2` 的路由贝塞尔曲线上 Δ≈0.2pt——同样是 CDT 对角线通道翻转；决策日志，2026-07-10 的 “CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed” 条目；**2026-10-23 退役**——自移植版对障碍物的八边形采用宿主 libm 的 `cos`/`sin` 起即为 conformant，参见上面的 16.1 重新基线）。该差异在引擎轨道层面通过
`test/corpus/accepted-divergences-engines.json` 被接受，并由 `parity-report.ts` 并入
`PARITY-twopi.md`/`PARITY-circo.md`——与 `accepted.ts` 为 dot 轨道的 `PARITY-dot.md` 所做的合并相同。

**circo `2475_2` 与 `2095_1` — 共圆 closestNode 的 hypot 平局（已修复）。** 在这个 10762 个节点的图中的一个 28 节点组件里，circo 的 `getRotation`
（`circpos.c:73-92`）通过 `hypot` 选出离布局原点最近的块节点，以决定子块的旋转。两个共圆的节点实际上是等距的；V8 正确舍入的 `Math.hypot` 与 Apple libm 的 `hypot` 对该距离的舍入相差 2 ULP，这翻转了严格的 `<`，选中了另一个节点，并使子块旋转/反射约 20°（18 个节点移动，最大 296.7pt；其余 10744 个节点逐位相同，块树、圆周顺序和每个 `centerAngle` 也是如此）。`2095_1` 也落在同一个平局上（2197 处绘制操作差异，三次刚性块旋转）。两者一直被接受到 2026-10-16；那天最近节点搜索改用移植版中 Apple `hypot` 的逐位精确模型（`src/common/libm-hypot.ts`），现在两者都符合。独立复现：
`.agent-notes/circo-2475-590-repro.dot`；完整根因分析：
`.agent-notes/circo-b81-2475-rca.md`。

**twopi `2470` — 被 xlabel R 树放大的径向坐标 ULP。**
（自 graphviz 16.1.2 起的历史：`2470` 随[渲染跳过](#render-skip-16-1-2)离开了所有引擎扫描，它的注册表条目已退役。
原生 `twopi` 仍然会渲染它。）
2470 是一个有 140 条边的图，其 HTML `<table>` 边标签聚集在几乎重合的径向锚点上。在 neato 家族中，边标签由贪心的 xlabel 放置器（`label/xlabels.c`）作为外部标签放置，它通过按 Hilbert 顺序排列的 R 树选出重叠最少的候选角点。移植版的样条和节点坐标在输出精度下与参照程序匹配（即使在 1e-7 下，样条/节点/包围盒差异也为零），但有一个节点的径向 `ND_coord.y` 相差约 2 ULP（Apple libm `sin`/`cos` 对 V8 `Math`）——远低于一致性标准，却恰好跨过 `objplpmks` 中 `floor(pos.y − sz.y/2)` 在 0 处的边界，使该对象的 R 树矩形翻转一个单位。Hilbert 顺序/树分组的变化使 `RTreeSearch` 剪掉了不同的分支，于是约 140 个标签各自吸附到相邻的候选角点（每处差异都是一个固定的（+宽度，−行高）步长）。放置器、对象顺序、矩形舍入、`CombineRect`（它忠实地镜像了 C 的 min-min 怪癖）以及 int32 Hilbert 键，都已分别验证是忠实的；差异来自上游的径向三角函数 ULP，与 twopi `1855` 出于同样的原因而不可约。2026-07-11 接受；完整根因分析：
`.agent-notes/twopi-2470-rca.md`（其中还记录了该 id 当天早上的“通过”是陈旧参照程序二进制文件造成的假象，而不是移植版的回归）。

**osage `1855` — 障碍顶点的 fp-contract 扩散（osage，已修复）。** 有别于上文 twopi 的 `1855` 径向镜像条目：在 osage 下，节点中心与参照程序逐位精确，而 110 处绘制操作差异是三条经障碍路由的边被放在了节点行的镜像一侧（X 逐位精确，Y 镜像）。来自
`circumscribed_polygon_corner_about_ellipse`（`neatosplines.c:301`）的八边形障碍顶点与 C 相差 3–4 ULP，因为 clang 的 `-ffp-contract=on` 把 `ellipse_tangent_slope`/`line_intersection` 中的 `a·b±c` 链融合成单次舍入的 FMA，而 V8 对每个运算都分别舍入：C 的融合舍入把一列沟槽角点 x 值收拢为一个逐位相同的双精度数（精确共线），移植版则把它拆成两个相差 1 ULP 的值。这翻转了可见性 `clear()` 的相切测试——沟槽不再被阻挡——增加了约 20 条可见性边，Dijkstra 于是把上/下同伦平局解决到了镜像一侧。受控实验：把 C 精确的障碍坐标注入其余部分保持不变的移植版，得到**零**条存在差异的边，从而完全排除了合法排布、可见性、Dijkstra 和样条这条链路的嫌疑；单独注入 C 的 libm `cos`/`sin` 则没有任何效果。2026-07-11 接受；完整根因分析：`.agent-notes/osage-spline-family-rca.md`。由 `af7e291b` 修复，它对参照程序的融合乘加建模：2026-12-16 的扫描中 osage `1855` 在 xdot、json 和 plain 上通过，因此其引擎、json 和 plain 条目已退役。同一次扫描退役了 fdp `2183`、`56` 和 `graphs-viewport` 的 json 条目，它们现在已一致。

**b29 族（twopi，已修复）。** 四个 b29 变体曾共用一个刀刃：`EqmtTyp` 边标签（`Node14732->Node14731`）曾处于一个精确的 placeLabels 边选择平局上，其结果曾取决于周围对象中 twopi 布局的 1 ULP 漂移。借助 `polylineMidpoint` 中忠实的 fmadd 收缩（states 族修复，2026-07-11），移植版的标签锚点变得与参照程序逐位相同，然而该平局在四个变体中的两个（`graphs-b29`、`linux.i386-b29`）上仍然得到相反的结果，而另外两个（`share-b29`、`windows-b29`）当时已一致——并且 `2343` 被接受的 A9 标签差异已完全消除。界限：1 处绘制操作，标签 y 方向 Δ12pt。2026-10-20 起，移植版中的每一次 Bezier 求值都改为经由同一个融合的 `bezier()`，因为 clang 会收缩 graphviz 的 `Bezier`（`e37e72f0`）。这消除了上游漂移：`graphs-b29` 和 `linux.i386-b29` 现在也已一致，它们的接受已撤销。完整根因分析：
`.agent-notes/twopi-states-rca.md`。

同样的 placeLabels 刀刃也曾出现在 **osage** 轨道上（2026-07-11 接受，完整根因分析：`.agent-notes/osage-small-tail-rca.md`）：
`linux.i386-b29` 和 `share-b29`（各有 2 处绘制操作差异——一个边标签的 x 锚点落在 878.28 而不是 841.06，围绕逐位相同的样条中点 859.67 对称放置，即 ±标签宽度的一半；这两个变体互为镜像）以及 `1652`（2 处绘制操作差异——两条边各自围绕相同的中点翻转一个标签锚点，一个在 x 方向，一个在 y 方向，样条和箭头逐位相同；参照程序渲染完整，所以这不是已知的原生超时抖动）。在每种情形中，边的几何当时都是逐位精确的，只有标签边选择的平局在 1 ULP 漂移的周围环境下得到了相反的结果。2026-10-20 的融合 `bezier()`（`e37e72f0`）同样消除了这一漂移：这三者现在都已一致，未被接受的 osage `2371` 也是如此，它们的接受已撤销。

osage 轨道带有 `polypoly` 三联组（`graphs-polypoly`、`share-polypoly`、`windows-polypoly`；2026-07-11 接受，完整根因分析见
`.agent-notes/patchwork-tail-rca.md`）：唯一出现差异的运算，是在一个扭曲四边形朝向 180 的顶点处裸露的超越函数 `cos(π+θ)`——V8 的 `Math.cos` 是正确舍入的，而 Apple libm 的 `cos` 带有与参数相关的 ±1 ULP 误差（所以只有在 libm 下 `|cos(π+θ)| ≠
|cos(θ)|`）；这 1 ULP 的节点尺寸差值进入 pack 的 `GRID`/`ceil`，打破周长平局，qsort 把两个组件放进了彼此的打包单元——这是整个节点的刚性互换，不存在形状或路由错误。没有任何确定性的改写可以复现非正确舍入的 libm 超越函数，这正是教科书式的 A9 形态。

2026-07-28 在更大的同类 `tree-graphs-directed-polypoly`（`graphs/directed/polypoly.gv`，属于 905 项全集中的新成员；112 处绘制操作差异，仅 osage）上确认了同一机制。出现差异的运算是同一个节点 `9004` 的 `cos(π+θ)` 1 ULP 位置——C 与移植版的 `bb.x` 值与最初的根因分析逐字节吻合——但在这个 76 节点的输入上，传播经由 osage 的 `arrayRects` 进行：`acmpf` 按原始的 `width+height` 之和对打包单元排序，libm 偏高 1 ULP 的宽度使 `9004` 严格排在其旋转后的同类 `9000/9002/9006` 之前，而 V8 正确舍入的值则留下一个精确的 4 路平局，由不稳定的 qsort 以不同方式排序——得到不同的行优先单元格、`9002`/`9006` 互换，以及一个列宽 `fmax` 级联使 8 个邻居在 x 方向发生移动。把 C 的节点尺寸与移植版的节点尺寸分别喂给移植版自己的 `arrayRects`，复现了扫描中 10 个移动的节点，其 x 方向增量逐字节吻合，闭合了因果链。

另有两个引擎轨道实例在 2026-07-11 找到根因并被接受（完整根因分析：`.agent-notes/circo-edge-tail-rca.md`）：twopi 的 `241_0`（6 处绘制操作差异，当时归因于与上文 circo 条目相同的 CDT 共圆内切圆平局；**已在 graphviz 16.1 退役**——自 `f66ac638` 起它已是 conformant，所以 14 点与 8 点通道的翻转是未镜像的 FMA 收缩，而不是平局）以及 circo 的
`windows-tree`（一条扇出边上有 10 处绘制操作差异——circo 的布局三角运算使 `node2.y` 比 `node8.y` 恰好高 1 ULP，围绕精确对称的值 18.0，而 `closestSide` 的 dyna 头端口选择在这个精确的平局上翻转 TOP/BOTTOM；节点位置和箱在其他方面与参照程序逐位相同；**2026-10-18 已撤销**——移植版的 DIST2 采用 clang 的融合形式后，像 C 一样判定这一精确平局，现已一致）。

**sfdp 引擎轨道 — `241_0`（2026-10-23 从 A9 重新归类为 A1；2026-12-24 退役）。** 自 graphviz!5265（[U12](#u12)、[#450](https://github.com/knowvah/dot-engine/issues/450)）起，它没有超过 0.01 pt 的差异：下述漂移仍然存在，只改变最后几位数字，因为两侧现在都为该图的每一条通道布线（原生有四个端点走了新分支）。本段其余部分是历史记录。
<a id="a9-sfdp-fp-ties"></a> sfdp 的 xdot 引擎轨道（`parity-sfdp.json`，
原生 `dot -Ksfdp -Txdot`，±0.5）曾把 `241_0` 列在这里，视为 CDT 共圆内切圆平局。`fix(T28)` 用带插桩的原生 sfdp 重新诊断了它：

- `241_0` — 边 1->2 上有 7 处绘制操作差异（`ptCount 8 vs 20`）。布局从第一个排斥力项开始漂移，此处 macOS libm 的 `pow(dist, 2)` 返回的值比正确舍入低 1 ULP（最粗层级，第 22 次迭代；参见布局保真度差距下的宿主 libm `pow` 条目），自适应冷却把它放大为刀刃上的位置，边 1->2 在这些位置上的路由方式不同。注入原生的 `pow` 值后，每一行跟踪输出以及最终的 xdot 都完全一致。注入位置后所见的路由残余，一部分是注入的假象，另一部分是障碍物八边形中 V8 的 `Math.sin(9π/8)`（在 arm64 上相差 1 ULP），移植版现在改用宿主 libm 的值（这一修复也使 circo 的 `241_0` 变为 conformant）。剩下的当时是 A1 漂移。

> **sfdp 的 `42` 从 A9 重新归类为 A1 漂移（graphviz 16.1 同步）。** 它此前在这里被列为 CDT/libm 内切圆平局。该任务发现并非如此（[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)）：先前的通道翻转是多重样条通道几何中移植版一侧的 FMA 错误移植，已由 `f66ac638`（`fix(neato): mirror fma contraction in multispline routing geometry`）修复；注入原生位置后，移植版现在精确复现原生的 xdot。剩余的残余（节点偏移 0.06-0.65 pt）是迭代漂移，其种子是最粗层级上 Apple libm 的 `pow(dist, 2)` 与移植版的 ARM `pow` 之间的一处 1 ULP 不一致，并被更细的层级放大——A1（参见 [A1](#a1-floating-point-determinism-force-directed-engines)）。

> **`2095` 从 A9 重新归类为 A1-drift（2026-07-22）。** 它此前在这里被列为“hypot 同类”（空名称节点 `""->"4"` 的边上低于 0.7pt 的漂移）。该残余是一个**测试工具的假象**：归因注入器的 `GVTS_POS` 正则要求至少一个名称字符，所以名为 `""` 的节点从未被注入，并牵连了它的两条关联边。在注入器被修复为匹配空名称之后（`(.+)`→`(.*)`，`src/layout/neato/splines.ts`），sfdp 的 `2095` 注入后**残余为 0**——纯粹是力导向漂移，由计算得出的 A1-drift 类别涵盖，而不是路由的浮点平局。其逐 id 的接受记录已从
> `accepted-divergences-engines.json` 中移除。（与下面 fdp 的 `2095` 是同一发现。）

**全新的受控实验（2026-07-21）。** 一项原生与 V8 的 `hypot` 探测
（`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`）：编译系统 C 的 `hypot`，并与 Node 的 `Math.hypot` 在有代表性的平边偏差输入上比较，6 个中有 2 个存在 1 ULP 的差异（Δ 7.1e-15 和 5.7e-14）——正是翻转细分计数的拆分阈值刀刃。不可约：没有任何可移植的 hypot 能复现 Apple libm（`arm-pow.ts` 对同一边界有先例）。`sfdp.241_0` 曾在此类别下被接受，自 T28 起属于 A1 漂移，现已退役（见上文）。`sfdp.42` **不**属于这个类别：它的注册表条目是 A1（`comparisons/sfdp-42.md`），而上面的探测并没有解释它。

**fdp** 的 xdot 引擎轨道（`parity-fdp.json`，原生 `dot -Kfdp -Txdot`，±0.5）此前把同一个图 `241_0` 显示为属于这一类别：注入参照程序精确的路由前位置后，一条边（`0->1#0`，maxΔ 3.39pt）上仍残留 11 处数值型 `unfilled_bezier` 差异，并被归因于共圆内切圆平局。该归因是错误的。`fix(T9): start swapped cdt faces at the new diagonal as gts does`（2026-10-22）发现了移植版一侧的误移植：GTS 的 `swap_if_in_circle` 把它的两个新面构造为 `gts_face_new(en, e5, e2)` 和 `gts_face_new(en, e3, e4)`（`cdt.c:509-511`），而 `gts_triangle_vertices` 按边的顺序读取一个面，因此原生版本将它们列为 (v3, v4, v2) 和 (v4, v3, v1)；移植版把两者都存成了旋转一位的顺序，多重样条路由器的 `triCenter` 按该顺序对顶点求和。顺序修正后，fdp `241_0` 在每条轨道上都与原生版本一致（xdot 通过，json conformant，plain 与 stderr 相同），其在 `accepted-divergences-engines.json` 和 `accepted-divergences-json.json` 中的条目已退役。相比之下，fdp 的 `2095` 是 **A1-drift，而不是 A9**：注入那个唯一的空名称节点（在归因注入器被修复为匹配 `""` 名称的节点之后），其残余归零——此前的“A9 尾部”是未被注入的空节点牵连了它的关联边。sfdp 的 `2095` 接受记录是同一个盲区——使用修复后的注入器对 sfdp 重新生成归因（2026-07-22），确认它同样注入后为 0，其接受记录已被移除（见上面的 `2095 reclassified` 说明）。

**sfdp `2168_3` — `poly_init` 中 Apple libm `sin` 的 1 ULP 差异（2026-12-24 已解决）。** 自 graphviz!5265（[U12](#u12)、[#450](https://github.com/knowvah/dot-engine/issues/450)）起，两侧都为该边布线且不输出任何内容，xdot 逐字节相同；`sin` 差异仍然存在，但不改变任何输出。本段其余部分是历史记录。**受影响：** sfdp `2168_3`（仅 stderr：移植版多输出一条 `Pshortestpath` 警告；xdot 引擎轨道遍历通过，因为双方都回退为直线）。 **差异：** `shapes.c:2329` 计算 `temp = GAP / sin(gamma)`（移植版 `src/common/poly-sizing.ts:379`）；当 gamma = 1.0092081171617377 时，macOS libm 返回 0.8464104077694533，V8 返回正确舍入的 0.8464104077694532（1 ULP）。该差异以路由器点 10/18、y 28.391789367446776 对 …78 的形式进入 multispline 路由器（`neatosplines.c:428,444` → `multispline.c:598`），共圆梯形（点 9、10、15、16）随后以另一条 Delaunay 对角线三角化，使边 1 的走廊多边形不同，`Pshortestpath` 在移植版的多边形上失败。 **接受理由：** 仅注入该 `sin` 值的对照实验使 stderr、三角形、多边形和 xdot 与原生一致（仅 `atan2` 不行）；sfdp 位置逐位相等，incircle 谓词、pathplan、`makeObstacle` 的 hypot 和轮廓环运算顺序均已排除。要匹配需要 Apple `sin` 的逐位精确模型，其源码未公开，可移植代码无法复现（与 `arm-pow.ts` 先例同一边界）。 **证据：** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md)，2026-10-20 T13 行。

---

### A10. 多米诺块打包中的 V8 `Map` 大小限制（`2784`，五个基于打包的引擎） {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**graphviz 16.1.3 中的状态：仍然有效，但自 2026-12-25 起不在扫描中且没有条目**（见本节最后一段）。16.1.3 对页面尺寸做饱和处理（[#358](https://github.com/knowvah/dot-engine/issues/358)，`lib/common/emit.c:init_job_pagination`），移植版也是如此，因此 `2783` 和 `2784` 在 `dot` 调查中为 conformant。该限制本身没有变化。移植版在全部五个引擎上对这两个 id 抛出 `Map maximum size exceeded`，在 xdot、`json` 和 imagemap 中如此（30 次运行 30 次，2026-12-14）。带补丁的 16.1.3 参照程序能完成：在 `circo` 处理 `2783` 时，它打印步长 2147483647 和 2 011 656 764 个单元格，与移植版达到的数字相同，常驻内存 68.4 GB（2026-12-15）。

本节其余部分描述的是 graphviz 16.1.2。

**受影响：** `circo`、`twopi`、`neato`、`fdp` 和 `sfdp` 上的 `2784` 和 `2783`。移植版在全部五个引擎的 xdot、`json` 和 imagemap 扫描中抛出错误。在 `plain` 扫描中，原生参照程序本身无法在扫描 300 秒的预算内完成，所以这些行是参照程序错误（`sfdp` `plain-ext` 上的 `2783` 是例外：原生版完成，而移植版抛出错误）。原生版在这些输入上需要 180 到 410 秒，所以机器负载较高时，`json` 或 imagemap 行也可能表现为参照程序错误。在 `dot`、`osage` 和 `patchwork` 上两者都通过。

`2783` 与 `2784` 形态相同，在 graphviz 16.1.2 中进入扫描。在 16.1.2 中，它的 15 个移植版错误行没有注册表条目，所以仪表板把它们显示为未被接受的移植版错误；`2784` 在 `twopi`、`neato`、`fdp` 和 `sfdp` 上的 `json` 行也是如此。自 `1ac8efd5` 起直到上述 16.1.3 条目为止，这 30 行都没有条目。

**发生了什么。** `lib/pack/pack.c` 把一个组件占用的单元格记录在一个 `PointSet` 中。对于 `2784`（一个高 3e16 pt 的单节点，`splines="ortho"`），忠实的整数 `step`/放置算术需要 2 011 656 764 个单元格；原生 16.1.0 用 482 秒完成，常驻内存 67.3 GB（峰值 101 GB）。移植版的 `PointSet` 是一个 JavaScript `Map`，V8 把它限制在 2^24 个条目，所以它抛出 `Map maximum size exceeded`。

**为何接受。** 这是位于代码之下的运行时限制，而不是逻辑缺口；原因是 `97fcccd8` 的忠实算术（在它之前，移植版算出的是一个很小的错误布局，从未触及该限制）。接受的结果是抛出错误而不是 `diverged` 判定，所以在 2026-12-26 之前，`accepted-divergences-engines.json`、`accepted-divergences-json.json` 和 `accepted-divergences-map.json` 中的条目声明 `verdict: "port-error"` 并附带 `errIncludes: "Map maximum size exceeded"`。证据：[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md)。

**自 2026-12-25 起从扫描中排除。** 对这五个引擎，两个 id 都在 `test/corpus/engine-exclusions.json` 中：原生每次要确认这一限制都需要数分钟和约 65 GB。它们的注册表条目已退役。这些 id 上的其他失败将不再出现在扫描中。

### A11. 退化输入下 GTS 的 Delaunay 面顺序 — 已关闭 {#a11-gts-delaunay-face-order-on-degenerate-input}

由 [U13](#u13) 关闭：参照程序在不使用 GTS 的情况下做三角剖分，并按一个固定顺序给出其面，移植版遵循该顺序（[#433](https://github.com/knowvah/dot-engine/issues/433)）。GTS 按以指针为键的表的顺序给面编号，因此原生自身的顺序在各次运行之间变化：在一个退化输入上运行 60 次得到 22 种输出。`test/triangulation/oracle.test.ts` 按顺序将这些面与 C 的进行比较。

### A12. 词法分析器错误没有 `<stdin>: ` 前缀 {#a12-no-stdin-prefix-on-lexer-errors}

**受影响：** 词法分析器（`aagerror`）向 stderr 报告的 DOT 语法错误。

**有何不同。** 读取标准输入的原生 `dot` CLI 会输出 `<stdin>: syntax error in line N …`；移植版输出相同消息，但没有 `<stdin>: ` 前缀。

**为何接受。** 仅当设置了 `InputFile` 时，`aagerror`（`lib/cgraph/scan.l:157`）才会加上 `InputFile: `。CLI 在读取标准输入时将其设为 `<stdin>`；移植版所对应的库入口 `agmemread` 不设置它，也就不输出前缀。移植版没有 CLI，因此没有可报告的 `InputFile`。stderr 探针在比较时会规范化该前缀。

### A13. 重放 `_background` 时被释放的填充色（svg） — 已关闭 {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 在 `emit_xdot` 重放完图的绘制操作之后、而不是之前，才释放渐变 `bgcolor` 的色标颜色（上游 issue [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)）。自身没有填充色的操作现在在原生输出中也打印渐变的第一个色标，移植版一直如此。`src/gvc/emit-xdot.test.ts` 和 `draw-replay-a13` 对两者做精确比较。

### A14. 每对兄弟簇一条辅助边（`2475_1`，dot） {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**受影响：** `dot` 上的 `2475_1`，一个包含 5 711 个兄弟簇的图。在 V8 的默认堆（参考主机上为 4 192 MB）下，移植版的渲染以 `JavaScript heap out of memory` 结束，因此 dot 调查只为这一个 id 提供更大的堆（`test/corpus/survey.ts` 中的 `PORT_HEAP_MB`）。

**发生了什么。** `separate_subclust`（`lib/dotgen/position.c:454`）为每一对 `rank` 范围重叠的兄弟簇向 x 坐标约束图添加一条辅助边，并且它们全部保持已分配状态，直到 `remove_aux_edges`。在 `2475_1` 中每一对都重叠：共 16 304 905 条边。原生 16.1.0 每条边约用 423 B，常驻内存峰值为 8.41 GB。移植版以相同的顺序构建相同的边（`separateSubclust`，`src/layout/dot/position-cluster.ts`）。

**为何接受。** 这种增长是 C 算法本身的，与兄弟簇数量的平方成正比，而仅原生程序的峰值就是 V8 默认堆的两倍。移植版自身的那一部分已经消除：一条辅助边原先要 995 B，因为每条边还带有两个 `Port` 对象和一个空的属性 `Map`；现在是 458 B。表中 `cN` 是 `2475_1` 的前 N 个簇，每个单元格给出常驻内存峰值和运行时间。

| 输入 | 簇对 | 原生 16.1.0 | 修复前的移植版 | 移植版 |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

证据：[issue #145](https://github.com/knowvah/dot-engine/issues/145)。

### A15. svg 的 `fill=` 和 `stroke=` 中被转义的颜色字符串 {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**受影响：** svg 输出：颜色列表的第一项是已知颜色名，后面的项含有 `"`、`&`、`<` 或 `>`，出现在点节点的填充或箭头的填充上，例如 `fillcolor="red:\" onclick=\"x"`。

**有何不同。** 对 svg 而言，已知颜色名会保留整个列表字符串，原生把它原样写入属性（`svg_print_paint`，`plugin/core/gvrender_core_svg.c:126`），于是 `"` 结束了该属性，`onclick="x"` 成为独立的属性：`<ellipse fill="red:" onclick="x" …>`。移植版对该字符串做 XML 转义：`<ellipse fill="red:&quot; onclick=&quot;x" …>`。文本填充（`svg_textspan`）以同样方式转义。不含这四个字符的颜色字符串，按字节与原生写出的完全一致。

**为何接受。** 这是一项安全修复，由维护者裁定（#319，2026-12-11）做出，取代了“只有已携带的上游修复才可改变移植版行为”的 ADR-0003 规则：原生的输出会让不受信任的 DOT 向 SVG 添加属性，例如事件处理程序。上游 issue：https://gitlab.com/knowvah/graphviz/-/work_items/20。`src/render/svg-color-sink.test.ts` 固定了探针 `plans/issue-319-render-audit/harness/probes/review/color-sink.gv` 的转义后输出。

---

### A16. xdot 字符串末尾的部分字符会被丢弃 {#a16-partial-character-in-an-xdot-string}

**受影响：** 手写或由其他工具写出的 xdot 文本，且某个字符串的字节数在一个多字节字符内部结束。这类文本有三个来源：`_background`；`-Tjson` 读回的已存储绘制属性（例如 `_tldraw_`）；以及因渲染器没有替换而由 `getDrawOps` 读取的属性（例如不可见节点上的 `_draw_`）。Graphviz 从不写出这样的字节数。目前没有已知的语料库输入含有这种情况。

**有何不同。** 字符串在其最后一个完整字符处结束。原生（`lib/xdot/xdot.c:parseString`）还保留下一个字符的前几个字节，它们不是有效的 UTF-8：`T 1 2 0 5 1 -ÿ` 在移植版中文本为 `""`，在原生中为单个字节 `C3`。提及该字符串的消息也随之改变：对于 `S 5 -bold中`，原生警告样式 `bold` + `E4` 不受支持，而移植版读到受支持的样式 `bold`，不打印任何内容。操作数量和解析错误标志相同：两者都停在该字节数处并丢弃其后的操作，不给出警告。

**为何接受。** 维护者对 [#330](https://github.com/knowvah/dot-engine/issues/330) 的裁定：操作流遵循 C，部分字符被丢弃。`src/xdot/parse-string-bytes.test.ts` 按 libxdot 的输出将其固定。

### A17. 拓扑鱼眼：在 C 除以零之处给出有限位置 {#a17-topological-fisheye}

**受影响：** 仅 `@knowvah/dot-engine/topfish`，针对以下的图：只有一个节点的图、节点全部位于同一处或同一直线上的图，或同一处节点过多、使整个邻域（至多 41 项）没有范围的图。

**有何不同。** Smyrna 的 `rescale_layout_polar`（`lib/topfish/rescale_layout.c`）除以布局的高度以及每一项周围的平均边长，当其中之一为 0 时给出 NaN 或无穷大。移植版总是给出区域内的有限位置。当位于焦点上的节点多于 `fineNodes` 个时，它还把焦点作为单独的一项显示，而 C 可能把它合并掉。有四件事不影响哪些图像是正确的，但会使移植版的图像与某次 Smyrna 运行不同：邻居的顺序（C 的顺序随内存地址而定）、共圆点的两条对角线之间的选择、随机数（这里是固定的），以及区域（不截断为整数）。

**为何接受。** 查看器无法在 NaN 处绘制节点。[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) 列出了每一处差异及其理由。`test/topfish/oracle.test.ts` 将每一步与 C 的进行比较，并固定了 C 对哪些图给不出有限位置；`src/topfish/topfish.test.ts` 在同样的图上检查移植版给出的位置。

### A18. 重叠消除：同一圆上各点的 Delaunay 边 — 已关闭 {#a18-delaunay-edges}

由 [U13](#u13) 关闭：参照程序现在遵循与移植版相同的规则（[ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)），全部 14 个已接受的 xdot 行通过，它们的 `json`、imagemap 和 `plain` 行也通过。没有剩余条目。从 2026-12-23（[#430](https://github.com/knowvah/dot-engine/issues/430)）到那时为止，移植版从共圆的四个点中编号最小的点引出对角线，而原生取 GTS 恰好得到的那一条；并且移植版保留了 GTS 漏掉的凸包边。[比较页面](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md)保存了记录。

---

## 携带的上游修复（U 系列） {#u-series}

一致性参照程序是 graphviz 16.1.3 加上 `test/corpus/oracle-patches/` 中的补丁（[ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md)、[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)）。U1 的修复在 16.1.3 标签之后合并到上游，即 `e0c59b69a`（graphviz 17.0.0）。现在携带的补丁就是这个合并后的提交，cherry-pick 到 16.1.3 标签上。
一行只有在其上游合并请求提交之后才进入 U 系列（ADR-0003，D2）；从那时起携带该补丁，移植版跟进 C 的修复。仅以 fork 分支或 fork issue 形式存在的修复留在原处（例如在 A15 或第 10 部分之下）。U 系列条目不是已接受的差值：移植版与带补丁的参照程序一致，当该修复进入我们固定的发布版本时，补丁即被移除。

U2 至 U4 于 2026-12-12 携带，早于移植（[#374](https://github.com/knowvah/dot-engine/issues/374)）。移植版自 [#376](https://github.com/knowvah/dot-engine/issues/376) 起跟进 U2，自 [#377](https://github.com/knowvah/dot-engine/issues/377) 起跟进 U3，自 [#378](https://github.com/knowvah/dot-engine/issues/378) 起跟进 U4。

| U# | 修复 | 上游（MR/issue） | 补丁 | 状态 | 移除时机 |
|---|---|---|---|---|---|
| U1 {#u1} | `-Tplain` 和 `-Tplain-ext` 中的 `canon` 在打印无需加引号的标签时不再读取已释放的内存（[#266](https://github.com/knowvah/dot-engine/issues/266)） | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch`（上游 `e0c59b69a`） | 已在上游合并（17.0.0），已携带到 16.1.3 上 | 固定版本移到包含 `e0c59b69a` 的发布版本时 |
| U2 {#u2} | 同时处于一个簇和一个 rank 集合中的节点，无论两者在输入中谁先出现，都离开该簇，因此簇与 rank 集合不再被合并：`rank.c:collapse_sets` 先处理 rank 集合再处理簇。改变 1308、1308_1、1514、1581、2521、2759、2759_1、2760、2761、2761_1、2762、2762_1 和 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch`（上游 `7bc51aef8`） | 已在上游合并，已携带到 16.1.3 上；移植版自 [#376](https://github.com/knowvah/dot-engine/issues/376) 起跟进 | 固定版本移到包含该合并修复的发布版本时 |
| U3 {#u3} | 同时被约束到第一层和最后一层的集合留在第一层，并给出警告，而不是形成环（`trouble in init_rank`）：`rank.c:minmax_edges`。集合以 `min` 或 `source` 位于第一层，以 `max` 或 `sink` 位于最后一层。改变 1328 和 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch`（上游 `4807dd738`） | 已在上游合并，已携带到 16.1.3 上；移植版自 [#377](https://github.com/knowvah/dot-engine/issues/377) 起跟进 | 固定版本移到包含该合并修复的发布版本时 |
| U4 {#u4} | `concentrate=true`：合并边的箭头端裁剪到它们自己的节点，进出簇的重复边只绘制一次，通向节点不同端口的边不再被丢弃。改变 2764、2764_1、2765、2765_1 和 graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`、`0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`、`0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch`（上游 `864ff4d98`、`9d92fadfd`、`8ef1a9aee`） | 已在上游合并，已携带到 16.1.3 上；移植版自 [#378](https://github.com/knowvah/dot-engine/issues/378) 起跟进 | 固定版本移到包含该合并修复的发布版本时 |
| U5 {#u5} | neato 在单条边布线失败时不再把一个多边形释放两次或造成泄漏：`multispline.c:genroute`、`neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`、`0008`、`0009`（上游 `6ff8b0fc9`（不含其插件修订号递增）、`842a7cf1f`、`54fcdfaab`） | 已在上游合并，已携带到 16.1.3 上；仅涉及内存，无需移植 | 固定版本移到包含该合并修复的发布版本时 |
| U6 {#u6} | 维度多于节点数的 `mode=hier` 不再写越过方向向量：`stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010`（上游 `7ca2a9cbe`） | 已在上游合并，已携带到 16.1.3 上；移植版跟进 | 固定版本移到包含该合并修复的发布版本时 |
| U7 {#u7} | 搭配 `model=circuit` 或 `model=mds` 的 `mode=KK` 按节点 id 而非序号索引其矩阵。`model=circuit` 现在在连通图上给出 circuit 布局；此前它总是发出警告并使用最短路径：`circuit.c:circuit_model`、`neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012`（上游 `4e1ec91f8`） | 已在上游合并，已携带到 16.1.3 上；移植版跟进 | 固定版本移到包含该合并修复的发布版本时 |
| U8 {#u8} | fdp 在释放派生图时清除派生节点指针，并在簇布局失败时释放派生图：`fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`、`0013`、`0014`、`0015`（上游 `e1cdadf8f`、`5d3e7ce8d`、`a8503da7c`、`92b342996`） | 已在上游合并，已携带到 16.1.3 上；移植版也清除它们，输出无变化 | 固定版本移到包含该合并修复的发布版本时 |
| U9 {#u9} | `gvpack` 不让它的簇克隆进入输入记录，并且只在出错时停止，警告时不停止 | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`、`0017`、`0018`（上游 `9f697e4cc`、`b257aea96`、`ff376b9dd`） | 已在上游合并，已携带到 16.1.3 上；`gvpack` 未移植 | 固定版本移到包含该合并修复的发布版本时 |
| U10 {#u10} | `TB_balance` 用 64 位累加边权重：`common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019`（上游 `fc6e494c4`） | 已在上游合并，已携带到 16.1.3 上；无需移植：移植版以双精度数累加权重，不会回绕 | 固定版本移到包含该合并修复的发布版本时 |
| U11 {#u11} | Prism 重叠消除只在两个节点确实重叠时才认为它们重叠。自 Graphviz 12.0.0 起，任意两个高度相近的节点都被计入，无论相距多远，因此 prism 一直把它们分开，无法缩小一个本有余地的布局。NaN 位置不再使扫描崩溃：`overlap.c:get_overlap_graph`、`comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`、`0026` | 已提交 | 固定（pin）到包含它的发布版本时 |
| U12 {#u12} | 因舍入误差而落在路由多边形外侧一点（小于 1e-6）的边端点不再使 `Pshortestpath` 失败：由最近的三角形接收它。此前，dot 丢失该边，其他引擎则把它以及所有平行边画在同一条回退路径上：`shortest.c:Pshortestpath`、`findtri`；`triang.c:ccw` 变为 `area2`。在 dot 上改变 graphs-structs、tree-doc-dotguide-structs、tree-doc-infosrc-record 和 tree-graphs-directed-structs，在 circo、twopi、neato、fdp 和 sfdp 上改变 2168_1 至 2168_4、241_0、241_1、42 和 tree-graphs-undirected-ngk10_4 中的一部分 | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`、`0028` | 已提交；移植版自 [#450](https://github.com/knowvah/dot-engine/issues/450) 起跟进 | 固定（pin）到包含它的发布版本时 |
| U13 {#u13} | Delaunay 三角剖分不再使用 GTS。它是精确的，对共圆的点从编号最小者引出对角线，并且每次运行结果相同。它服务于 prism 重叠消除、sfdp 的 `smoothing` 以及绕开障碍物的边路由，在后者中不同的三角形可能给出不同的路由：`delaunay.c:delaunay_tri`、`get_triangles`、`UG_graph`、`mkSurface`；新增 `triangulation.c`、`delaunator.c`、`constrained.c`、`predicates.c`。终结 A11 和 A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` 至 `0036` | 已提交（后三个为草稿）；移植版自 [#433](https://github.com/knowvah/dot-engine/issues/433) 起跟进 | 固定（pin）到包含它的发布版本时 |

**U1 的历史。** 在补丁 0001 之前，被释放的标签是一个已接受的参照程序缺陷（类别 A4，“canon() use-after-free”）。`canon`（`lib/common/output.c`）在返回字符串之前就释放了 `agstrdup` 的引用，因此对于诸如 `\N` 后接其他文本的内容，原生打印空标签或垃圾标签。移植版打印正确的文本。带补丁的参照程序也打印该文本。依赖于它的 64 个已接受 `plain` 条目中，有 57 个已退役：除 `graphs-b56` 外，每个引擎上的每个 id。7 个 `graphs-b56` 条目以新的理由保留：原生在 `charset=latin1` 下写出该标签的原始 Latin-1 字节，而移植版打印 UTF-8。#207 也退役了这 7 个：使用字节输入时，移植版写出同一个原始字节（[A5](#a5-invalid-input-bytes-encoding-representation)）。
上游在源头修复了该缺陷：合并的 `e0c59b69a` 使 `agstrcanon`（`lib/cgraph/write.c`）总是返回调用方的缓冲区，在 16.1.3 上该提交取代了原先的 `output.c` 补丁。

## 待处理的 16.1.1 移植 {#pending-16-1-1-ports}

参照程序已从 graphviz 16.1.0 迁移到 16.1.1（[ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)）。下面每一项上游变更都会让一些 id 偏离移植版，而移植版在这些地方仍遵循 16.1.0，直到该变更被移植。计数来自重新建立基线时的分类（`plans/graphviz-16-1-1-rebaseline/classification/`），该分类把两个参照程序之间每一处判定变化都追溯到了原因。这些不是已接受的差异：每一项都是其 issue 上尚未完成的工作。

| issue | 上游变更 | 在 16.1.1 中发生变动的 id | 引擎 |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` 会跳过传入平边受约束的 rank | 34 个调查 id 从 conformant 变为 diverged（23 个）或 structural-match（11 个），其中包括 `2368` 和 `2592`；`2854_1` 和 `2855` 在原生版本中不再挂起，现在是 conformant。Golden：`dot-newrank-cluster-ranksame`、`dot-pack-flat-label` 以及 10 个 `pt-issue-*` 夹具（`test/golden/known-failing.json`） | `dot`; 这 34 个 id 也会退出所有采用调查中 conformant id 的引擎遍历 |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | 来自 libc `rand()` 的 ortho 线段排列 | 6: circo `1658` (现在是预言机错误), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` 在主体的节点之后按创建顺序写出边 | 2: `1514`, `1581` | `-Tdot`, `-Txdot` 输出 |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | 辅助边过长时让布局失败 | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` 为 abomination rank 统计带标签的非相邻 `other` 边 | 1: `2723` (原生版本在 16.1.0 中崩溃；现在以退出码 1 退出并生成 SVG，移植版尚未生成) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | 拒绝所有盒子都已退化的路径 | 1: `2778` (与 `2723` 模式相同) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | 未记录的 `compact` 属性被移除 | 没有语料库 id; Golden `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | 16.1.1 其余的行为变更 | 语料库和 golden 中均没有 | — |

触及每项变更的输入记录在 [#148](https://github.com/knowvah/dot-engine/issues/148) 中。

**graphviz 16.1.2 中的状态：** 此表中的每个 issue 都已关闭，其变更均已移植。该表作为历史保留。
#158 的 34 个 id、#160 的 4 个、`2783`（#164）以及 16.1.1 新增的 14 个输入在 `dot` 上再次为 conformant，并已回到每个扫描中。

## 16.1.2 移植 {#pending-16-1-2-ports}

参照程序已从 graphviz 16.1.1 迁移到 16.1.2（[ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)）。重新建立基线时的分类（`plans/graphviz-16-1-2-rebaseline/classification/`）把每个发生变化的结果都追溯到了原因。只有两项上游变更会改变语料库结果：下一节描述的渲染跳过，以及 `mapc` 变更。两者都不是已接受的差值。`mapc` 变更已移植（[#303](https://github.com/knowvah/dot-engine/issues/303)）：`mapc` 现在在簇映射中查找边端点的名称，并在 `is_a_cluster` 成立时保留该簇，因此指向 `cluster=true` 簇或大小写不同的簇的端点会像原生一样成为簇边。它唯一的语料库 id 是 fdp `2717`（原生在 16.1.1 崩溃，在 16.1.2 能渲染），此前多出一个节点 `domestic_cats`；现在它在 svg、xdot、`-Tdot`、`plain` 和 `json` 上等于原生的多数布局，imagemap 原本就已 conformant。原生的 `2717` 是非确定的：每种格式抽样 20 次，它给出两种布局之一，多数布局占 13 次（`plain`）到 18 次（`json`）（`plans/issue-303-mapc-is-a-cluster/harness/survey.md`）。渲染跳过没有移植（[#299](https://github.com/knowvah/dot-engine/issues/299)）：移植版保持 libgvc 的行为，在布局错误之后仍然渲染。它的 26 个 `dot` 调查 id 和 5 个引擎 id 是参照程序错误，3 个 golden 保留其 16.1.1 参考；参见 [16.1.2 渲染跳过](#render-skip-16-1-2)。

Graphviz 16.1.2 新增七个输入。[#298](https://github.com/knowvah/dot-engine/issues/298) 把其中六个接纳进语料库：`2745`、`2762`、`2762_1`、`2764`、`2764_1` 和 `2870_3`。`2762`、`2762_1`、`2764` 和 `2764_1` 在 svg、xdot、`-Tdot`、`plain`、`json` 和 imagemap 上为 conformant；`2745` 在带补丁的参照程序采用 graphviz!5211（[U3](#u3)）之前是一个渲染跳过。`2764` 和 `2764_1` 是上游针对节点没有入边或出边时 `conc_slope` 回退的输入，[#301](https://github.com/knowvah/dot-engine/issues/301) 移植了该回退：在这两个输入上，移植版随后像 16.1.2 一样约束了一条边的末端斜率，而绘图相同，因为该斜率所塑造的那段路由位于箭头端节点内部。当时语料库的 21 个 `concentrate=true` 输入（`dot` 上 126 个 id 与格式的行）包括这两个在内，输出都没有变化。自 graphviz!5212（[U4](#u4)）起，触发该回退的重复边不再布线，因此两个输入都不再到达那里。`2870_3` 在移植版中曾抛出错误，直到 [#300](https://github.com/knowvah/dot-engine/issues/300) 移植了在原生中修复它的变更（`flat_edges` 在 `other` 扫描中跳过自环，因此带标签的 rank 0 自环不再添加一个空层级）；它现在在同样的六种格式上为 conformant。第七个 `2760` 曾作为 `oracle-crash` 被隔离：原生 16.1.2 在它上面因段错误而退出，上游把它的测试标记为预期失败。带补丁的 16.1.3 参照程序能渲染它（[U2](#u2)），移植版自 [#376](https://github.com/knowvah/dot-engine/issues/376) 起在同样的六种格式上与之相等，因此 [#357](https://github.com/knowvah/dot-engine/issues/357) 接纳了它。未打补丁的 16.1.3 在它上面仍然因段错误而退出。

[#298](https://github.com/knowvah/dot-engine/issues/298) 还接纳了六个曾作为 `oracle-crash` 隔离、但并不使参照程序崩溃的输入：`2746`、`2761`、`2761_1`，以及 `tests/` 之外的三个文件 `tree-doc-infosrc-record`、`tree-doc-dotguide-structs` 和 `tree-graphs-directed-structs`。原生 16.1.2 在每个输入上都因布局错误以 1 退出，因此六个都是渲染跳过；`2761` 和 `2761_1` 自参照程序携带 [U2](#u2) 起能够渲染，三个 `tree-*` id 自它携带 [U12](#u12) 起能够渲染。

**graphviz 16.1.3 中的状态：** [#298](https://github.com/knowvah/dot-engine/issues/298)、[#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
和 [#314](https://github.com/knowvah/dot-engine/issues/314) 已关闭并已移植，[#299](https://github.com/knowvah/dot-engine/issues/299) 则以未移植关闭（渲染跳过，见下一节）。

## 16.1.3 移植 {#pending-16-1-3-ports}

参照程序已从 graphviz 16.1.2 迁移到 16.1.3
（[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)）。
重新建立基线时的分类
（`plans/graphviz-16-1-3-rebaseline/classification/`）把每个发生变化的结果都追溯到了原因：
16.1.3 的一项变更、main 上的一次移植提交、一个过时的注册表，
或原生版的波动。两项上游变更会改变语料库结果。两者都不是已接受的差异；
除非其行注明已移植，否则每一项都是其 issue 上尚未完成的工作，由
[#363](https://github.com/knowvah/dot-engine/issues/363) 跟踪。

| issue | 上游变更 | 在 16.1.3 中发生变动的 id | 引擎 |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` 和 `init_job_pagination` 饱和（`f9c0849b3`、`9602a6669`） | 2: `2783` 和 `2784`，在 `dot` 调查中 conformant → structural-match。两者都离开每个扫描（56 行）。已移植：两者在 `dot` 上重新与原生相等，表格在下一次调查时改变 | `dot`；每个引擎扫描都失去它们 |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp 的 `deriveGraph` 和 `genPorts` 按 `ND_id` 给节点排序（`eb0eda57c`，upstream 2879） | 7 个 id 上的 10 行，在 16.1.2 中全部为 oracle-nondeterministic，现在为确定。`1652`、`2108`、`2371` 和 `2475_2` 通过；`2475_1` 因求解器漂移而存在差异；在 `json` 上，`share-b124` 为 conformant，`tree-doc-infosrc-plugins` 为已接受。移植版已像 16.1.3 一样按创建顺序排序 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359)、[#360](https://github.com/knowvah/dot-engine/issues/360)、[#361](https://github.com/knowvah/dot-engine/issues/361)、[#365](https://github.com/knowvah/dot-engine/issues/365) | `basic_merge` 权重饱和（#359：已移植，连同 `basic_merge` 和 `merge_oneway` 的其余部分。合并权重超过 INT_MAX 的图过去抛出错误，现在能绘制。其他权重和自 [#403](https://github.com/knowvah/dot-engine/issues/403) 起像原生一样回绕：`merge_chain`、`group` 因子和 newrank 的 `merge`。回绕成负权重的和抛出 32 位限制错误，原生在该处崩溃或以 1 退出；见 [#397](https://github.com/knowvah/dot-engine/issues/397)）；`_background` 文本操作；`parseString` 转义反斜杠（#361：解析已移植，随 [#330](https://github.com/knowvah/dot-engine/issues/330) 完成；它在 `_background` 中供给的文本操作在 #360 之前不绘制）；`pack` 把 `sortv` 读作无符号数（#365：已移植。负的 `sortv` 现在回绕，使其分量排在最后，与原生一样；移植版过去把它读作 0 并排在最前。读取遵循 macOS libc，它最多读取数字的 512 个字符，而 glibc 没有此限制，因此在 Linux 上构建的参照程序对更长的 `sortv` 读法不同。dot 的分量只能从用户的 `_cc_<n>` 子图获得 `sortv`，移植版尚未复用它，[#349](https://github.com/knowvah/dot-engine/issues/349)） | 语料库扫描和 golden 中都没有 | `dot`；xdot；xdot；`pack` |

### 16.1.3 输入 {#inputs-16-1-3}

Graphviz 16.1.3 新增七个输入：`2750`、`2753`、`2754`、`2879`、`2880`、`xdot_span` 和 `xdot_slash_span`。它们作为 `pending-input` 被隔离，直到 [#357](https://github.com/knowvah/dot-engine/issues/357) 将其与 `2760`（上一节）一起接纳。

- **在 `dot` 上为 conformant：** 其中六个以及 `2760` 在 svg、xdot、`-Tdot`、`plain`、`json` 和 imagemap 上等于带补丁的原生 16.1.3。
  - `2753` 和 `2754` 是同一个输入的两份：`flat_edges` 搭配 `nslimit1=0`。
  - `2880` 使用 `splines=ortho`。
  - `xdot_span` 和 `xdot_slash_span` 在两侧都不绘制 `T` 操作。上游针对 `xdot_slash_span` 的第二步（`neato -n1`）有待 [#399](https://github.com/knowvah/dot-engine/issues/399)。
- **`dot` 上的 `2750`：** 原生以 1 退出且没有输出。该退出来自库，而不是 `dot` 命令的渲染跳过（下一节）：`lib/common/ns.c:x_cutval` 报告 `Error: overflow when computing edge weight sum` 并退出。移植版打印同样的一行并抛出 `RenderError`（`src/layout/dot/ns-range.ts:cutvalOverflow`）。因此它的调查行记为 `oracle-error`。
- **其他引擎：** 在其他七个引擎上，全部八个 id 在同样的六种格式上与原生相等，以下除外：

| id | 引擎 | 差异 | 原因 | issue |
|---|---|---|---|---|
| `2753`、`2754` | `sfdp` | 三角形以另一个朝向绘制 | [A1](#a1-floating-point-determinism-force-directed-engines)：`spring_electrical_embedding` 中的 `pow(dist, 2)` 在 macOS libm 与移植版的 `pow` 中对一个近似平局的舍入不同；`pcp_rotate` 把该漂移变成旋转 | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | 位置漂移至多 0.037 pt | A1，同一个 `pow` 近似平局 | [#257](https://github.com/knowvah/dot-engine/issues/257) |

这八个 id 还没有调查或扫描行。它们将在维护者下一次完整运行时进入调查和扫描。分类记录为 `plans/issue-357-corpus-1613-inputs/classification.md`。

## 16.1.2 渲染跳过（不移植，#299） {#render-skip-16-1-2}

Graphviz 16.1.3 保留了这一跳过；本节中的计数为 16.1.3 下的数据。

自 graphviz 16.1.2 起，布局报告错误时 `dot` 命令不再渲染（上游提交 `19b33b581`，`cmd/dot/dot.c:main`）：它以 1 退出，且不写出任何内容。Graphviz 16.1.1 同样以 1 退出，但会写出布局到一半的文档。移植版仍像 16.1.1 那样渲染这些输入。

维护者对 [#299](https://github.com/knowvah/dot-engine/issues/299) 作出裁定：不移植。在布局错误（错误级别的 `agerr`）时，原生 `dot` 16.1.2 不写出任何内容并以 1 退出。移植版渲染该图，并通过 `console.error` 或向用 `agseterrf` 设置的处理器报告错误，就像 libgvc 的 `gvLayout` 后接 `gvRender` 那样。在报告错误之后渲染出的图来自中途失败的布局，因此可能不完整。

想要 `dot` 那种跳过的程序可以基于错误报告自行实现：用 `agseterrf` 安装处理器，渲染，恢复先前的处理器（该调用返回它），并在处理器收到过 `"Error"` 片段时丢弃该图。每条消息分片到达处理器：级别（`"Error"` 或 `"Warning"`），然后是 `": "`，然后是文本。处理器是进程范围的，而不是按次渲染的，并且取代控制台：没有处理器时，错误输出到 `console.error`，警告输出到 `console.warn`。

- 上游变更在命令中，而不在库中。在 `cmd/dot/dot.c:main`（16.1.2 的第 70-77 行）中，遍历输入图的循环在 `gvLayoutJobs` 之后调用 `agreseterrors()`，只有当它返回 0 时才调用 `gvRenderJobs`。`-P` 分支（`gvPluginsGraph`，第 61-63 行）仍然不做该检查即布局和渲染。`agreseterrors`（`lib/cgraph/agerror.c:185`）返回自上次重置以来 `agerr` 见到的最高错误级别并将其清除，因此警告不会跳过渲染，而错误会。
- 没有任何库函数调用 `agreseterrors`。在 16.1.2 中，它的调用方是 `dot`（`cmd/dot/dot.c:71` 和 `:75`）和 Qt GUI `gvedit`（`cmd/gvedit/csettings.cpp:405`），即两个程序。
- 因此，链接 libgvc 并先调用 `gvLayout` 再调用 `gvRender` 的程序，在布局错误之后仍然得到图。移植版是一个库，做 libgvc 所做的事。

探针为 `digraph { ordering=bogus; a -> b }`（`plans/issue-299-render-skip-docs/harness/`）：

| 构建 | 退出码 | 输出 | 错误报告 |
|---|---|---|---|
| 带补丁的原生 `dot` 16.1.2，`-Tsvg` | 1 | 0 字节 | stderr `Error: ordering 'bogus' not recognized.` |
| 带补丁的原生 `dot` 16.1.1，`-Tsvg` | 1 | 1306 字节 | 同一行 |
| 移植版，`renderSvg(src, 'dot')` | n/a | 1294 字节，2 个节点 | `console.error`：`Error: ordering 'bogus' not recognized.` |
| 移植版，用 `agseterrf` 设置了处理器 | n/a | 图 | 处理器收到 `"Error"`、`": "`、`"ordering 'bogus' not recognized.\n"` |

没有原生文档就无从比较，所以下面每一行都是参照程序错误，不是差异，也不是已接受的差值。并非每个 `oracle-error` 行都是渲染跳过：`2750` 的原生退出来自库（[16.1.3 输入](#inputs-16-1-3)），因此它不在此表中。

**`dot` 调查，26 个 id**，按布局报告的第一个错误分组。其中 25 个在 16.1.1 时已在调查中（除 `2781` 和 `2781_1` 是 structural match 外全部为 conformant）。另 1 个由 [#298](https://github.com/knowvah/dot-engine/issues/298) 接纳：`2746`。在 16.1.3 重新运行的调查把它记为参照程序错误。

| 第一个错误 | id |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470` |
| `in routesplines, Proutespline failed` | `2746` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2` |

另有四个 id，`1581`、`2761`、`2761_1` 和 `2825`，在带补丁的参照程序采用 graphviz!5195（[U2](#u2)）之前在表中（`install_in_rank`，以及 `rebuild_vlists: lead is null for rank 1`）。原生现在能渲染这四个，移植版自 [#376](https://github.com/knowvah/dot-engine/issues/376) 起与之相等。它们的调查行在下一次完整调查之前仍是参照程序错误。在 `2761` 和 `2761_1` 上移植版过去会抛出错误，因为打包分量的布局忽略了一个失败的交叉最小化步骤（[#235](https://github.com/knowvah/dot-engine/issues/235)）。该差距在代码中仍然存在，但没有已知输入还能到达它。

另有两个 id，`1328` 和 `2745`，在带补丁的参照程序采用 graphviz!5211（[U3](#u3)）之前在 `trouble in init_rank` 行中。原生现在能渲染两者并给出警告，移植版自 [#377](https://github.com/knowvah/dot-engine/issues/377) 起与之相等。它们的调查行在下一次完整调查之前仍是参照程序错误。

另有四个 id，`graphs-structs`、`tree-doc-infosrc-record`、`tree-doc-dotguide-structs` 和 `tree-graphs-directed-structs`，在带补丁的参照程序采用 graphviz!5265（[U12](#u12)）之前在 `Pshortestpath failed` 行中。原生现在为它们的记录端口边布线，移植版自 [#450](https://github.com/knowvah/dot-engine/issues/450) 起与之相等。它们的调查行在下一次完整调查之前仍是参照程序错误。`1332` 和 `2470` 在两侧仍然失败：先出现 `triangulation failed`，到那时为止生成的三角形距端点 9.8 和 450 pt。
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

自 [#302](https://github.com/knowvah/dot-engine/issues/302) 起，移植版像原生一样报告 `2746` 的 `in routesplines, Proutespline failed` 和 `lost 00 1 edge`，并且在原生不写出任何内容之处仍写出文档（渲染跳过，不移植，[#299](https://github.com/knowvah/dot-engine/issues/299)）；测试为 `src/layout/dot/proutespline-fail-2746.test.ts`。

另有五个 id，`1879`、`2619`、`2821_0`、`2821_1` 和 `2821_2`，在 [#314](https://github.com/knowvah/dot-engine/issues/314) 之前列在图像行中：测试工具从仓库根目录运行原生版，它们的输入所指的图像在那里找不到。原生现在像上游测试套件那样从语料库根目录运行，移植版 worker 也像原生那样确定图像尺寸（`test/corpus/corpus-image-sizer.ts`）。在 16.1.3 重新运行的调查发现这五个全部为 conformant，它们已回到每个扫描中。

**其他所有扫描。** `-Tdot`、xdot、`json`、imagemap 和 `plain` 扫描，以及全部七个引擎扫描，都从调查的 conformant 集合中取 id。在 16.1.2 停止渲染的 29 个受调查 id（上述 25 个，以及重新能渲染的 `1328`、`1581`、`2825` 和 `graphs-structs`）中，有 16 个在该集合中，因此这 16 个不再在任何引擎或格式上被扫描：`1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` 和 `graphs-structs`。它们在各引擎注册表中的已接受条目已退役。其中大多数在其他引擎上仍能原生渲染（112 个 id 与引擎的组合中有 89 个），所以引擎失去了本可保留的覆盖。
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` 和 `2619` 在 #314 之前也不在扫描中，并在 16.1.3 重新运行时回归；`1328`、`1581`、`2825` 和 `graphs-structs` 在下一次完整调查时回归。

**引擎自身，5 个 id**（xdot、`json`、imagemap 和 `plain` 行，在 16.1.1 中全部通过）：

| 引擎 | id | 错误 |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters`（移植版尚未输出这一条，[#256](https://github.com/knowvah/dot-engine/issues/256)） |

参照程序错误注册表把这五个标为 `native-crash`，因为分类器对“每次尝试都失败”没有别的类别；原生以 1 退出且没有输出，并不崩溃。

**Golden，3 个：** `pt-issue-31-inline`、`pt-issue-31-rubebe` 和 `pt-issue-31-zuduxu` 保留其 graphviz 16.1.1 的参考，因为 16.1.2 和 16.1.3 都没有写出任何内容（`test/golden/inputs/PROVENANCE.md`）。

## 已跟踪的长尾（`dot` 属性与边界情形） {#tracked-long-tail-dot-attribute-edge-case}

在**默认值**下，`dot` 引擎在黄金语料库上以严格的确定性容差与 C 二进制文件匹配（即 `conformant` 判定；见顶部的说明）。剩下的差异是**属性和边界情形的长尾**——这在任何 Graphviz 移植中都是历来最困难的部分。与上面已接受的差值不同，这些差异*将会*被弥合；它们在
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
中被实时跟踪，并附有计数：

| 类别 | 有何不同 |
|---|---|
| **path-structure** | 特定配置下的边样条路由（例如某些平边和密集通道的情形）。 |
| **element-count** | 某项功能在某些图中输出的 SVG 元素比 C 多/少。 |
| **color-stroke** | 特定样式属性的描边/填充输出差异。 |
| **parser-gap** | 少量解析器尚未完全接受的 DOT 输入。 |

如果您的图只使用常见属性和 `dot` 引擎，您几乎肯定处于确定性容差匹配的路径上。如果某个布局看起来不对，请在 `PARITY-dot.md` 中查找该输入类别——它很可能是一个已跟踪、并有以参照程序为准的修复任务的条目，而不是未知的问题。

> **关于由标签驱动的案例的说明。** 文本测量类别（A2）已经关闭——不再有任何 `dot` 图被归入该类别而接受。如今处于 structural-match 的图是一个已跟踪的差距，而不是字体度量差值。

### `concentrate=true` 时相对边的箭头 {#concentrate-true-opposing-edge-arrowheads}

当 `concentrate=true` 把一对反平行边（`A->B; B->A`）合并为一条保留下来的边时，该边必须在**两端**都绘制箭头。现在这已被移植（`arrow_flags` 的 `conc_opp_flag` 分支；见
`src/common/splines-clip.ts:arrowFlags`），所以 `graphs-b135`、`167` 和 `2087` 已经匹配（缺失箭头的 `element-count` 差异及其未裁剪样条的 `@d` 副作用都已消失）。

有些 concentrate 图**保留着一个单独的、早已存在的残余**，箭头修复**并未**解决它——它是节点 **x 坐标**位置的差值（x 方向网络单纯形 / 罗盘端口），而不是箭头缺陷：

- **`graphs-b15`、`graphs-b69`** — 大型的记录/簇“电梯”图。Concentrate 被激活并正确合并；残余是约 1pt 的节点 x 差值，它被放大为 `element-count`/样条 `@d` 差异。箭头的输出本身现在是正确的（b69 补回了缺失的箭头多边形）。x 坐标的根因见
  `b69-concentrate-undermerge` 代理笔记。
- **`1453`** — 仍然因顶层的 `element-count` 原因而存在差异，与 conc_opp_flag 箭头无关。
- **`2825`** — 在这次箭头修复之时，因顶层的 `element-count` 原因而存在差异，与 conc_opp_flag 无关（那里不会触发相对边对的合并）；此后已被 fix-2825-rebuild-vlists 任务关闭，参见上文 A4。自 #376 起，它布局时不出错误。

这些是已跟踪的 x 坐标/结构性条目，**不是**箭头缺陷。

### 2.0 保真度任务遗留的布局保真度差距（neato、sfdp、fdp、twopi、circo） {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

2.0 保真度任务使未移植的属性值明确地报错失败（参见
[错误与异常](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)
中的 `UNSUPPORTED_FEATURE` 表）。它留下了下列问题，记录在 `plans/v2-fidelity/decision-journal.md` 中。

**明确报错。** 只有 sfdp 的 `label_scheme=1` 和 `3` 搭配 `overlap=prism` 或 `false` 时报错，原生在这些组合上会崩溃（[见下](#native-crashes-port-gaps)）。

**已知差距，仍然无声。** 移植版渲染这些情形时不报错，并且与原生 Graphviz 不同。由 `v2-silent-gaps` 任务发现（`plans/v2-silent-gaps/decision-journal.md`）；不是已接受的差值。

- **`getAdjustMode` 的 “Unrecognized overlap value” 警告没有输出。**
- **旋转后的多边形顶点在最后几位上可能与原生不同（不可约：宿主数学库）。** `poly_init` 用 `atan2`、`hypot`、`sin` 和 `cos` 为每个顶点定向。在输入逐位相同的情况下，macOS libm 与 V8 返回的最后几位不同（例如 `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`：libm `…21d1`，V8 `…21d2`；下一个顶点处的 `hypot`：libm `…fffd`，V8 `…fffe`），所以一个 `orientation=20` 的方框，其顶点 y 在移植版中是 `-18`，而在原生中是 `-17.999999999999996`。原生 Graphviz 自身也随平台的 libm 而变化，而浏览器无法调用它。移植版自己的算术与 C 一致（`RADIANS` 的顺序已固定；1664 个抽样顶点坐标中有 776 个逐位相同，其余仅通过 libm 产生差异）。影响：恰好相接的 `polyOverlap` 判定可能翻转；使用原生顶点时，每个判定都匹配。
- **sfdp 在 macOS 上可能与原生不同（不可约：宿主 libm 的 `pow`）。** 用带插桩的原生 sfdp 诊断：位置保持逐位相同，直到某个斥力项 `pow(dist, 1 - p)`（`spring_electrical.c`，`p = -1`，即 `pow(x, 2)`）从 macOS libm 返回的结果比 `x*x` 小 1 ulp（`pow(1.4116727416983157, 2)`：libm `1.9928199296540394`，正确舍入为
  `…396`；对于 16201 个抽样的 `v` 中的 20 个，macOS 的 `pow(v, 2) != v*v`）。这改变了迭代的 `Fnorm` 的最后一位；sfdp 的自适应冷却把它放大为一个不同的（常常是镜像的）布局。移植版的 `armPow` 是 ARM optimized-routines 的 `pow`（glibc ≥ 2.28），即 Linux 版 Graphviz 所计算的结果；macOS 参照程序才是异类。已排除：种子（显式的 `start=` 值能匹配）、`pcp_rotate`（相同输入得到相同输出）、位置和吸引力项（逐位相同）。示例：默认种子下的单个三角形 `a--b; a--c; b--c`。
- **fdp 可能因宿主 libm 的 `cos`/`sin` 而与原生不同。** fdp 遵循 15.0.0 之后的 Graphviz（按 hypot 距离计算斥力，`Mlimit`），并逐位复现宿主 libm 的 `hypot`（`src/common/libm-hypot.ts`，40 万个样本中 0 个不一致）。簇端口位置（`layout.c:getEdgeList`、`tlayout.c:initPositions`）的 `atan2` 按正确舍入计算（`src/common/libm-atan2.ts`，10 万个样本中 0 个偏差），除 macOS 自身未正确舍入的少数输入外（约占随机输入的 0.4%；`windows-KW91` 和 `share-b106` 各遇到一个），都与 macOS libm 一致。dot 的 `conc_slope`（`splines.c`，在 `concentrate=true` 下；移植中为 `concSlope`）自 [#370](https://github.com/knowvah/dot-engine/issues/370) 起对其四次 `atan2` 调用使用同一模型；其余所有 `atan2` 调用都使用 `Math.atan2`。端口放置处的 `cos`/`sin`（`T_Wd * cos(alpha)`）不做建模（#209 的裁定），因此那里 macOS libm 与 V8 的 `Math.cos`/`Math.sin` 之间 1 ulp 的差距仍会移动布局：macOS 的 `cos(-2.3840764867756761)` 与 V8 的值相差 1 ulp，fdp 的力循环把它放大到约 3 英寸。黄金输入 `parallel-cluster-ldbxtried` 以及语料行 `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` 和 `tree-doc-dotguide-compound`（一个簇的 `bb` 偏差 1.6e-14）仅因此而不同：注入 macOS 的值后它们与原生一致（graphviz 16.1.3）。
- **VPSC 的并列次序遵循创建顺序，而非堆地址。** 原生 `IncVPSC::splitBlocks` 一边向按堆地址排序的 `std::set<Block*>` 中插入，一边遍历它，而 `CmpNodePos` 用地址来决定位置并列，因此 `overlap=vpsc|ipsep` 和带约束的 `mode=ipsep` 的原生输出在位置并列时每次运行都可能不同（一个用例在 300 次运行中得到 21 种不同结果）。移植版按创建顺序排列并列项，并始终访问新块，因此其输出是确定的。扫描事件的并列项遵循 libc++：移植版包含其 `std::sort` 的移植，因此并列次序与原生一致。在已检查的并列用例中，它与某次抽样的原生运行一致。此前与 29 个抽样的原生结果均不一致的 40 节点用例（`dir1 n40`）已得到解释：在 332 次原生运行中，预言机的 `libvpsc.a` 给出 17 种不同输出，而仅按创建索引排序 `Blocks` 的原生副本在 332 次中只给出 1 种输出，移植版与它逐位相同。在该用例中，块的地址顺序就是全部差异；这一结论仅在 `dir1 n40` 上测得（后续事项 110）。

### `dim`、`dimen` 和 `z`（neato、sfdp） {#dim-dimen-and-z-neato-sfdp}

neato 和 sfdp 在每种模式下都按 `dim` 个维度布局，上限为 C 的 `MAXDIM`（10）。单独设置 `dim=3` 会按 3-D 布局，但只输出 2 个坐标；单独设置 `dimen=3` 会把 `dim` 设为 3 并输出 3 个；`dim=11 dimen=11` 输出 10 个。z 坐标只能通过 `pos` 和 `z` 属性获得，`getLayout` 保持不变。fdp、circo、twopi、osage 和 patchwork 仍是 2-D，这是 C 所强制的。超过 2-D 的 `mode=hier` 通过已移植的 `opt_smart_init`（`constrained_majorization.c:95`，`stress.c:874`）从 (`dim`-1) 维布局开始；没有有向边或没有层次结构的 `mode=hier` 图现在会渲染，而不是抛出错误。`mode=major start=self` 仍会抛出错误。渲染器的 `GVRENDER_DOES_Z` 分支（`lib/common/emit.c:1660,2734`）没有移植：它需要一个绘制 z 的设备，而这里没有任何设备这样做。

### 原生崩溃与堆地址导致的差异（第 10 部分） {#native-crashes-and-heap-address-variation-part-10}

每一项都说明原生做什么、移植版做什么。

- **`len=0.001` 的 `mode=hier dim=3`。** 原生被信号杀死：19 个节点时 8 次中 3 次（SIGBUS），27 个节点时 8 次中 8 次（SIGBUS、SIGSEGV、SIGTRAP）。栈为 `stress_majorization_kD_mkernel` 之下的 `mfm_alloc`，表明堆损坏；确切位置未被证明。移植版会渲染，而在原生幸存的情况下（19 个节点，8 次中 5 次）两者逐字节相同。
- **同一个图上 fdp 的第二次布局在原生中随堆地址变化。** `deriveGraph` 和 `genPorts` 比较节点指针（`lib/fdpgen/layout.c:466,501,637`）。各 12 次原生运行中，`graphs-fdp` 以 `plain` 输出的第 2 次渲染落入 2 个类别（1 次和 11 次），`1581` 以 `dot` 输出落入 2 个类别（8 次和 4 次）；移植版与 `plain` 的 1 次类别逐字节相同，与 `dot` 的 4 次类别相差在 5e-13 以内。把这三处比较改为基于 `ND_id` 后重新构建的原生版本，8 次中 8 次重复，并且在 `plain` 上与移植版逐字节相同。一项仅属于移植版的选择：原生的 `attach_attrs` 以 `undoClusterEdges` 结束（`lib/common/output.c:403-404`）。移植版的 `json` 和 `json0` 写出器像 C 一样在写出前撤销代理；其 `dot` 和 `xdot` 写出器读取 `__0:` 代理，因此对它们而言，撤销发生在下一次布局，而不是渲染时。Fork issue：https://gitlab.com/knowvah/graphviz/-/work_items/4（分支 `fix/fdp-pointer-compare`）。
- **子图上的 neato。** 原生在对所测试的那一个图的两个子图（普通子图和簇）进行布局时，都以 139 退出。移植版返回输出。
- **不含数字的 `sep` 或 `esep`。** 对于空值、空白或单独的 `+`，`sscanf` 返回 EOF，而 `parseFactor`（`lib/neatogen/adjust.c:1019`）把它当作成功：原生程序带着两个未初始化的数继续执行。移植版不从该属性读取边距，因此采用默认边距。

### 2026-12 移植中的原生崩溃与挂起 {#native-crashes-port-gaps}

- **搭配 `overlap=prism` 或 `false` 的 `label_scheme=1` 或 `3`（sfdp）。** 原生每次运行都崩溃：`get_edge_label_matrix`（`lib/sfdpgen/post_process.c`）对这些 scheme 把 `x00` 留为 null，而 `StressMajorizationSmoother_smooth` 读取它。移植版抛出 `UNSUPPORTED_FEATURE`。scheme `2` 和 `4` 能渲染，但上次用 GTS 测量时（[U13](#u13)），原生自身在某些图上的结果在各次运行之间变化。
- **`splines=compound` 且有一条边起始于另一个节点内部（fdp）。** 原生永不结束：`Pobspath`（`lib/pathplan/cvt.c`）从一个没有前驱的节点回溯并读取 `dad[-1]`。移植版结束该回溯并绘制该边。
- **割值超过 2147483647 的边权重（dot）。** 原生用 `int` 累加割值（`treeupdate`，`lib/common/ns.c`）。当这样的和回绕时，原生常常无限循环或崩溃。移植版保留精确的和并绘制该图。在原生也绘出图的情况下，两者相等（[#403](https://github.com/knowvah/dot-engine/issues/403)）。
- **`neato -n2` 或 `-n3` 下带边标签的 `ratio`。** 原生读取已经释放的标签文本并崩溃。移植版保留标签。

### 第 11 部分的结果

- **`xdot` 与 `dot` 输出中的长字符串（已关闭）。** 原生在 128 列后，或在根图的 `linelength` 为 0 或不小于 60 时在该列后，用行尾反斜杠折行带引号的值（`lib/cgraph/write.c:160-195,670-677`）。移植版现在以同样方式折行 `_draw_` 系列字符串，与原生逐字节一致。
- **带有指向 cluster 的边的 fdp `json` 和 `json0`（已关闭）。** 原生在写出 json 前撤销 cluster 边代理（`lib/common/output.c:403`）；移植版曾输出 `__0:` 代理，现在先将其撤销。原生 fdp 16.1.1 在 `2717` 上于所有格式下都以 139 退出；16.1.2 能渲染它，自 [#303](https://github.com/knowvah/dot-engine/issues/303) 起，移植版的 `json` 等于原生的多数布局（原生的 `2717` 在 16.1.2 中会在两种布局之间变化；16.1.3 只给出这一种）。
- **二维 `mode=sgd`（已接受，A1）。** 移植版用 `src/common/libm-hypot.ts` 对 `lib/neatogen/sgd.c:223` 处的 macOS libm `hypot` 建模。布局与原生的差异仍出自 `exp`（`sgd.c:216`）的最后一位，在所测图上至多 0.01 点。不计划为 macOS 的 `exp` 建模（#133，PR 119）。当某一项的两个节点重合时，布局与原生一样为 NaN（[#208](https://github.com/knowvah/dot-engine/issues/208)；见 [A6b](#a6b-degenerate-nan-layout)）。
- **先于根图渲染的子图，fdp 和 osage（已关闭）。** 原生输出已存储的属性值（后一次渲染会保留先前渲染的 `_draw_`、`_ldraw_` 和 `xdotversion`），按 C 的 printf 输出 `inf` 和 `nan`，并将每条边的样条框与页面裁剪区域比对（`edge_in_box`，`lib/common/emit.c:2692`）。移植版现在三者都做到了，并与原生一致，仅有一个 cluster 边界框数值处于 fdp 自身的漂移中（1.6e-11 对 -3.3e-11）。原生 fdp 自身也会随堆地址变化（`lib/fdpgen/layout.c:466,501,637`），包括 `graphs-fdp` 的首次渲染，因此比较使用去掉这些比较的原生版本。附带效果是，`1581` 的 svg 为带标签的自环增加了两个空的 `<g id="edgeN">` 分组，与原生相同。

---

## 有意不移植的内容（非目标） {#intentionally-not-ported-non-goals}

这些是有意设定的范围边界，不是缺陷。本库面向 **SVG**（以及 `json` / `xdot` / `dot` / `plain` / 图像映射这些中间文本格式）。

- **其他输出格式。** 光栅图（PNG/JPG/GIF/WebP/BMP）、PostScript/PDF/EPS 以及 GUI/交互式后端不在范围内。如果需要光栅图，请使用 SVG 输出并在下游转换。
- **SVG 的 `page=` 分页。** 原生 `dot` 同样不对 SVG 分页（SVG 设备不设置分页标志），所以在这条路径上，`page=` 在两个实现中都不起作用——在此记录仅因为它是一个常见的困惑点。
- **`gvpr`**（图处理脚本语言）——不在范围内。
- **C++ 便利封装**（`cgraph++`、`gvc++`）——优先移植 C API；如果需要，符合 TypeScript 习惯的便利层将是一个单独的包。
- **浏览器文本测量中的 `fontnames=svg|ps`。** 在浏览器中，canvas 测量器根据 PostScript 别名的 `fontnames=native` 字体族列表构建其字体（`Times-Roman` → `Times, serif`），这与 SVG 输出器默认渲染所用的字体相同。`TextMeasurer` 不携带图上下文，所以设置了 `fontnames=svg` 或 `fontnames=ps` 的图会按原生列表测量，而 SVG 则写出 svg/ps 的字体族名称。CSS 未定义的别名字重（`book`、`demi`、`light`、`medium`、`roman`）与 C 一样原样输出；浏览器忽略它们并以正常字重渲染，测量器则按正常字重测量以与之匹配。Node 的输出不受影响（它从不使用 canvas 测量器）。
- **多图输入与空输入的 `NULL`。** `parse` 和 `renderSvg` 读取单个 DOT 字符串的方式与 cgraph 的 `agmemread` 相同。
  在第一个图的右花括号之后，`endgraph`（`lib/cgraph/grammar.y`）调用 `aglexeof`（`lib/cgraph/scan.l`），
  后者会回推一个文件结束记号，因此该花括号之后的任何内容都不会被词法分析：
  尾随文本、未终止的字符串或注释以及后续的图都会被忽略，既不报错也不警告。
  `dot` CLI 则会再次调用 `agread` 并渲染文件中的每个图，所以含两个图的文件在那里得到两个 SVG 文档，在这里只得到一个
  （在多图语料文件 `1845`、`2835` 和 `graphs-multi` 上，移植版的渲染结果与 CLI 的第一个文档一致，这些文件仍处于隔离状态）。
  要渲染多个图，请拆分源文本，对每个图各调用一次 `renderSvg`。
  对于空输入或仅含注释的输入，`agmemread` 返回 `NULL`，CLI 不输出任何内容；
  `parse` 则改为返回一个空的无向图，`renderSvg` 会渲染它，因为 API 每次调用返回一个 `Graph` 和一个 SVG。
- **布局错误后跳过渲染。** 自 graphviz 16.1.2 起，布局报告错误时 `dot` 命令不写出任何内容并以 1 退出。没有任何库函数这样做，因此移植版像 libgvc 的 `gvLayout` 和 `gvRender` 那样渲染，并通过 `console.error` 或 `agseterrf` 报告错误（[16.1.2 渲染跳过](#render-skip-16-1-2)，[#299](https://github.com/knowvah/dot-engine/issues/299)）。
- **仅限原生的机制**，由适合浏览器的等价机制取代：动态插件加载（`dlopen`）由静态的引擎/渲染器注册取代；文件系统读取（字体、图像、配置）由调用方提供的回调取代（例如 `setImageSizer`）。行为得以保持；机制有所不同。

- **图像类型与 `imagepath` 警告。** 仅通过 `setImageSizer` 获知的图像（没有 resolver 字节）没有类型，因此不输出 `No loadimage plugin` 警告；原生总是读取文件，因此总是知道类型。`GV_FILE_PATH` 和 `SERVER_NAME` 不会被采纳，也从不向宿主询问 `imagepath` 的 `<dir>/<name>` 名称。

---

## 报告差异 {#reporting-a-divergence}

如果您发现的输出与 C 不同，并且**既不是**上面已接受的差值、也不在 `PARITY-dot.md` 中、也不属于非目标，那就是一个值得报告的缺陷——C 源代码就是规范，未列出的差异被视为缺陷，而不是被接受的行为。
