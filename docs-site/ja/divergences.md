---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# C 版 Graphviz との既知の差異 {#known-divergences-from-c-graphviz}

@knowvah/dot-engine は、正規の C 実装にできる限り忠実であることを目指しています。
C のソースが仕様であり、一覧にない差異は、受け入れられた挙動ではなく
欠陥として扱われます。

> **ここでの「一致」の意味。** コーパスのパリティ判定 `conformant` は
> **厳密な決定的許容誤差**であり、SVG のバイト単位の完全一致では*ありません*。
> 数値の座標とパスは **±0.01** の範囲内で一致し、非数値の内容（タグ、色、テキスト）は
> 完全に等しくなければなりません
> (`compareSvg(…, 'deterministic')`)。この文書全体を通して、「一致」と
> 「適合」はその許容誤差による判定を指します。完全な定義：
> [適合性](./conformance.md)。

出力が*実際に*異なる場合、その差異は次の 4 つのクラスのいずれか 1 つに正確に分類されます。

1. **受け入れ済みの差分** — 調査し、根本原因まで理解したうえで、
   **意図的に適合させないことを選んだ**差異。それぞれ、以下で範囲が限定され、
   特徴づけられ、正当化されています。これらはバグではなく、個別に範囲を定めた
   具体的な理由がない限り「修正」されることはありません。
2. **追跡中のロングテール** — 今後*解消される*既知のギャップで、それぞれオラクルで固定された
   修正方針があります。最新の件数は
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
   にあります。
3. **非目標** — 意図的なスコープの境界（再現しようと最初から考えていない形式やメカニズム）。
4. **適用中の上流修正（U シリーズ）** — オラクルにある上流の欠陥で、私たちが修正して graphviz のマージリクエストとして提出したもの。
   オラクルのビルドが修正をパッチとして持つため、ポートとオラクルは一致します。
   [適用中の上流修正](#u-series)を参照。

継続的に更新される権威ある記録は、
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
（ネイティブの `dot` に対する入力ごとのパリティダッシュボード）と、
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
（アルゴリズム単位の移植状況の一覧）です。

どのグラフが*受け入れ済み*（後述のクラス 1）かについての**機械可読な**唯一の情報源は
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json)
です。ツールはレポート作成時にこれを結合します。`PARITY-dot.md` は**受け入れ済みの差分**を
**追跡中**のバックログから分離し、ルールゲートはその許可リストをここから取得します。
以下の本文の各節は各エントリーを説明しています（A1 は現役、A2・A3・A6b・A8 はクローズ済みで
履歴として残されており、A10 は、graphviz 16.1.3 でその id がスイープから外れて以降、現役のエントリーがありません）。
2 つの CI テストが、この一覧が気づかないうちに陳腐化するのを防ぎます。
`accepted-divergences.test.ts` は受け入れ済みのすべてのグラフが依然として差異を示すことを強制し、
`registry-staleness.test.ts` はエンジンごとのレジストリのエントリーが、コミットされたスイープの
行と一致しなくなったときに失敗します。

---

## 受け入れ済みの差分（意図的に適合させないもの） {#accepted-deltas-we-deliberately-do-not-make-conformant}

バイト単位の一致を追い求めずに差分を受け入れるのは、次の条件が**すべて**成り立つ場合に限ります。

- 根本原因が**移植性の制約**（JavaScript／ブラウザーのランタイムが正確に再現できないもの）であり、
  ポートのロジックの誤りではない。
- 差異が**知覚できない程度**であり、証明可能な形で**有界**である。
- 修正の**コストと影響範囲が、見返りに対して不釣り合い**である（典型的には、すでに適合している
  数百のグラフが使う共有プリミティブに触れることになり、1 ピクセルの何分の 1 かの改善のために
  リグレッションの危険を冒すことになる）。

差分を受け入れる際には、利用者が驚かないよう、ここでその特性を記述します。
受け入れ済みの差分の影響を受けるグラフは、バイト単位の基準ではなく、**構造／許容誤差**の基準で
検証されます。

### A1. 浮動小数点の決定性（力指向エンジン） {#a1-floating-point-determinism-force-directed-engines}

**影響を受けるもの：** `neato`、`fdp`、`sfdp`、`circo`、`twopi`、`osage`（反復型の
ばねモデルエンジン）。`dot` エンジンの*レイアウト*は、この反復モデルの決定性の影響を**受けません**。
`dot` のスプラインルーティングにおける以前の浮動小数点の差分（A3、A8）は
クローズ済みで、後述に履歴として残されています。

<!-- Code review: GVBINDIR=/tmp/ghl1613-carried (and the sibling /tmp/ghl* dirs) sit in world-writable /tmp, so on a shared host another user could pre-create the directory and plant plugin libraries the native oracle would dlopen. Revisit if the oracle runs on a shared or multi-user machine or in CI with untrusted co-tenants. -->

> **スコープ。以前は未測定の注意書きだったが、現在は部分的に測定済み。**
> **dot エンジンのメイン SVG 調査** (`test/corpus/survey.ts`) は依然として
> **dot のみ**です。ネイティブオラクルは `GVBINDIR=/tmp/ghl1613-carried` の下で動作し、これは
> `core` と `dot_layout` のプラグイン**のみ**をシンボリックリンクします
> （`test/corpus/gen-headless-gvbindir.sh` はちょうど `core dot_layout` をループします
> — `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` のレイアウトプラグインは存在しません）。
> そのうえ、オラクルもポートも `dot` エンジンで呼び出されます。したがって、
> `*_neato` / `*_circo` / `root_twopi` のようなコーパス ID は、その調査では本来のエンジンではなく
> `dot` でレイアウトされた*ファイル名*にすぎず、A1 はそこでは**ゼロ個**のグラフにしか
> 一致しません — それはエンジンが適合していると証明されたからではなく、その調査が
> それらを一度も実行しないからです。
>
> **しかし、A1 の 6 つのエンジンすべてに、専用のネイティブエンジン調査が用意されました。**
> `test/corpus/engine-walk.ts` と `parity-report.ts` によるもので（`GVBINDIR` に依存せず —
> それぞれが `dot -K <engine> -Txdot` を直接起動します）、厳密さの異なる 2 つのレベルで、
> 以下に別々に記述されています。`circo`/`twopi`/`osage` は dot 調査と同じ
> **±0.01 の決定的**許容誤差で実行され、ID ごとに根本原因を分類します
> （後述の「エンジントラックの受け入れ」）。`neato`/`fdp`/`sfdp` は、より緩い
> **±0.5 の特性評価**許容誤差で実行され、ID ごとに原因特定しています
> （後述の「反復型エンジンの特性評価」）。現在のエンジン横断の数値：
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)。

**特性。** これらのエンジンは反復的な数値レイアウトを実行し、その結果は浮動小数点の丸めに依存します。
具体的には、融合積和演算 (FMA) と `Math.pow` で、JavaScript エンジンや CPU アーキテクチャによって
異なりえます。ポートは可能な限り C の演算順序に合わせています（`src/common/fma.ts`、
`src/common/arm-pow.ts`）。たとえば `sfdp` は、PRNG と `fma` を一致させることでネイティブオラクルに対して
有効数字約 6 桁に固定されます。しかし、座標まで完全に同一の再現は**プラットフォームをまたいでは保証されません**。
トポロジーは保たれ、潜在的な差異は細かいノード座標にあります。

**受け入れる理由。** これは JS で動作することに伴う厳しい制約であり、設計上の選択ではありません
— （その後クローズされた）A3/A8 の `hypot`/FMA に対する感度と同じ系統のものです。対象とするすべてのランタイムで
超越関数／FMA の結果がビット単位で同一になることを保証する方法はないため、バイト単位の基準は
単にコストが高いのではなく、検証不可能です。A1 を（単に注意書きとして添えるのではなく）**評価する**ためには、
別個のネイティブエンジンのパリティトラックが必要でした。これは 2026-07-11 に
`test/corpus/engine-walk.ts` と `parity-report.ts` として構築され、各入力を `dot` ではなく
それ自身のエンジンで調査します。この作業の誠実な上限は、A1 を「参照プラットフォームでは
現役の差異なし」まで**狭める**ことであり、プラットフォーム間の注意書きを取り除くことでは決してありません。
これまでの結果（後述）はその上限を守っています。`circo`/`twopi`/`osage` は、それぞれ
少数の本物の A1/A9 の事例を発見して根本原因を特定しました。また `neato`/`fdp`/`sfdp` は
955 件の母集団（graphviz 16.1.3）でネイティブの 0.5pt 以内にそれぞれ 100/98.6/69.4% が入っており、
これは移植された演算（`fma.ts`、`arm-pow.ts`、一致させた PRNG）がほとんどのグラフで
成り立っていることを意味します。そして 955 件の母集団の diverged ID はすべて、未分類のずれとして放置されるのではなく、
（ソルバーのずれかポートの欠陥かを）注入によって個別に原因が特定されています。
後述の反復型エンジンの特性評価を参照してください。

**エンジントラックの受け入れ：twopi の矢印ファミリー。** <a id="a1-twopi-arrows-family"></a>
上のブロック引用は、A1 が 0 個のグラフにしか一致しない dot エンジンの SVG 調査を説明しています。
一方、別個の `twopi` の **xdot エンジントラック**（`parity-twopi.json`、ネイティブの
`dot -K twopi -Txdot` オラクル、`test/corpus/engine-walk.ts`）は、本来のエンジンで*実際に*実行され、
9 個のコーパス ID で具体的に検証された A1 の事例を示します。
`graphs-arrows`、`graphs-newarrows`、`graphs-arrowsize`、`linux.x86-arrows_dot`、
`macosx-arrows_dot`、`nshare-arrows_dot`、`share-newarrows`、`windows-newarrows`、
そして（2026-07-28 に追加、905 件の母集団に新規に加わった）directed/ の兄弟である
`tree-graphs-directed-oldarrows` です。いずれも支配的な 1 本のエッジ
（`Z->I` または `i->Z`。描画オペレーションの差分は 12〜64 個）で乖離しています。
注入 A/B（意思決定ジャーナル、2026-07-10 の「injection A/B verdicts:
twopi arrows family EXONERATED...」エントリー）がメカニズムを直接証明しました。
ネイティブの `spline_edges` の入口の `ND_pos` をダンプし、それをポートの
`splineEdgesShifted` に注入すると、`graphs-arrows` で**完全に適合する**出力が得られます
（`Z->I` はオラクルとバイト単位で同一になり、同じ 7/14 点のスプラインになります）。
したがってこの差異は 100% が、`twopi` の PRISM オーバーラップ除去ソルバーに由来する
ルーティング前のノード位置のずれであり、ポートのスプラインルーティング／出力は
潔白です。8 個の ID のうち 6 個で見える症状は、ベジェの点数の反転
（`unfilled_bezier[ptCount]: 8 vs 14`）です。`Proutespline` が当てはめるピース数は、
ずれたノード位置が障害物の境界のどちら側に落ちるかに敏感なため、PRISM の反復解法の下流での
サブ ULP の位置の違いが、当てはめられたスプラインのセグメント数を反転させます
（残りの 2 個の ID、`graphs-arrowsize`/`nshare-arrows_dot` は、ピース数の反転を伴わない、
位置のみのより小さな差として同じずれを示します）。エンジントラックのレベルでは
`test/corpus/accepted-divergences-engines.json` により受け入れられ、
`parity-report.ts` によって `PARITY-twopi.md` に結合されます — dot トラックの
`PARITY-dot.md` に対して `accepted.ts` が行うのと同じ結合です。9 個の ID はすべて、現在 twopi の xdot トラックで `oracle-nondeterministic` と読み取られます。
ネイティブ自体がこれらで変動するためです。下の裁定の段落を参照してください。

`oldarrows` の根本原因分析 (RCA)（2026-07-28）により、このファミリーの点数の症状が反転する
正確な箇所が特定されました。その `i`–`Z`–`I` のファンは円環の直径上で一直線に並んでおり、
pathplan の `directVis` の `intersect()` は、障害物の頂点が線分の「上」にあるとき視線を遮ります。
そこで `wind()` の 1e-4 の共線性の許容誤差により、線分から 270pt 離れたノードですら
共線と見なされ、（共線を仮定する）`inBetween()` は **x 射影のみ**の判定に退化します。
つまり、頂点の x が 2 つの端点の x 座標の間にある ULP 幅の区間の厳密な内側に入るとき、
かつそのときに限り、その頂点は視線を遮ります。したがって、鏡像になった 2 本の放射状エッジの
どちらが曲がるかは、PRISM の解から得られる、名目上等しい 3 つの x 値の最下位 ULP の順序に
かかっています — C は `Z->I` を曲げ（ノード `i` の軸上の頂点が自分の区間の内側に入る）、
ポートは `i->Z` を曲げます（ノード `I` の頂点が自分の区間の内側に入る）。それぞれの側で
ダンプした障害物の集合に対して `directVis` をオフラインで再現すると、各側の判断が
正確に再現され、オラクルのルーティング前の `ND_pos` をポートに注入すると差分は 0 になります
（`attribution-twopi.json`）— ルーティングと出力はバイト単位で忠実です。

**[U13](#u13)（2026-12-26）以降、ネイティブはこれらのエッジを毎回同じように描きます。** それ以前は、
GTS がエッジを確保アドレスの順に並べ、twopi のオーバーラップ除去が `lib/neatogen/overlap.c:call_tri` を通して三角形分割するため、
ネイティブは `Z->I` と `i->Z` を実行ごとに 2 通りか 3 通りに描いていました。
そのため 9 個の ID は twopi の xdot トラックで `oracle-nondeterministic` と読み取られ、
うち 5 個は `test/corpus/oracle-nondeterministic.json` の固定（ピン）によるものでした（[#391](https://github.com/knowvah/dot-engine/issues/391)）。
現在は、各 ID で 40 回中 40 回の実行が 1 つの出力になります。ポートは #336 以降 `i->Z` をネイティブと同じように描き、
ネイティブが直線で描く `Z->I` はルーティングします。描画オペレーションの差分は 10、
20、または 36 件で、すべてそのエッジ上にあります。ネイティブのルーティング前の位置を注入すると、
9 個すべてで差分は 0 になる（`attribution-twopi.json`）ため、上のメカニズムは今も成り立ちます。
変わったのは、異なるエッジと、それを曲げる側だけです。ピンはなくなり、`accepted-divergences-engines.json` の 9 件のエントリーがこれらの行を受け入れます。

**固定（ピン）。** ピンの一覧は空です。ピンは、ネイティブの出力の変動がスイープの追加の 3 回の実行では見逃されがちな行に印を付けます。
測り方は、そのファイルのコメントに書かれています。こうした実行についてのスイープ自身の記録は、
ネイティブのビルドごとに保持されます（`oracle-env.ts:oracleBuildSig`）。適用中のパッチが変動を終わらせることがあるためです。

<a id="a1-fdp-b143-json"></a>fdp の `json` の `graphs-b143` もピン留めされていました。
ネイティブが 2 組のエッジラベルの位置を出していたためです。[U13](#u13) 以降は 1 組になり（40 回中 40 回）、
ポートはそれと一致します。

`1855` は、同じルーティング前の PRISM の浮動小数点メカニズムの、放射状／スター**鏡像**の
バリアントです（2026-07-11 に受け入れ）。その 31 枚の葉はちょうど同一円周上にあるため、
スターレイアウトは反転対称であり、PRISM のオーバーラップ除去は対称性に不安定な平衡点に位置します。
`circleLayout` の `setAbsolutePos` における 5 枚の葉の角度での、V8 と libm の `cos`/`sin` の
1 ULP の違いが反対側の鏡像の盆地を選び、放射状レイアウト全体が、オラクルのものとちょうど x 軸について
鏡像になって着地します（ノードの最大変位 6.04pt、bb は保存）。注入 A/B は
両方向を証明しました。C の正確な `circleLayout` の位置をポートの PRISM に与えると、
オラクルをノードごとに再現し (3e-14)、ULP が異なる 5 枚の葉の位置だけを元に戻すと、
レイアウト全体がポートの鏡像に戻ります。完全な RCA：`.agent-notes/twopi-radial-drift-rca.md`
（意思決定ジャーナル 2026-07-11）。

同じスターは `circo` トラックでも [U13](#u13) まで乖離していました（2026-10-16 に受け入れ、
描画オペレーションの差分 599 件、最大 0.71pt）。それ以降は合格します。三角形分割が確保アドレスに依存しなくなったためです。
以下はその記録です。ポートは `circpos.c` における clang の FMA 縮約と評価順序を再現しているため、
PRISM に入る 32 個の位置のうち 31 個はビット単位で正確です。残りの 1 個は 1 ULP ずれています。
`positionChildren` の 3 つの子の角度で、V8 と Apple libm が `cos`/`sin` を異なる方向に丸めるためです。
その後、PRISM の Delaunay 三角形分割が、鏡映軸上でほぼ同一円周上にある対角線を 1 本反転させます。
注入 A/B：ネイティブの `cos`/`sin` の値を与えると、ポートはオラクルと一致します。
V8 の値を与えると、ネイティブビルドは 30 回の実行のうち 22 回でオラクルのレイアウトを、
残り 8 回でポートのレイアウトを生成します。GTS が辺をアロケーションアドレス順に並べるためです。

**反復型エンジンの特性評価：neato/fdp/sfdp。** <a id="a1-iterative-characterization"></a>
±0.01 を基準とする上の `circo`/`twopi`/`osage` のエンジントラックとは異なり、`neato`/`fdp`/`sfdp` は
±0.5pt で比較し、その diverged な ID は後述のとおりそれぞれ原因特定されています。`engine-walk.ts` はこの 3 つについて
`tolerance: 0.5` フィールドを記録し、`parity-report.ts` はそれらを
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)
の別の「Iterative engines (±0.5 characterization)」セクションに表示します。これは
この文書の他の箇所の ±0.01 の決定的な合格率とは、明示的に**比較できません**。
graphviz 16.1.3 に対する現在の件数（955 件の母集団。合格率は、[適合性](./conformance.md)に従い、
C のオラクルがレンダリングできない入力と、ネイティブの出力が実行ごとに変わる入力を除く）：

| エンジン | 調査数 | ±0.5pt 以内 | 非適合 | ポートエラー / タイムアウト | オラクルエラー | オラクル非決定的 |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

非決定的な入力はもうありません。graphviz が GTS を使わずに三角形分割するようになる（[U13](#u13)）まで、
ネイティブの出力は実行ごとに変わっていました。`fdp` の `share-b51` と `graphs-b143`、
`sfdp` の `linux.x86-neatosplines_neato1` は、今は毎回同じ値が読み取られ、
合格します。`fdp` の `2620` と `windows-proc3d` も同じく毎回同じで（40 回中 40 回、
2026-12-26）、ソルバーのずれで diverge します。`fdp` の `1879`（`splines=compound`）は、
クラスターを避けるエッジのルーティングが移植される（[#354](https://github.com/knowvah/dot-engine/issues/354)）まではポートエラーでした。
現在はソルバーのずれだけで diverge します。`fdp` の 6 件のオラクルエラーのうち 4 件は、
`fdp` 自体での[レンダリングスキップ](#render-skip-16-1-2)です。

（2026-12-25 に母集団は 957 件から 955 件に減りました。`2783` と `2784` が、
これらのエンジンと `circo`、`twopi` のスイープから外れました（[A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)）。
）

（ネイティブの fdp は、以前は `2239` で、また一部の実行では `2620` でクラッシュしていました。
パッチ `0011`（[U8](#u8)）が両方のクラッシュをなくします。現在 `2239` は毎回同じようにレンダリングされ、
ポートとの違いはソルバーのずれだけです。[U13](#u13) 以降は `2620` も同じです。
）

（2026-12-16 から 12-18 の全件スイープで、母集団は 942 件から 957 件に増えました。
15 件の id が `dot` の調査の conformant 集合に加わり、その中に `2783` と `2784` があります。
）

（graphviz 16.1.3 では、ポートを変更しないまま母集団が 933 件から 942 件に増えました。11 件の id が `dot` の調査の conformant 集合に加わりました。`1367`（バイト忠実な入力、`678646ad`）、ネイティブが画像を見つけられるようになった #314 の 5 件の id、そして #298 が受け入れた 5 件の入力です。`2783` と `2784` はそこから外れました。）

（graphviz 16.1.2 では、ポートを変更しないまま母集団が 898 件から 933 件に増えました。以前のポート修正ですでに conformant になっていた 53 件の id が、`dot` の調査を再実行したときにスイープへ加わり、レンダリングスキップの 18 件の id が外れました。）

（`fdp` の合格率が
77.5% から上がったのは、以前にコミットされたスイープが、前回のミッション時点のポートの状態より
前のものだったためです。
`neato` の合格率が 90.5% から上がったのは、16.1 の逆アセンブルから得た融合済みストレスカーネルが本番の kD パスに入ったためです（16.1 後のフォローアップ第 5 部、T15）。ソルバー・ドリフトで乖離していた 83 件の ID が合格するようになり、その中には以前に受け入れていた ID 単位の残差 `2619_2` も含まれ、その受け入れは撤回されました。graphviz 16.1.2 では ±0.5pt の外にある `neato` の ID は `2784`（A10）と `2371`（A1 ドリフト）の 2 件でしたが、16.1.3 では `2784` は次の `dot` の調査まで
スイープから外れており（#358）、`2371` だけです。）

（2026-07-11、762 件での最初のスイープでは、±0.5pt 以内は 263/311/260 でした —
現在の率への跳ね上がりは、その後に入った ID ごとの修正によるもので、主なものは
neato の未移植だった `user_pos`/`P_SET` の処理、エンジン初期化の統合、
そして `setEdgeType` のマクロと関数の修正です。）

最初のスイープの時点と違い、955 件の母集団の diverged の行はすべて、graphviz 16.1.3 に対して個別に原因特定されています。
注入ハーネス (`test/corpus/attribute-divergence.ts`) が、ネイティブオラクルのルーティング前の `ND_pos` をポートに与えて再比較し、
diverged な ID はすべて `drift-exonerated`（ソルバーのずれを取り除けば、ポートのルーティングと出力がオラクルを正確に再現する）です。
最後に原因が特定されたのは、sfdp の新規の `2753` と `2754`（[#257](https://github.com/knowvah/dot-engine/issues/257)）と `2825`（[#421](https://github.com/knowvah/dot-engine/issues/421)）で、
2026-12-26 のことです。fdp の `1436` は [#211](https://github.com/knowvah/dot-engine/issues/211) まで例外でした。
fdp の `2717` も、[#303](https://github.com/knowvah/dot-engine/issues/303) が 16.1.2 の `mapc` を移植する（[16.1.2 のポート](#pending-16-1-2-ports)を参照）まで例外でした。
ポートは現在、ネイティブの多数派のレイアウトを出力します。graphviz 16.1.2 では、
ネイティブ自身の `2717` の出力が 2 つのレイアウトの間で変動していました（形式により、
20 回中 13〜18 回が多数派）。16.1.3 は多数派のレイアウトだけを出力し、`2717` はすべてのスイープで合格します。
fdp の `1436`、`2760`、`2768`、`2768_1`、`2768_2`、`2769`、`2769_1`、`2769_2` は 1 つの決定的な欠陥（[#224](https://github.com/knowvah/dot-engine/issues/224)）であり、
修正以降はすべてのスイープで合格します。ネイティブの `deriveGraph` では同じ名前の 2 つのクラスター、
またはクラスターとノードが 1 つの派生ノードを共有しますが、ポートは 2 つ作っていました。
同じ名前の 2 つの兄弟クラスターのうち 1 つ目からエッジが出ると、ネイティブはセグフォルトします（別のグラフのノードに対する `agedge`）。
ポートはグラフを描画し、クラスターのノードを配置する間はそのエッジを無視します。
1 件は個別に受け入れられた ID ごとの残差でした。sfdp の `241_0` のホスト libm の `pow` のずれです（T28 で再診断。
`12dddc48` 以降、その注入行は `drift-exonerated` です）。[#450](https://github.com/knowvah/dot-engine/issues/450) 以降は 0.01 pt 未満で、
その受け入れは退役しました。sfdp `2556` の NaN レイアウトは 2 件目でしたが、
[#208](https://github.com/knowvah/dot-engine/issues/208) 以降はネイティブと一致し、
その受け入れは退役しました（[A6b](#a6b-degenerate-nan-layout)）。fdp の `241_0` は `fix(T9): start swapped cdt faces at the new diagonal as gts does` 以降パスしています（A9 の下の fdp の段落を参照）。
fdp `2471` と sfdp `2371` は、以前は注入後もエッジラベルの位置 (`lp`) が一致せず、
つまり xlabel 配置器が別の候補を選んでいました。`2471` は、ポートの `dotneato_closest` が clang の融合された de Casteljau 評価および DIST2 と同じ丸めをするようになって解消しました。
それまではエッジラベルのアンカーが 1〜2 ULP ずれ、配置器の厳密な包含判定が反転していました。
`2371` は、ポートの R 木が C と同様に矩形を値としてコピーするようになって解消しました。
`2471` のネイティブの fdp レイアウトは実行ごとに変わるため、その行は 1 回の実行を記録したものです。
（sfdp の `42` は A1 のずれです。[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md) を参照。
）
後述のクラスの受け入れは、この潔白とされた集合を正式化するものです。
最新の件数はエンジン別のダッシュボードにあります
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md)、
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md)、
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md))。

**sfdp ソルバーのずれが始まる場所（パート 10、T2）。** 計装したネイティブの sfdp を小さな id でポートと突き合わせて追跡すると、反発力の `pow(dist, 1-p)` の最下位ビットで初めて食い違います（`lib/sfdpgen/spring_electrical.c:625,617`、ポートは `spring-electrical.ts:260`）。`flatedge` では、`pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` はネイティブで `...8811p+2`、ポートで `...8812p+2` になり、`graphs-p` と `1767` も同じ形で始まります。適応冷却がこのビットを増幅します。反復 5 で `x[0]` に達し、`max|dx|` は反復 100 で 2.4e-9、200 で 3.9e-5 となり、ステップは反復 244 で反転します。2 つの制御実験がこれを裏付けます。ちょうどこの 8 回の呼び出しにネイティブのビットを与えると `flatedge` の 62090 行のトレースが一致し、Node-API アドオン越しに macOS の本物の `pow` を使うと、通らなかった 292 件の id のうち 288 件でトレースがビット単位で一致します（残り 4 件はすべて `overlap=false` で、`xfinal` でのみ異なります）。ソルバー、マルチレベル、クアッドツリー、疎コードの演算順序と融合は除外されました。これはホストの libm であり、A1 の下で受け入れられます（下の既知の欠落の一覧の `pow` の項を参照）。`src/` は変更されていないので、件数は 929 件中 632 件のままです。macOS のみの実験は 929 件中約 923 件に達しましたが、これはオラクルの `pow` を測ったものであり、ライブラリがあらゆるホストでできることではありません。反発力に `Math.pow` を使うと 292 件中 153 件が通りますが、現在通っている 6 件の id が退行するため、適用しませんでした。表の sfdp 行は [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md) の行と一致します。graphviz 16.1.3 では乖離 3 件と受容 291 件で 294 件になり、オラクル非決定として同ファイルに載っている id は 1 件（`linux.x86-neatosplines_neato1`）です。

**A1-drift クラスの受け入れ（反復型エンジン、メンバーシップは算出）。**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json` は、
反復型エンジン（`neato`、`fdp`、`sfdp`）ごとに 1 つの `"A1-drift"` **クラス**エントリー
— `{ class: true, attributionFile, ref }` — を持ちます。これは、上の
`circo`/`twopi`/`osage` トラックで使われる ID ごとのエントリーとは別物です
（D2、`plans/iterative-parity-campaign/decisions.md`）。ID ごとのエントリーと異なり、
クラスのメンバーシップがレジストリに手作業で列挙されることはありません。`parity-report.ts` が
レポート作成時に、対応する `attribution-<engine>.json`
（T1 の注入による原因特定ハーネス、`test/corpus/attribute-divergence.ts`）から算出します
— ネイティブのルーティング前の `ND_pos` をポートに注入して再比較し、±0.5 で適合した
diverged な ID はすべて、そのファイルで `verdict: 'drift-exonerated'` を得ます。これは、
2 つのエンジンの反復ソルバーが、数値的には異なるものの、それぞれ内部的に整合したレイアウトに
収束したこと（上記の A1 の特性評価のとおり浮動小数点の累積の違いであり、ポートの
ルーティングや出力のバグではない）を意味します。ID ごとの証拠 — バケットの形、
ベースと注入後の差分数、一様な平行移動／鏡像の検出 — は原因特定の成果物自体にあり、
この文書やレジストリには重複して記載されません (D2)。その後に完全に合格するようになった ID や、
再度の原因特定で判定が変わった ID は、次回のレポート再生成で自動的にクラスから外れます
— 古くなった受け入れを編集する必要も、ガードテストの失敗もありません。
`attribution-<engine>.json` がまだ生成されていないエンジンでは、クラスは
「attribution pending」（原因特定待ち）としてメンバーゼロで表示され、受け入れがまったくない場合と
同じになります — クラスのエントリーはそのデータより先に存在してよいのです
（`test/corpus/accepted-divergences-engines.test.ts` を参照）。

### A2. テキスト計測（フォントメトリクス）→ ラベル主導のレイアウト — クローズ済み <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**ステータス（2026-07-01）：クローズ。** このクラスで受け入れられているコーパス ID は
もうありません。この節は、そのメカニズムと、それを無力化した差し替え可能な
`TextMeasurer` のシームの歴史的な記録として残されています。
一連のテキスト計測の修正（`EstimateTextMeasurer` への切り替え、フォントを考慮した
垂直メトリクス、非 ASCII の UTF-8 バイトの修正）により、かつてここにあった
ラベル主導のレイアウトの差異のほとんどが解決されました。**`proc3d`** —
かつての代表的な A2 の例 — は、3 つのコーパスディレクトリ
(`graphs-`/`share-`/`windows-proc3d`) のすべてで完全に **`conformant`** です。
bbox は一致し、パスデータの差分はゼロ、ラベルアンカーの差分もゼロです。

**最後のメンバーの退役（2026-07-01）。** **`NaN` ファミリー**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) は、そのノードのジオメトリがすでに C と
正確に一致していた（76/76 の基準点）後も、長らくここに置かれていました。
本当の残差 — 4 組の対向する 2 サイクルのペア
（`Target↔TThread`、`Interp↔InterpF`、`Event↔Target`、
`AtomProperties↔NRAtom`）にある 8 個の直線エッジの端点が 6〜14 pt ずれていたもの — は
再診断され、**フォントメトリクスの影響ではまったくなく**、dot のマルチエッジルーティングにおける
2 つのポートの欠陥であることが判明しました
（ミッション `plans/fix-nan-a2-retire/`、
`.agent-notes/nan-edge-endpoint-diagnosis.md`）。

1. **対向ペアのレーン順序。** ポートは、Multisep のレーンオフセットを割り当てる前に、
   平行エッジの各グループを元の作成順 seq で並べ替え直していました。C は
   edgecmp が収集した順序でレーンを割り当てます（MAINGRAPH の順方向の代表が最初、
   AUXGRAPH の逆向きのメンバーが 2 番目 — `dotsplines.c:419`、
   `make_regular_edge:1885-1907`）。逆向きのメンバーが先に宣言された 2 サイクルでは、
   各エッジが相手の 18 pt の回廊に描かれていました。
2. **ランクをまたぐマージされたエッジでの、偽のフラット隣接。**
   `markAdjacent` が、C の同一ランクのガード（`flat.c:272-276`）なしで
   `ND_other` のエントリーにマークを付けていたため、`groupSize` のフラット隣接による
   ショートサーキットが、portcmp のグループの区切りを飲み込んでいました。

両方を忠実に修正した結果、このファミリーは 3 つのディレクトリすべてで **`conformant`** になりました
（要素ごと：差異のあるノード 0、エッジ 0）。同じメカニズムにより、`42`、`clust2`、`ngk10_4`
（structural-match → conformant）が解決し、`b124` が diverged から structural-match に移りました
— いずれも 2 サイクル／平行ペアです。

**調査の両側が同じ推定器を実行する — 計測は無力化されている。**
ネイティブの `dot` オラクルは、ヘッドレスの `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) の下で動作し、これは
`core` と `dot_layout` のプラグインのみをシンボリックリンクします — `gd`/`pango`/`quartz` の
テキストレイアウトプラグインはありません。そのスロットが空だと、graphviz は組み込みの
`estimate_textspan_size` にフォールバックします。TypeScript ポートの `EstimateTextMeasurer`
(`src/common/textmeasure.ts`) は同じルーチンの忠実な移植であり、Node でのデフォルトで、
`createMeasurer()` (`src/common/textmeasure-factory.ts`) によって解決されます。
**したがって、すべてのパリティ比較の両側が、同一の推定器でテキストを計測します** —
実際の FreeType/pango のグリフ送り幅が比較に入ることはありません。ここでの判定の
リグレッションがフォントではなくレイアウトコードを指すのはこのためであり、
推定器自体のバグ（UTF-8 のバイト数の数え方、垂直メトリクスのフォント対応）を直したことが、
フォントメトリクスのギャップを単に狭めるのではなく、このクラスのほとんどを完全に解消した理由です。

**差し替え可能な `TextMeasurer` のシーム。** この無力化が可能なのは、
テキスト計測がどちらのエンジンにも直接組み込まれておらず、意図的なシームになっているからにほかなりません。
`TextMeasurer` は 1 メソッドのインターフェース (`measure(text, font, size,
flags) → {w, h, …}`) で、ラベルのサイズを決めるすべての呼び出し箇所に依存性注入されます —
`polyInit`、`recordInit`、`initEdgeLabels`、`makeNodeLabel` はそれぞれ計測器を引数として受け取り、
グローバルを通してテキストを計測するものはありません。テストや CI では
`setTextMeasurer(...)` または `GV_TEXT_MEASURER=estimate` で固定されます。
このシームにより、残差が計測のみによるものであることを*証明*することもできます。
C が計測した正確な幅（オラクルから取得したもの）をポートに与え、レイアウトが
C を正確に再現するかどうかを確認するのです。この実験こそが、`proc3d` の A2 判定を
当初裏づけたものでした（後述の歴史的付録を参照）— この手法は今も有効です。
その逆の使い方がこのクラスを退役させました。両方の調査側で計測が
証明可能な形で無力化されていたため、`NaN` のエッジの残差はフォントメトリクスの影響では
ありえず、そのことが再診断を促し、上記の 2 つのルーティングの欠陥の発見につながったのです。

::: details 歴史的な分析（2026-06-30 に置き換え済み）— 記録のために残す
以下の内容は、`EstimateTextMeasurer` への切り替え、フォントを考慮した垂直メトリクス、
非 ASCII の UTF-8 バイトの修正がこのクラスのほとんどを解消する前の、以前の状態を
説明しています。もはや現在の挙動を説明するものではありません — ここに至った考え方が
失われないよう残しているだけです。特に次の点に注意してください。(1) 下の計測表にある
「ネイティブ C」の幅の数値は、実際のフォントによるレンダリング経路の **FreeType** の値です。
パリティ調査がその経路を実行することはありません — 両側とも `estimate_textspan_size` を
実行します（上記参照）— ため、この表は現在のパリティの測り方を反映していません。
(2) 以下の重ね合わせの図とゴールデン／本実装のレンダリングは、パリティ調査の対象ではない
**コーパス外**の `proc3d`（`graphs/directed/proc3d.gv`、約 2620 pt）を描いたものです。
コーパスの `proc3d` の各バリアントは現在、差分ゼロで適合しているため、
それらについて示す重ね合わせはありません。(3) 以下の `NaN`/`ratio=compress` の
ノード x に関する説明は置き換え済みです — 現在の計測では 76 個のノード点がすべて
正確に一致しているため、そこで述べられている幅の誤差 → ノードのずれという連鎖は
`NaN` にはもう当てはまりません。

**`ratio=compress` 下の `NaN`（歴史的）。**
`NaN.gv` ファミリー（`orientation=landscape; ratio=compress; size="16,10"`）は、
当時の判定が *structural-match* ではなく *diverged* に着地した A2 の事例でした。
compress の x 方向ネットワーク単体法の経路は忠実でした — すべての制約入力が C と一致し
（幅制約の値、`containNodes` の minlen、補助エッジ数 471/重み 1612、`lrBalance`、
ランクの順序はすべて同一）、*唯一の例外*は 9 個のノードの半幅で、計測器はそれらを
C より 0.5〜1.03 pt 広く報告していました。`ratio=compress` の重み 1000 のパッキングにより、
通常は余裕のある左から右への間隔制約が**拘束的**になったため、compress がなければ
見えないはずのサブピクセルの幅の誤差が、−3〜−5 pt の内部の x ずれとして現れました。
このずれにより `Target<->TThread` の直線スプラインがノードボックスの壁を 0.55 pt 超え、
ルーターはそれを曲げて余分なベジェのピースを作りました（C の 4 点に対して 7 点）—
これは*構造的な*差分であり、したがって *diverged* でした。9 個の幅を C の値に強制すると
C を正確に再現し（node-x のずれ 53/76→0/76、スプライン 7→4 点）、**その当時の差異については**、
残差が compress やスプラインのコードではなく、100% 上流のフォントメトリクスであることが
確認されました。完全な証拠（ゴールデンと本実装の視覚的な並置と、4 点対 7 点のスプラインの
差分の重ね合わせを含む）：
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html`（文章での
解説：`…/nan-compress-xcoord.md`）。

**フォントメトリクス計測の例（歴史的 — FreeType 対推定）。**
ネイティブの Graphviz は、実際のテキストレイアウトプラグイン（パリティ調査で使われる
ヘッドレスのオラクルではなく）を使って実行すると、FreeType/libgd のグリフ送り幅で
テキストを計測します。ポートの `EstimateTextMeasurer` はグリフのラスタライザーを
再現しません。ほとんどの文字列では両者は正確に一致しますが、一部では
1 ポイントの何分の 1 かだけ異なります。計測した例 — Times-Roman 14 pt、
文字列 `"/home/ek/work/src/lefty/lefty.c"`（31 文字）：

| | 幅 |
|---|---|
| ネイティブ C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (推定) | 176.75 pt |
| 差 | **+0.75 pt (+0.43%)** |

同じノードの別のラベル行 `"93736-32246"` は**同一**に計測されました（両方とも 96.00 pt）—
誤差は文字列に依存し、グリフごとに累積するもので、一様な倍率ではありません。
この FreeType 対推定のギャップは実在しますが、パリティ調査が測っているものでは**ありません**
（両側とも `estimate` を実行します）。@knowvah/dot-engine の出力を、この調査の外で
実際のフォントによる C のレンダリングと比較した場合にのみ問題になります。

**かつての `proc3d` の差異への下流の影響（歴史的）。** ラベルの幅は
ノードのサイズに影響し、それがレイアウトに影響します。

1. ラベルが広くなる → ノードボックスがわずかに広くなる（*楕円*ノードでは、幅はさらに
   √2 倍されるため、テキストの +0.75 pt は半幅の +0.53 pt になる）。
2. ノードの半幅が、x 座標のネットワーク単体法の左から右への間隔制約を決める。
   この制約は整数に `ROUND()` されるため、サブピクセルの幅の変化が制約を *N* から
   *N+1* に押し上げることがある。
3. するとネットワーク単体法は、異なる — しかし同じく最適な — 整数の x 割り当てを選び、
   一部のノードの x 位置が 1〜2 単位ずれる。

コーパス外の `proc3d.gv`（`graphs/directed/proc3d.gv`、約 2620 pt、パリティ調査の対象外）では、
これにより x 方向の広がりに **最大 3.55 pt** (**0.13%**) の差が生じました。以下に重ね合わせを示します —
**緑 = ネイティブ C の `dot`（ゴールデン）、赤 =
@knowvah/dot-engine（本実装）**：

![proc3d のゴールデンと本実装の重ね合わせ：緑 = C、赤 = @knowvah/dot-engine](/img/proc3d-overlay.svg)

拡大すると、縁取りはほぼ完全に長いファイルパスの楕円ラベルに現れました。

![幅の広いパスラベルの楕円を拡大した proc3d の重ね合わせ：緑 = C、赤 = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| ゴールデン — ネイティブの `dot` | 本実装 — @knowvah/dot-engine |
|---|---|
| ![C Graphviz でレンダリングした proc3d](/img/proc3d-golden.svg) | ![@knowvah/dot-engine でレンダリングした proc3d](/img/proc3d-ours.svg) |

独立した解説（根本原因、指標ごとの数値、再現コマンド）は、専用のページにあります。
[**proc3d — 代表的な A2 フォントメトリクスの差異（歴史的記録）**](/ja/divergences-proc3d-a2)。
そのページは、コーパス外の入力で解決済みの差異を説明しています。現在のコーパスの
`proc3d` の各バリアントは適合しています。

**当時これが受け入れられた理由。** あらゆるフォントと文字列にわたって FreeType のグリフごとの
送り幅をバイト単位で一致させるには、そのメトリクステーブル、ヒンティング、丸めを
再現する必要があったでしょう — 大規模で脆く、それでも正確である保証はありません。
テキスト計測器は共有プリミティブです。コーパス内のすべてのラベルがそこを通るため、
1 つの文字列を狙った修正が、知覚できない程度の見返りのために他の文字列を
リグレッションさせる危険がありました。
:::

### A3. スプラインルーティングにおける `hypot` の同順位解決（`dot`）— クローズ済み {#a3-hypot-tie-break-in-spline-routing-dot}

**ステータス（2026-10-12）：クローズ済み。** このクラスで受け入れられているコーパス ID は
もうありません。この節は、メカニズムの履歴文書として残されています。かつてのメンバー
（`2368`、`graphs-b100`、`graphs-b104`、`241_1`、`2413_1`、`2413_2`、`graphs-decorate`、
`2371`）は、新規スイープ（`test/corpus/parity-probe.json`）ですべて **`conformant`** です。

**メカニズムと、クローズに至った経緯。** スプラインフィッター（`Proutespline` ->
`findMaxDev`、`src/pathplan/route.ts`）は、当てはめたベジェを、偏差が最大となる内部のルート点で
分割します。幾何学的に対称な回廊では、候補の偏差が約 1 ULP しか違わないため、勝者は最下位ビットの
演算で決まります。ポートには縮減不能な差があると考えられ（「Apple の `hypot` はどの移植可能な
`hypot` とも一致しない」）、許容的で平行移動不変な同順位解決で補っていました。この原因特定は
反証されました。同順位は C の*正確な*演算で決まっており、それは再現可能です。コミット `cdf597bc`
（`fix(pathplan): split splines at C's max-deviation point bit for bit`）がそれを移植しました。
距離には libm の `hypot`（`route.c:448`）、C の厳密な `>` 比較（`route.c:139`）、そして
ベジェ評価（`route.c:137-138`）、`mkspline` の行列式（`route.c:181-183`）、`dot`（459）、
`normv`（413）、`B01`（488）、`B23`（494）に対する clang の `fp-contract` の融合です。
許容的な同順位解決は廃止されました。C はそのような同順位で平行移動不変ではないため、`241_0` の
結節点は C のルーティング座標系に固定されています。これにより `2368`、`2371`、`2413_1`、
`2413_2`、`graphs-b100`、`graphs-b104`、`graphs-decorate` がクローズされました。 graphviz 16.1.1 では、無関係な理由で `2368` が再び diverge していました。ネイティブ側の `flat_reorder` の変更です（[#158](#pending-16-1-1-ports)）。その変更をポートした現在は、再び conformant です。

`241_1` は `hypot` の同順位ではありませんでした。`87347711`（`fix(dot): match port-less edge
endpoints in flat-adjacent aux layout`）でクローズされました。C は、メインエッジを共有する
隣接フラットエッジのすべてを 1 回の `make_flat_adj_edges` 呼び出しにまとめ、グループ全体で
ポートの有無を判定するため、ポート付きエッジのポートなしの兄弟は補助グラフを通して
ルーティングされます。このポート（移植版）は、ポートの有無でグループを分割し、その兄弟を
`makeSimpleFlat` でルーティングしていたため、クリップが異なる `bezier_clip` の点に着地して
いました（54.28 対ネイティブの 54.46）。

両方の修正は、リグレッションなしの新規コーパススイープで検証されました（ジャーナルの行
「T5 land」と「T6 land」、`plans/plantuml-tracker-2/decision-journal.md`）。

**修正前の証拠（履歴）。** `2368` が基準となるメンバーでした。その `376->76` の弧は、C とは
反対側の角に向けて分割されていました。グラフと、その弧の修正前の C およびポートのパスは、
記録のために残されています。

::: details グラフ定義（`2368.dot`）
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


### A4. 既知の壊れた状態にあるオラクル（init_rank / pathplan ファミリー） {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **graphviz 16.1.2 以降、このファミリーについてオラクルは何も書き出しません。**
> `dot` は、レイアウトがエラーを報告するとレンダリングをスキップするようになったため、
> `1939`、`2470`、`2471`、`2796` は調査ではオラクルエラーであり、conformant や diverged の行ではありません。
> `1435` は影響を受けません。ポートは以下に述べるとおり、引き続きこれらをレンダリングします。
> [16.1.2 のレンダリングスキップ](#render-skip-16-1-2)を参照してください。以下の文章は graphviz 16.1.1 までの状態を述べています。
>
> **`graphs-structs` はもうメンバーではありません。** 丸め誤差により、レコードポートのエッジの終点がルーティング多角形の外に置かれていました。
> パッチ適用済みオラクルは graphviz!5265（[U12](#u12)）以降、その点を受け付けます。
> エッジをルーティングし、ポートは [#450](https://github.com/knowvah/dot-engine/issues/450) 以降それと一致します。
>
> **`1581` と `2825` はもうメンバーではありません。** どちらも、クラスターと、
> その後で宣言されたランクセットの両方に属するノードを持ち、それがクラスターのランクを壊していました。
> graphviz!5195 がその原因を修正しました（[U2](#u2)）。パッチ適用済みオラクルはこの修正を持ち、
> ポートは [#376](https://github.com/knowvah/dot-engine/issues/376) 以降それに従います。
> 両方のグラフはエラーなしでレイアウトされ、ポートはネイティブと一致します。
> 以下でこれらについて述べることは、修正前の状態です。

**影響を受けるもの（graphviz 16.1 のスイープ）：** `1435`（structural-match、スプラインの
制御点 1 点で maxΔ 0.39。15.x のオラクルに対しては 503 でした — この低下は bisect して
いません）と `1581`（diverged：トップレベルの子の数が 39 対 22、maxΔ 0）。ファミリーの
メンバーである `1939` と `2825` は **conformant** でありエントリーを持ちません。また `2470` と
`graphs-structs` が 2026-07-11 にそれらに加わりました（どちらも、ortho の隣接スピル/chancmpid、
fmadd の `polylineMidpoint`、半偶数への同順位丸めの修正が入った後に conformant に収束しました —
ポートは、同一の失われたエッジを含め、オラクルの回復出力を正確に再現するようになりました）。
それらの受け入れエントリーは退役しました。**`2796` と `2471` は graphviz 16.1 でそれらに加わり
ました**（どちらも新規スイープで `conformant`、受け入れエントリーは退役）。ポートと 16.1 の
オラクルは、失われたエッジを含め、`init_rank` の回復出力について一致するようになりました。
原因は bisect で特定していません（候補は 16.1 の dotgen の移植 `3cfbf55c` と、失われた
エッジの消費の修正 `5b6b9bfc`）。後述の `init_rank` の説明はクラスのメカニズムとして残し、
この 2 つの ID はパリティスイープで conformant として固定されています。

`1581` と `2825` はクラッシュ回復のケース（fix-element-count-bucket ミッション）でした。
上流のテストが、dot がクラッシュしないことのみを検証している、ファジングで得られた／縮退した入力です
（`test_1581`：ASan 違反なし、`test_2825`：`rebuild_vlists` が -1 を返してもクラッシュしない）。
C は内部の `Error:`（`install_in_rank` / `rebuild_vlists: lead is null`）に陥り、
その回復処理はレイアウトの内容を捨てます。ポートは**同一の rankset 削除の判断**に至ります
（警告の一致を検証済み：`mark_clusters` の "already in a rankset" の警告に同じノード／グラフ名、
cluster.c:317-320）。

`2825` は現在、完全にクローズされています。fix-2825-rebuild-vlists ミッション（1581 の後）は
まず 1 層分のギャップを閉じました。ポートは C の*正確な*内部エラー状態に到達します
— メッセージの順序を含め stderr がバイト単位で同一
（`Error: rebuild_vlists: lead is null for rank 1`、続いて接頭辞のない
`agerr(AGPREV, ...)` の続き `concentrate=true may not work
correctly.`）— そして `dotLayoutPipeline` は、`dot_position` の失敗を正しく伝播して
`dot_splines`/`dotneato_postprocess` をスキップし、C の `dotLayout`
（`dot_position` の後の `if (r != 0) return r;`、dotinit.c:322-325）に一致します。
続くフォローアップ（パート 2）で、残っていたレンダリング層のギャップが閉じられました。
C の `emit_node` はすべてのノードを `node_in_box(n,
job->clip)`（emit.c:1806-1809）でゲートしており、この中断の経路では、スキップされた
`dot_position` の末尾内の `set_aspect` によって `GD_bb` が設定されなかったため、
`job->clip` は縮退しています — したがって C は*ゼロ個*のノードを出力し、
（同じく縮退した）クラスターの枠だけを出力します。ポートは同じ `node_in_box` のゲートを移植し
（`src/gvc/device.ts:renderNode`、`job->clip` の単一ページ相当として `job.bb`/`job.pad` を使用）、
`g.info.bb` が未設定のときに生きているノード位置からもっともらしい bbox を再計算するのをやめました
（`src/gvc/device.ts:render`、`job.bb = g.info.bb` をそのまま使用。`init_gvc` の
`gvc->bb = GD_bb(g)`、emit.c:3272 を反映）— すべてのレイアウトエンジンは、中断しないすべての経路で
`render()` が実行される前に自分で `g.info.bb` を設定しているため、健全なグラフではバイト単位で
同一であり、この中断の経路でのみ出力が変わります。`2825` は現在 `conformant`
（4 要素の出力、オラクルとバイト単位で同一）です。両パートのメカニズムの完全な追跡は
`.agent-notes/2825-rebuild-vlists-abort.md` を参照してください。`1581` は、そもそも不整合な状態に
到達しません（`rebuild_vlists` ではなく、*別の*上流のクラスターウィンドウのバグ）ため、
生き残ったグラフを完全にレイアウトします — そのギャップは
[#376](https://github.com/knowvah/dot-engine/issues/376) で閉じました。
`1581` のオラクル出力は、上流で定義された意味を持たない回復の残骸です。証拠：
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md)。
これらの入力のすべてで、graphviz 自身の説明によれば、壊れているのは **C のオラクル**です。
`2471`、`1939`、`1435` は上流で
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
です（issue
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471)、
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939)、
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435)、参照
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)）。唯一の修正の試みである
[ドラフト MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849)
は、マージされていないドラフトのままです（最終編集 2026-03-20）。`graphs-structs` は
古くからあるレコードルーティング喪失のクラス (#102/#242/#274/#1323) で、安定版の
graphviz 15.0.0 では正しくレンダリングされます — 開発ビルドのオラクルのリグレッションで、
graphviz!5265（[U12](#u12)）で修正されました。

**C が行うこと。** `init_rank` のメンバー（`2796`、`2471`、`1939`）では、
ネイティブ dot の x 座標の補助グラフが、クラスターの壁制約エッジを通る有向サイクルを閉じます。
その
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
はすべてのノードを走査できず、`Error: trouble in init_rank` を出力し、
レイアウトはその回復状態から先へ進みます — `2471`/`2796` では `Pshortestpath` の三角形分割の残骸と
失われたエッジで終わります。`1435` と `graphs-structs` では、壊れている段階は pathplan 自体です
（耳切り三角形分割の行き止まり、失われたレコードポートのエッジ）。

**入力を検証し、そのうえで忠実にした（ここが要となる部分）。**
`verify-oracle-bug-family` ミッション
（[ブリーフ](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md)）は、
ファミリーのすべてのメンバーについて、両側がネットワーク単体法に与える制約グラフを
1 行ずつダンプし、このファミリーでポートが以前「きれいに」振る舞っていたのは
**4 つの本物のポートの欠陥**によるものだと発見しました。すべて修正済みです。

1. `flatEdges` が C の
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   の呼び出しをスキップしており、フラットラベルの vnode 挿入後にクラスターのランクウィンドウが
   古いままになっていました（これだけで、C が 6 本を失う `2471` でポートは **9** 本のエッジを
   失っていました）。
2. 同一 `group` のエッジペナルティが、同一の空でないグループの端点ではなく、自己ループで
   発動していました
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66))。
3. `CL_CROSS` が C の `_WIN32` の値 100 を使っていましたが、オラクルのプラットフォームでは 1000 です
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141))。
4. 三角形分割の行き止まりが、C の警告して続行 + 直線フォールバックではなく、
   `Pshortestpath` を中断していました
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333))。

修正後、このファミリーの NS 制約のダンプは C と**行単位で同一**になり
（`2471` の rank2 呼び出し 253 回。`1939`/`1435`/`graphs-structs` ではすべての呼び出し）、
ポートは既知の壊れた回復処理を通じて C に従います。失われるエッジも同じ
（2796 では `3->16`、2471 では同一の 6 本）で、要素ツリーも同じです。
`1939` は完全に適合しました。残る数値の差分（と、1435 の異なる pathplan の残骸）は、
回復状態の*内部*の挙動であり、プロジェクトの方針として意図的に追いかけません。

**`2723`（セグフォルト。固定済みで、追いかけない）。** ネイティブの `dot` は
`tests/2723.dot`（無向、`rank=same` のグループ、ラベル付きエッジ）でセグフォルト（終了コード 139）を
起こすため、C には一致させるべき出力がありません。上流の
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) は未解決で、
`tests/test_regression.py:test_2723` は `xfail` です。ポートは
`InternalError`（`INTERNAL_ERROR`。原因は `src/layout/dot/flat.ts:flatLabelYpos` の
`TypeError` で、そこでは `rank[r-1]` が未定義）を投げます。正しいオラクルがないため、
誠実な失敗をそのままにし、ポートは変更しません。`src/layout/dot/flat-2723.test.ts` がそれを固定しています。
上流がこの issue を修正したら、そのテストを更新してください。

**方針メモ。** 以前の A4 の立場（「ポートは issue の期待を満たしている。再現しない」）は、
ポートの非巡回な補助グラフが、害のないローカルなバリアントに由来するという
信念に基づいていました。そうではありませんでした — それは欠陥 (1) に由来し、
その欠陥が `2471` を誤った状態にしていたことが実証されました。C のソースへの忠実さが
勝ちました。ポートは現在、検証済みで同一の入力から C の既知の壊れた結果を再現しており、
ここにあるすべてのエントリーは、**上流が対応する issue を修正したときに再測定すべきです**
（オラクルの出力が変わります。そのアップグレード時にこれらの ID がリグレッションとして点灯することを
想定してください — それは設計どおりであり、陳腐化ではありません）。

**証拠。** ID ごとの比較ページ（並置のレンダリングと証拠の記録）：
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md)、
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md)、
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md)、
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md)、
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
（修正前のベースラインは
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)
に保存されています）。
診断の成果物：`.agent-notes/2471-stale-cluster-windows-missing-reset.md`、
`.agent-notes/1939-group-penalty-clcross-misports.md`。

### A5. 無効な入力バイト（エンコーディングの表現） {#a5-invalid-input-bytes-encoding-representation}

**影響を受けるもの：** #207 以降、調査にはありません。`1367` が唯一のエントリーでした（diverged、
maxΔ 0、構造上の差分 1 件）。現在は **conformant** で、その受け入れは退役しました。
A5 に残るのは、文字列 API 自体の制限と、その下の 2 つの段落です。

**何が異なっていたか。** `1367` は、ノード名の中に裸の UTF-8 後続バイト（`0x80`）を含んでいます。
C は、裸の後続バイト 0x80–0xBF を「それ自身を表す有効な文字」として扱い（`lib/common/utils.c:htmlEntityUTF8`、
警告なし）、ノード名の `<title>` テキストは文字セット変換を完全にバイパスします（`agnameof` のバイトがそのまま `gvputs_xml` に流れます）。
したがってオラクルの SVG は生のバイトを含み、宣言されたエンコーディングにもかかわらず**有効な UTF-8 ではありません**。
コーパスのハーネスは、以前はこのようなファイルを Latin-1 としてデコードしていた（`0x80 → U+0080`）ため、
ポートは整形式の UTF-8（`\xc2\x80`）を出力していました。

**どのように解決したか。** [ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md) により、
ポートは C のバイトモデルを持ちます。`parse` はファイルのバイト列を `Uint8Array` として受け取ります。
整形式の UTF-8 シーケンスの一部ではないバイトは、対になっていない下位サロゲート 1 つ（U+DC00 + バイト）として保持され、
1 バイトとして計測され、`encodeBytes` によってそのバイトとして書き戻されます。
コーパスのワーカーは現在バイト列を読み書きするため、同じ変更でこのファミリーの残りも解決しました。
`1472`（ラベル幅、xdot の `T` のバイト数、Latin-1 フォールバックの 2 つの警告。
`-Tdot` と `-Txdot` でネイティブとバイト単位で一致）、7 つのエンジンの `graphs-b56` の `plain` の行、
そして `share-Latin1` と `windows-Latin1` の `json` の行です。

**文字列で今もできないこと。** `renderSvg`、`tryRenderSvg`、`renderSvgAsync` は文字列を受け取り、
`parse(string)` もそうです。文字列には「バイト `0x80`」を表す方法がありません。
U+0080 は有効な 2 バイトのシーケンス `C2 80` であり、ポートはそれを計測して書き出します。
有効な UTF-8 ではないファイルについてネイティブと同じ結果が必要な呼び出し側は、
`parse` にバイト列を渡します。これは API の契約であり、コーパスのどの行の差異でもありません。
残りのケースは ADR-0005 に挙げられています。`charset=latin1` のバイト入力に含まれる整形式のマルチバイトシーケンス（C はバイトごとに変換し、
ポートは文字を保ちます）と、無効なバイトを含む HTML ライクなラベルです。

**HTML の `SIDES` 警告は、バイトを文字として表示します。** `sidesfn`（`lib/common/htmllex.c`）は、
値のうち `l`、`t`、`r`、`b` のいずれでもないバイトごとに 1 回ずつ警告します。
バイトは `%c` で、符号付きの `char` 値は `%d` で出力します。ASCII 以外の文字（`é` は `0xC3 0xA9`）では、
ネイティブは単独のバイトを 2 つ書き出すため、その stderr も有効な UTF-8 ではありません。
ポートは同じ数値（`-61`、`-87`）で同じ 2 つの警告を出力します。ポートの警告は JS の文字列なので、
各バイトを、その Latin-1 コードポイントを持つ文字（`Ã`、`©`）として表示します。
#207 はこれをそのままにしました（その範囲外です）。

**ラベル内の一部の数値文字参照は、文字を保ちます。** `htmlEntityUTF8`（`lib/common/utils.c`）は参照の値を自ら 1〜3 バイトとして書き出します。
`&#127;`、`&#2047;`、サロゲート（`&#55296;`〜`&#57343;`）、および `0xFFFF` を超える値（`&#128512;` は `FF 98 80` になる）では、
それらのバイトは有効な UTF-8 ではなく、ネイティブはそのまま書き出します。ポートは参照が示す文字を書き出します（サロゲートには U+FFFD）。
テキスト幅はバイト単位で推定されるため、ラベルの幅も異なることがあります。
HTML ラベルは影響を受けません。expat が参照を有効な UTF-8 にデコードするためです。
バイトモデルは今ではネイティブのバイトを保持できますが、それを書き出すと文字列入力の出力が変わります。
#207 の裁定はそれを除外しました。この問題は [#339](https://github.com/knowvah/dot-engine/issues/339) です。

**`charset=latin1` の下の生の DEL は、1 バイトのままです。** `latin1ToUTF8`（`lib/common/utils.c`）は、
値が `0x7F` より小さい場合にだけ 1 バイトで書き出すため、`charset=latin1` のグラフでは、
ネイティブはバイト `7F` を `C1 BF` として書き出します。これは有効な UTF-8 ではありません。
ポートは、文字列入力でもバイト入力でも、`&#127;` の場合と同じく U+007F を保ちます。
これは同じ問題、#339 です。

**証拠。** `1367` の #207 より前の状態：[比較ページ](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)（並置のレンダリングと証拠の記録）。
解決については、[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md) の到達行の表と、
`src/common/html-entities.bytes.test.ts` が再現する 45 件のオラクルのプローブ。

---

### A6. 縮退した入力での `unsigned int` によるキャンバスのオーバーフロー {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**影響を受けるもの：** なし。sfdp の `2556`（NaN レイアウト）は [#208](https://github.com/knowvah/dot-engine/issues/208) 以降ネイティブと一致します。[A6b](#a6b-degenerate-nan-layout) を参照。
`1314` — ファジングで得られた入力（`fontsize="991836031967s8"`）で、
その途方もないフォントサイズにより、描画が約 2.75e11 pt に膨れ上がります。この ID は graphviz 16.1 で **conformant** となり、
その受け入れは退役しました。ポートは、ネイティブの `ROUND` 変換と同じようにページサイズを
狭め（`47f3165d`）、`setup_page` の順序でページクリップを構築します（`da6c4a53`）。以下の
メカニズムの段落は元の差異を説明しています。

**何が起きるか。** C は `job->width` / `job->height` を **`unsigned int`** として保持します
(`gvcjob.h:327-328`)。巨大なポイントサイズの `ROUND(...)`（`emit.c:1249-1250`）は
32 ビットをオーバーフローして mod 2³² で折り返し、SVG バックエンドはそれを
**符号付き**の `%d` で出力します（`gvrender_core_svg.c:258-259`）— そのため C は
`height="-425618343"` と出力します。ポートは、数学的に整合した（折り返さない）値を保持します。
他のすべての値 — ノードの楕円の `cx/cy/rx/ry`、ルートの `translate`、多角形、
テキストの `font-size` — はバイト単位で同一で、最上位の `<svg>` の
width/height だけが異なります。

**追いかけない理由。** C の 32 ビット整数のオーバーフローを再現することは、移植する価値のある
レイアウトの挙動ではなく、入力も縮退しています。上流がオーバーフローを修正した場合
（たとえばフィールドを広げる、またはサイズをクランプする）には再検討します。

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. 縮退した NaN レイアウト（`sfdp`、病的な `repulsiveforce`） — クローズ済み {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**ステータス（2026-11-30）：クローズ済み。** `2556` は、
[#208](https://github.com/knowvah/dot-engine/issues/208) 以降、`plain`、
`plain-ext`、`dot`、`xdot`、`svg`、`json` でネイティブと一致しており、その受け入れは退役しました。
この節は履歴文書として残されています。

**クラス。** `repulsiveforce=100`（⇒ 斥力が `pow(dist, 101)` を使う）で、ばね-静電ソルバーが**両方のエンジンで
NaN** に陥ります。ネイティブのオラクル自身が、すべて `nan` のノード位置とエッジ位置、
および縮退したバウンディングボックスを出力します。異なっていたのは、各側がそのレイアウトをどう書き出すかだけでした。

**メカニズム。** この節はかつて、C は `NaN` を `int` に丸める、と述べていましたが、
それは誤りでした。`compute_bb` はボックスを `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` から始め（`lib/common/utils.c:596-597`）、`fmin` / `fmax`
で広げます（`expandbp` と `expandbbf`、`lib/common/geomprocs.h:45-66`）。これらは一方が
NaN のとき、もう一方のオペランドを返します。ノードのボックスもスプラインの点もボックスに入らないため、
ボックスは開始値のままで、左下隅による平行移動の結果が
`bb="0,0,-4.295e+09,-4.295e+09"` になります。ポートは ±Infinity から始め、
`Math.min` / `Math.max`（NaN を返す）でボックスを広げ、ゼロのボックスにフォールバックしていました。

**クローズ（[#208](https://github.com/knowvah/dot-engine/issues/208)）。** ポートの
2 つの `compute_bb` のコピーは、C の開始値と `fmin` / `fmax` を使い、ラベルについては
`addLabelBB` と同じように比較します（`src/common/compute-bb.ts`）。`plain` は
`nan`、`inf`、`-0` を C の `%.5g` と同じように出力します（`lib/common/output.c:71`）。
この節が挙げていたエッジの描画オペレーションは、#208 の開始時点ではすでに異なっていませんでした。
`xdot` が異なっていたのは `bb` と背景の多角形だけです。同じ変更により、neato の
`mode=sgd` で項の 2 つのノードが一致する場合に、ネイティブの NaN レイアウトが得られます（`lib/neatogen/sgd.c:223-225`
にはゼロ判定がなく、ポートはかつてその項をスキップしていました）。
このようなレイアウトでの差異が 1 つ未解決のまま残っており、受け入れられてはいません。ラベル付きエッジのすべての点が NaN の場合、ネイティブは `polylineMidpoint` (`lib/common/splines.c:1224`) で異常終了し、ポートは出力を返します（[#344](https://github.com/knowvah/dot-engine/issues/344)）。

**これを到達可能にしたポートの修正（追いかけて済ませたものではない — 本物のバグ）。**
これらの修正前は、ポートは縮退状態に到達することすらできませんでした。(1) `armPow`
(`src/common/arm-pow.ts`) は、高速経路でないあらゆる引数で例外を投げていました。現在は、
ARM の `pow.c` の特殊ケースの分岐を完全に移植しており、`pow(NaN, y) = NaN` が libm と同じになります。
(2) `bezierClip` (`src/common/splines-geom.ts`) は、収束判定が C の `while (ABS > .5)` の
単純な否定だった（有限値では等価だが NaN では等価でない）ため、NaN の制御点で永久にループしていました。
現在は C を正確に反映し、NaN で終了します。どちらも C に忠実で、NaN の入力にのみ影響します。

---

### A7. `round()` のボックスの壁の丸め境界（`dot`） {#a7-round-box-wall-rounding-boundary-dot}

**影響を受けるもの：** `graphs-honda-tokoro` と、（2026-07-28 に追加、905 件の母集団に新規に加わった）
その `graphs/directed/` の兄弟 `tree-graphs-directed-honda-tokoro`
（どちらも structural-match、単一のエッジ `n012->n011` で maxΔ ≈ 1 pt）。
兄弟は `samearrowhead` 属性だけが異なり、これはこのペアのルーティングに影響しません —
その `n012->n011` のジオメトリは、ポート側もオラクル側も受け入れ済みの ID とバイト単位で同一であり、
したがって以下のメカニズムはそのまま当てはまります。

**何が異なるか。** `maximal_bbox` のヘッド側回廊のボックスの壁は、2 本の
`n012->n011` の平行エッジが共有する `samehead` ポートについて、C では内部の
x=90 に、ポートでは x=89 に着地します。共有ポートの構築 (`buildSharedPort`) と
平行エッジのグループ化はどちらも C にバイト単位で適合しており、1 px のギャップは純粋に
`round()` の丸め境界の副産物です — 上流の浮動小数点ノイズ約 1e-14 が、ちょうど `.5` の境界上に
ある値を隣の整数へ押しやります。ポートの `maximal_bbox` の式はすでに C のものを正確に
反映しています。

**追いかけない理由。** `round()` は、コーパス内のルーティングされるすべてのエッジが通る
プリミティブです。この 1 つのケースに合わせてその境界の挙動を動かすことは、
2 本のエッジの 1 px のために、コーパス全体にリグレッションの危険を負わせることになります —
`bbox-class-control-hull-vs-curve` に記載された制御ハルの丸めノイズと同じ共有プリミティブの
制約です。完全な診断：
`.agent-notes/honda-samehead-shared-port.md`。

---

### A8. `fp-contract`/FMA の丸め対厳密な IEEE（`dot`）— クローズ済み {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**ステータス（2026-10-12）：クローズ済み。** このクラスで受け入れられているコーパス ID は
もうありません。この節は履歴文書として残されています。既知の 2 つの事例はどちらも
**`conformant`** です：`2620`（2026-07-11）と `2646`（2026-10-12）。

**すべての箇所で判断済み（2026-12-13、#336）。** オラクル自身のコンパイラ出力は、clang が融合する積和をすべて列挙します。移植済みの C 関数にあるそれぞれについて、台帳 (`plans/issue-336-fma-contraction/harness/ledger/`) がポートの扱いを記録しています。すなわち、`fma()` (`src/common/fma.ts`) で融合する、積が正確なのでそのままにする、またはオラクルのベクトル化された主ループと同じく融合しない、のいずれかです。`fmin`/`fmax` の呼び出しは `src/common/libm-fminmax.ts` を通ります。`poly_init` は #336 より前に融合済みでした。以下は履歴です。

**クラス。** clang arm64 は、オラクルのバイナリを `-ffp-contract=on` でコンパイルし、
選ばれた積和のシーケンスを単一の FMA 命令に融合します。ポートは V8 上で動作し、
V8 は厳密な IEEE-754 の丸めを行います。ビット単位で同一の入力でも、
コンパイラが融合を選んだ式のところで、両者は 1〜2 ULP 食い違います。既知だった事例は 2 つあり、2 つの異なる箇所で、2 つの異なる増幅メカニズムを
持っていました。

- **2646** — ULP は `Proutespline` の `points2coeff`/`solve3` の三次方程式の解法の内部で生じ、
  スプラインフィッターの根の数を直接反転させていました。
- **2620** — ULP は `poly_init` の多角形頂点の広がりのループ（ノードのサイズ決定）で生じ、
  下流で `ortho` の忠実な緩和ごとの整数の切り捨てによって増幅され、同コストの迷路回廊の
  同順位の反転になっていました。

**クローズ：`2646`（`0cc05181`、`fix(pathplan): mirror clang fma contraction in spline
intersection`）。** smode の長いエッジの 3 本の区間（`edge2575`、`edge3905`、`edge15467`）は、
接線が平行なバリアの壁で終わるため、`splinefits` の交差の三次式がほぼ二重根を持ちます。
`points2coeff` はその三次式を桁落ちの大きい形で構築します。オラクルは `route.c:397-398` と
`solvers.c:43` を融合するため、厳密な IEEE のポートでは `solve3` の根の数が異なり、偽の交差と
`a` の半減の余分な 1 回が生じていました（maxΔ 42.09）。これが縮減不能であるという以前の結論
（「スプラインフィッター全体でのソフトウェア FMA エミュレーション」、部分的な修正は反証済み）は
反証されました。融合箇所は有限で列挙可能です。ポートは現在、`points2coeff`
（`route.c:397-398`）、`splineintersectsline`（371-372、374、360-361、383-384）、`solve3`
（`solvers.c:41, 43, 46`）とそのインライン化された `solve2`（80、85）のすべての融合を再現して
おり、`solve3`/`solve2`/`solve1` は C の形に移植し直されています。`2646` の捕捉された 42 432 回の
`Proutespline` 呼び出しはすべてオラクルとビット単位で同一です（ジャーナルの行「T7 land」）。
元の診断（メカニズムについては今も有効）：`plans/residual-cleanup/analysis/2646-fp-contract.md`。

**影響を受けるもの（歴史的）：** `2620`（かつては structural-match、maxΔ 585。24 本のエッジパスと
22 個の矢じりで差分 423 件）。**2026-07-11 に conformant に収束しました。**
忠実な `sgraph` の隣接バッファのスピルと `chancmpid` の双方向包含の移植
（`.agent-notes/ortho-maze-circo-rca.md` を参照）が差異を取り除きました。
受け入れエントリーは退役し、この節は A8 クラスの文書として残されています。

**何が異なるか。** `ortho` (`splines=ortho`) のパイプラインは、同一の入力が与えられれば
C にバイト単位で適合します — C の正確な迷路の入力（座標、`xsize`/`ysize`）を
ポートの ortho 段に注入することで証明されました。378/378 本のルート済みセグメントが
バイト単位で同一に出てくるため、`src/ortho` には何の欠陥もありません。
実際の乖離は、迷路の*入力*における 1〜2 ULP です。C の `poly_init` の多角形頂点の広がりのループ
(`shapes.c`) で計算されるノードの `ysize`（およびランク内での累積によって `ND_coord.y`）で、
`-ffp-contract=on` の下では `R.x += sidelength*cosx` が FMA に融合され、ポートの厳密な
IEEE 演算より約 1 ULP 大きくなります（両側とも算術的に同一の式を実装しています）。
`2620` には小数幅の多角形ノードが 173 個あり、すべてで C ≥ ポートが 1〜2 ULP の差です。
その ULP は、`ortho` のダイクストラの緩和によって増幅されます — 導入されるのではなく —。
緩和はステップごとに実行中の距離を忠実に切り捨て（`sgraph.c:165`、ポートでは
`Math.trunc` として反映）、重みは生のセルの広がりから導かれます
（`maze.c:257`）。ULP だけずれたジオメトリが、4 本のルート済みエッジ（パスとその矢じり）で
同コストの回廊の同順位を反転させ、残る差分は、その 4 つの反転から波及する
±1 トラックの番号の振り直しです。

**当時受け入れた理由（対照実験で示したもの。履歴）。** `-ffp-contract` のみを変えた
スタンドアロンの C ハーネスが、乖離した六角形の頂点で両側を再現しました。
`-ffp-contract=on` → `310.29250168188713`（オラクルと一致）、
`-ffp-contract=off` → `310.29250168188707`（ポートと一致）で、乖離する演算は頂点 `i=3`
（`R.x=-0.50000000000000011` 融合 対 `-0.5` 非融合）に切り分けられました。2 つ目の
入力注入実験（唯一の変数：ortho の入力値）が増幅器を確認しました。ポート自身の
`orthoEdges` に C の正確な `coord`/`xsize`/`ysize` を与えると、4 つの回廊の乖離はすべて 0 になります —
ortho のコードに欠陥はなく、単に（C 自身の迷路コストのルーティングと同様に）
入力の 1〜2 ULP のずれに敏感なだけです。
当時はコンパイルの副産物として受け入れていましたが、現在はポートもこれを融合します。
完全な診断：`plans/ortho-2620-residual/analysis/2620-ortho-route.md`。

**エミュレートした例外（受け入れていない）：`visibility.c:area2`。** 1 つの融合箇所は、
受け入れるのではなくビット単位で再現されています。pathplan の `area2` は `fnmul`+`fmadd`（正確な第 1 の積 − 丸められた第 2 の積）にコンパイルされるため、
線分上のすべての点で符号が 0 になるわけではなく、線分の端点とビット単位で等しいクエリ点でさえ 0 になりません。
`src/pathplan/visibility.ts` は同じ積を融合し、`src/pathplan/triang.ts:area2Sign` が符号を取ります。
通常の符号と融合の符号が証明可能に一致する箇所では通常の差で決まり、ゼロ近傍のケースでは融合した値で決まります。
graphviz!5265（[U12](#u12)）までは、この関数は `triang.c:ccw` であり、その符号が終点をすべての三角形の外に置くと `Pshortestpath` は失敗していました（"destination point not in any triangle"）。
その場合 `makeMultiSpline` は、結合されたすべての 2 サイクルで通常のルーティングにフォールバックしていました。
[#450](https://github.com/knowvah/dot-engine/issues/450) 以降、外側への距離が 1e-6 未満の終点は、
両側で最も近い三角形が引き受けます。
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm の三角関数の 1 ULP → CDT の同一円周上の同順位の反転（`circo`/`twopi` のマルチスプライン） {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**クラス。** V8 の `Math.sin`/`Math.cos` は、Apple libm の `sin`/`cos` とビット単位で同一では
ありません（証明済み：8 つの楕円障害物の角の角度の 1 つ、`2π·4.5/8` での 1 ULP の不一致）。V8 の三角関数の丸めは CPU と Node のバージョンにも依存します。その角度では、arm64 上の Node 22–26 は 1 ULP ずれた値を返し、x64 上の Node 26 と arm64 上の Node 20 は正しく丸められた値を返します。この台帳のウォークと RCA は、オラクルの macOS arm64 ホスト上でオラクルと並べて実行したものです。
`makeObstacle` の外接 8 角形の角はその ULP を引き継ぐため、三角形ルーターの入力座標は
オラクルと最大 6e-14 異なります。対称なレイアウト（ランク／リング上の同じ大きさのノード）では、
ルーターの四角形が実数演算では**ちょうど同一円周上**になるため、厳密な内接円の述語は
刃の上に立つことになります。入力の ULP がその符号を反転させ、制約付きドロネーの対角線が反転し、
オラクルでは `Pshortestpath` に失敗した回廊の多角形（"destination point not in any triangle" →
通常のスプラインへのフォールバック）が、ポートでは成功しました（またはその逆）。
結果として得られるスプラインは約 0.2〜0.5pt 異なりました。graphviz!5265（[U12](#u12)）以降、丸めで頂点が外に置かれることによる回廊の失敗はなくなったため、
このクラスのこの影響はなくなりました。反転した対角線が別の回廊を選ぶことは、今でもあります。（現在はクローズ済みの）**A3**/**A8** の兄弟です。
C のソースのセマンティクスより下の、縮減不能な浮動小数点の移植性の制約であり —
一致させるには、Apple libm の `sin`/`cos` の正確な丸めを JS で再現する必要があります。

**16.1 での再ベースライン。** マルチスプラインの回廊の幾何に、clang の FMA 融合
（楕円の角の被開方数、`mkCtrlPts`、`DIST` = sqrt(fmadd)、`line_intersect` の内積）が
欠けていました。`f66ac638`（`fix(neato): mirror fma contraction in multispline routing
geometry`）がそれを再現しました。このクラスが下記の同一円周上の同順位に帰していた twopi と
neato の `241_0` は **conformant** になり（受け入れは退役）、sfdp の `42` には同順位が
まったくなかったことが判明しました（A1 のずれです。[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)
を参照）。fdp の `241_0` はその後、三角分割に対するポート側の 2 回目の修正（辺の入れ替え後の面の頂点順序。下の fdp の段落を参照）により **conformant** になりました。circo の `241_0` は `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon` により **conformant** になりました。arm64 では V8 の `Math.sin(9π/8)` は
正しく丸められた libm の値から 1 ULP ずれており、それがすべての楕円障害物の角の 1 つを
動かして回廊を反転させていました（受け入れは退役）。ポートは現在、9 つの角の値すべてをホスト libm のテーブルから読み取るため、結果はランタイムの `Math.sin` に依存しなくなりました。sfdp の `241_0` は同じタスクで
再診断され、現在は A1 です（下の sfdp の段落を参照）。

**影響を受けるもの：** `2343`、`2239`、`share-b29`、`windows-b29`（twopi、
それぞれ 1〜2 個のエッジラベルの位置の差 — libm の 1 ULP は
`poly_init` の単位頂点の三角関数 (`hypot`/`atan2`/`sin`) で生じ、あるノードの
計算された高さを、オラクルがちょうど着地する最小サイズのクランプより 1 ULP 超過させ、
xlabel の R 木の読み込みでの `floor()` を通して、単一のラベル候補の反転へと連鎖します。
正しく丸められた hypot による修正が試され、反証されました。`2343` は直りましたが、
`2168_3` がリグレッションしました。その 8 角形のサイズ決定は、オラクルの値が正しく丸められた
ものではない同じ呼び出しを通ります — 両方でオラクルに一致する決定的な hypot の方針は存在しません）。
`2168_1` はもともとこのクラスにありましたが、ポートがオラクルの fp-contract された `ccw`
（pathplan の `triang.ts`）をエミュレートした時点で適合しました。その回廊の失敗は、
FMA 化された `pointintri` の頂点端点の拒否に支配されており、ポートがそれをビット単位で
再現するようになったため、CDT の対角線の ULP の同順位はそこでは現れなくなりました。graphviz!5265（[U12](#u12)）以降、
どちらの側でも回廊は失敗せず、`2168_1` は neato、circo、fdp、sfdp でネイティブと一致します。

**受け入れる理由（縮減不能であることは対照実験で証明済み）。**
CDT 自体は潔白です。ポートの `mkSurface` は GTS 0.7.6 の逐次挿入の忠実な移植であり
（`cdt.c`：1→3 の分割 + 再帰的な `swap_if_in_circle`、制約エッジは事前に作成され
スワップ不可、`remove_intersected_*` + `triangulate_polygon` による制約の強制）、
**本物の GTS ライブラリ**をリンクしてポートのビット単位で正確なルーター入力を与えた
スタンドアロンの C ハーネスは、ポートの三角形分割を面ごとに再現します
（2168_1：22/22、241_0：185/185）。2 つの入力集合での内接円の行列式の厳密な有理数評価が、
符号の反転を確認します（ポートの入力では +1、オラクルの入力では −1）。残る変数 —
1 ULP の三角関数の差 — は、`Math.sin` と `sin` のビットパターンを直接比較することで
切り分けられました。

**エンジントラックの受け入れ（`accepted-divergences-engines.json`）。**
<a id="a9-engine-track-twopi-circo"></a> twopi/circo の **xdot エンジン
トラック**（`parity-twopi.json` / `parity-circo.json`、ネイティブの `dot -K <engine>
-Txdot` オラクル、`test/corpus/engine-walk.ts`、±0.01 での意味的な描画オペレーションの比較
— `test/golden/compare-xdot.ts` を参照）は、上で引用した dot エンジンの SVG 調査とは独立に、
この同じメカニズムを示します。twopi の `2239`（描画オペレーションの差分 1 件 — `_ldraw_` の
エッジラベルのテキスト位置の反転で、同じ `poly_init` の単位頂点の三角関数の ULP が
`floor()` の xlabel R 木の連鎖を通って連鎖したもの。`2343`、`share-b29`、`windows-b29` は
もともとこのエントリーで受け入れられていましたが、`polylineMidpoint` の忠実な fmadd の融合により
2026-07-11 に*修正*されました — 後述の b29 ファミリーの段落を参照）と、circo の `241_0`（描画
オペレーションの差分 41 件、エッジ `1->2` のルート済みベジェで Δ≈0.2pt — 同じ
CDT の対角線による回廊の反転。意思決定ジャーナル、2026-07-10 の「CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed」エントリー。**2026-10-23 に退役** — ポートが障害物の 8 角形にホストの libm の
`cos`/`sin` を使うようになって conformant、上の 16.1 での再ベースラインを参照）。エンジントラックのレベルでは
`test/corpus/accepted-divergences-engines.json` により受け入れられ、
`parity-report.ts` によって `PARITY-twopi.md`/`PARITY-circo.md` に結合されます — dot トラックの
`PARITY-dot.md` に対して `accepted.ts` が行うのと同じ結合です。

**circo `2475_2` と `2095_1` — 同一円周上の closestNode の hypot の同順位（修正済み）。** この 10762 ノードのグラフの
28 ノードのコンポーネントの 1 つで、circo の `getRotation`
(`circpos.c:73-92`) は、サブブロックの回転を決めるために `hypot` を使って
レイアウトの原点に最も近いブロックノードを選びます。同一円周上にある 2 つのノードは
実質的に等距離であり、V8 の正しく丸められる `Math.hypot` と Apple libm の `hypot` は、
その距離を 2 ULP 離れて丸めます。これが厳密な `<` を反転させ、別のノードを選び、
サブブロックを約 20° 回転／反転させます（18 個のノードが移動し、最大 296.7pt。
他の 10744 個のノードはビット単位で同一で、ブロックツリー、円の順序、すべての
`centerAngle` も同様）。`2095_1` も同じ同順位に当たっていました（描画オペレーションの差分 2197 件、ブロックの剛体回転 3 回）。どちらも 2026-10-16 まで受け入れられていましたが、その日に最近傍ノードの探索が、ポートにある Apple の `hypot` のビット単位で正確なモデル（`src/common/libm-hypot.ts`）に切り替わり、現在はどちらも適合しています。スタンドアロンの再現：
`.agent-notes/circo-2475-590-repro.dot`、完全な RCA：
`.agent-notes/circo-b81-2475-rca.md`。

**twopi `2470` — xlabel R 木によって増幅された放射座標の ULP。**
（graphviz 16.1.2 以降の経緯：`2470` は[レンダリングスキップ](#render-skip-16-1-2)によりすべてのエンジンのスイープから外れ、そのレジストリのエントリーは撤回されました。
ネイティブの `twopi` は今もこれをレンダリングします。）
2470 は 140 本のエッジを持つグラフで、その HTML `<table>` のエッジラベルは、
ほぼ重なる放射状のアンカー上に集まります。neato ファミリーでは、エッジラベルは
貪欲な xlabel 配置器 (`label/xlabels.c`) によって外部ラベルとして配置され、これは
ヒルベルト順の R 木を使って最も重なりの少ない候補のコーナーを選びます。
ポートのスプラインとノード座標は、出力精度でオラクルと一致します（1e-7 でも
スプライン／ノード／bbox の差分はゼロ）が、あるノードの放射状の
`ND_coord.y` は約 2 ULP 異なります（Apple libm の `sin`/`cos` 対 V8 の `Math`）— 適合性の基準を
はるかに下回りますが、`objplpmks` の `floor(pos.y − sz.y/2)` の境界をちょうど 0 でまたいでしまい、
そのオブジェクトの R 木の矩形を 1 単位反転させます。ヒルベルト順／ツリーのグループ化の変化により、
`RTreeSearch` が別の枝を刈るため、約 140 個のラベルがそれぞれ隣の候補のコーナーに
スナップします（各差分は固定の (+幅, −行の高さ) のステップ）。配置器、オブジェクトの順序、
矩形の丸め、`CombineRect`（C の min-min の癖を忠実に反映している）、および int32 のヒルベルトキーは、
それぞれ忠実であることが検証されました。乖離は上流の放射三角関数の ULP であり、
twopi の `1855` と同じ理由で縮減不能です。2026-07-11 に受け入れ。完全な RCA：
`.agent-notes/twopi-2470-rca.md`（その ID が朝に「合格」していたのは、古いオラクルのバイナリによる
副産物であり、ポートのリグレッションではなかったことも記録しています）。

**osage `1855` — 障害物頂点の fp-contract による拡散（osage、修正済み）。** 上の twopi の
`1855` の放射状の鏡像のエントリーとは別物です。osage ではノードの中心はオラクルと
ビット単位で一致し、110 件の描画オペレーションの差分は、ノード行の鏡像側に配置された
3 本の障害物ルーティングのエッジです（X はビット単位で一致、Y は鏡像）。
`circumscribed_polygon_corner_about_ellipse`（`neatosplines.c:301`）からの
8 角形の障害物の頂点は、C と 3〜4 ULP 異なります。clang の `-ffp-contract=on` が
`ellipse_tangent_slope`/`line_intersection` の `a·b±c` の連鎖を単一丸めの
FMA に融合する一方、V8 は各演算を丸めるためです。C の融合した丸めは、角の x 値の
ガターの列を 1 つのビット同一の double にまとめます（ちょうど共線）が、
ポートのものはそれを 1 ULP 離れた 2 つの値に分けます。これが可視性の
`clear()` の接線テストを反転させ — ガターがもう塞がれなくなり — 約 20 本の
可視性エッジを追加し、ダイクストラは上下のホモトピーの同順位を
鏡像側へと解決します。対照実験：それ以外は手を加えていないポートに C の正確な障害物の
座標を注入すると、乖離しているエッジは**ゼロ**になり、合法的な配置、可視性、ダイクストラ、
スプラインの連鎖が完全に潔白であることが示されます。C の libm の `cos`/`sin` だけを注入しても
何も変わりません。2026-07-11 に受け入れ。完全な RCA：`.agent-notes/osage-spline-family-rca.md`。
`af7e291b` で修正しました。この修正はオラクルの融合された積和をモデル化しています。
2026-12-16 のスイープでは、osage の `1855` は xdot、json、plain で合格したため、
そのエンジン、json、plain のエントリーは退役しました。同じスイープで、fdp の `2183`、
`56`、`graphs-viewport` の json のエントリーも退役しました。これらは現在は適合しています。

**b29 ファミリー（twopi、修正済み）。** 4 つの b29 バリアントは 1 つの刃の上の状態を共有していました。
`EqmtTyp` のエッジラベル（`Node14732->Node14731`）は、placeLabels の辺の選択における
厳密な同順位の上にあり、その結果は周囲のオブジェクトにおける twopi のレイアウトの
1 ULP のずれに依存していました。`polylineMidpoint` での忠実な fmadd の融合
（states ファミリーの修正、2026-07-11）により、ポートのラベルのアンカーはオラクルのものと
ビット単位で同一になりましたが、それでも同順位は 4 つのバリアントのうち 2 つ
（`graphs-b29`、`linux.i386-b29`）で逆に解決され、残る 2 つ（`share-b29`、`windows-b29`）は
適合していました — そして `2343` の受け入れ済みの A9 のラベルの差分は完全に解消しました。
上限：描画オペレーション 1 件、ラベルの y で Δ12pt。2026-10-20 に、ポート内のすべての Bezier 評価が、
clang が graphviz の `Bezier` を縮約するのに合わせて、
融合された 1 つの `bezier()` を通るようになりました（`e37e72f0`）。
これにより上流のずれが取り除かれ、`graphs-b29` と `linux.i386-b29` も
適合するようになり、それらの受け入れは撤回されました。完全な RCA：
`.agent-notes/twopi-states-rca.md`。

同じ placeLabels の刃の上の状態は、**osage** のトラックにも現れました（2026-07-11 に受け入れ、
完全な RCA：`.agent-notes/osage-small-tail-rca.md`）。
`linux.i386-b29` と `share-b29`（それぞれ描画オペレーションの差分 2 件 — あるエッジラベルの
x アンカーが 878.28 対 841.06 に着地し、ビット単位で同一のスプラインの中点 859.67 を中心に
対称に、つまりラベル幅の ±半分に配置される。2 つのバリアントは互いに鏡像）と、`1652`
（描画オペレーションの差分 2 件 — 2 本のエッジがそれぞれ、同一の中点を中心にラベルのアンカーを
1 つずつ反転させる（1 つは x、1 つは y）。スプラインと矢じりはビット単位で同一。
オラクルは完全にレンダリングするため、これは既知のネイティブのタイムアウトによる不安定さではない）。
いずれの場合も、エッジのジオメトリはビット単位で正確であり、ラベルの辺の選択の同順位だけが、
1 ULP ずれた周囲のもとで逆に解決されていました。
2026-10-20 の融合された `bezier()`（`e37e72f0`）はこのずれも取り除きました。
3 件すべてが適合するようになり、受け入れのなかった osage の `2371` も同様で、
それらの受け入れは撤回されました。

osage のトラックは `polypoly` の 3 つ組（`graphs-polypoly`、
`share-polypoly`、`windows-polypoly`。2026-07-11 に受け入れ、完全な RCA は
`.agent-notes/patchwork-tail-rca.md`）を抱えています。唯一乖離する演算は、
歪んだ四角形の向き 180 の頂点での、むき出しの超越関数 `cos(π+θ)` です —
V8 の `Math.cos` は正しく丸められますが、Apple libm の `cos` は引数に依存する
±1 ULP の誤差を持ちます（そのため libm の下でのみ `|cos(π+θ)| ≠
|cos(θ)|` になる）。1 ULP のノードサイズの差が pack の `GRID`/`ceil` に入り、
周長の同順位を押し込み、qsort が 2 つのコンポーネントを互いのパッキングセルに配置します —
形状もルーティングの誤りもない、ノード全体の剛体的な入れ替えです。正しく丸められていない
libm の超越関数を再現できる決定的な書き換えは存在せず、典型的な A9 の形です。

同じメカニズムは、2026-07-28 に、より大きな兄弟
`tree-graphs-directed-polypoly`（`graphs/directed/polypoly.gv`、905 件の母集団に新規。
描画オペレーションの差分 112 件、osage のみ）で確認されました。乖離する演算は
同一のノード `9004` の `cos(π+θ)` の 1 ULP の箇所です — C とポートの `bb.x` の値は
元の RCA とバイト単位で一致します — が、この 76 ノードの入力では伝播が osage の
`arrayRects` を通ります。`acmpf` はパックセルを生の `width+height` の和で並べ替え、
libm の 1 ULP 高い幅は `9004` を、その回転した兄弟 `9000/9002/9006` より厳密に先に
並べさせますが、V8 の正しく丸められた値は、不安定な qsort が異なる順序で並べる
厳密な 4 者の同順位を残します — 行優先のセルが異なり、`9002`/`9006` の入れ替わり、
そして列幅の `fmax` の連鎖が、8 個の隣接ノードを x 方向にずらします。
ポート自身の `arrayRects` に、C のノードサイズとポートのノードサイズをそれぞれ与えると、
スイープで動いた 10 個のノードが、x の差分がバイト単位で一致して再現され、
因果の連鎖が閉じます。

さらに 2 つのエンジントラックの事例が、2026-07-11 に根本原因を特定されて受け入れられました
（完全な RCA：`.agent-notes/circo-edge-tail-rca.md`）。twopi の `241_0`（描画オペレーションの差分 6 件。当時は上の circo のエントリーと同じ CDT の
同一円周上の内接円の同順位に帰されていた。**graphviz 16.1 で退役** — `f66ac638` 以降
conformant であり、14 点対 8 点の回廊の反転は同順位ではなく、再現されていなかった FMA 融合
だった）と、circo の
`windows-tree`（1 本のファンエッジで描画オペレーションの差分 10 件 — circo の配置の三角関数が
`node2.y` を、ちょうど対称な値 18.0 の周りで `node8.y` より 1 ULP だけ上に着地させ、
`closestSide` の dyna のヘッドポート選択が、その厳密な同順位で TOP/BOTTOM を反転させる。
ノードの位置とボックスは、それ以外ではオラクルとビット単位で同一。**2026-10-18 に廃止** — ポートの DIST2 が clang の融合形式を取り、この厳密な同順位を C と同じく解決するようになって一致しています）。

**sfdp のエンジントラック — `241_0`（A9 → A1 に再分類、2026-10-23。2026-12-24 に退役）。**
graphviz!5265（[U12](#u12)、[#450](https://github.com/knowvah/dot-engine/issues/450)）以降、
0.01 pt を超える差はありません。下記のずれは今も存在しますが、最後の桁だけを動かします。
両側がこのグラフのすべての回廊をルーティングするようになったためです（ネイティブは 4 つの終点を新しい分岐で受け付けます）。
この段落の残りは履歴です。

<a id="a9-sfdp-fp-ties"></a> sfdp の xdot エンジントラック（`parity-sfdp.json`、
ネイティブの `dot -Ksfdp -Txdot`、±0.5）は、ここで `241_0` を CDT の同一円周上の内接円の
同順位として挙げていました。`fix(T28)` は計装したネイティブの sfdp でこれを再診断しました。

- `241_0` — エッジ 1->2 での描画オペレーションの差分 7 件（`ptCount 8 vs 20`）。レイアウトは、
  macOS の libm の `pow(dist, 2)` が正しい丸めより 1 ULP 小さい値を返す最初の斥力の項
  （最も粗いレベル、反復 22。レイアウト忠実度のギャップの下のホスト libm の `pow` の
  エントリーを参照）からずれ始め、適応的な冷却がそれを刃の上のような位置へと増幅し、
  そこではエッジ 1->2 が異なるルートを取ります。ネイティブの `pow` の値を注入すると、
  すべてのトレース行と最終的な xdot が一致します。注入した位置で見えたルーティングの
  残差は、一部が注入の産物で、一部が障害物の 8 角形での V8 の `Math.sin(9π/8)`（arm64 では 1 ULP ずれる）であり、
  ポートは現在これをホストの libm から取っています（circo の `241_0` も conformant に
  した修正です）。残るのは A1 のずれです。

> **sfdp の `42` を A9 → A1-drift に再分類（graphviz 16.1 同期）。** 以前はここで CDT/libm の
> 内接円の同順位として列挙されていました。ミッションの調査で別の事実が分かりました
> （[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)）。かつての回廊の反転は、マルチスプラインの回廊の
> 幾何におけるポート側の FMA の移植ミスで、`f66ac638`（`fix(neato): mirror fma contraction in
> multispline routing geometry`）で修正されました。ネイティブの位置を注入すると、ポートは
> ネイティブの xdot を正確に再現します。残る残差（ノードのオフセット 0.06〜0.65 pt）は反復的な
> ずれで、最も粗いレベルでの Apple libm の `pow(dist, 2)` とポートの ARM `pow` の間の 1 ULP の
> 不一致が発端となり、より細かいレベルで増幅されたものです — A1
> （[A1](#a1-floating-point-determinism-force-directed-engines) を参照）。

> **`2095` を A9 → A1-drift に再分類（2026-07-22）。** 以前はここで
> 「hypot の兄弟」（空の名前のノード `""->"4"` のエッジでの 0.7pt 未満のずれ）として
> 列挙されていました。その残差は**ハーネスの副産物**でした。原因特定のインジェクターの
> `GVTS_POS` の正規表現が名前の文字を 1 つ以上必要としていたため、`""` という名前のノードは
> 一度も注入されず、その 2 本の接続エッジを引きずっていたのです。インジェクターが空の名前に
> 一致するよう修正されたことで（`(.+)`→`(.*)`、`src/layout/neato/splines.ts`）、sfdp の `2095` は
> 注入すると**残差 0** になります — 純粋な力のずれであり、算出される A1-drift の
> クラスに含まれ、ルーティングの浮動小数点の同順位ではありません。その ID ごとの受け入れは
> `accepted-divergences-engines.json` から削除されました。（後述の fdp の `2095` と同じ発見です。）

**新たな対照実験（2026-07-21）。** ネイティブ対 V8 の `hypot` のプローブ
（`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`）：システムの C の `hypot` を
コンパイルし、代表的なフラットエッジの偏差入力で Node の `Math.hypot` と比較すると、
6 件中 2 件で 1 ULP の不一致が示されます（Δ 7.1e-15 と
5.7e-14）— 分割数を反転させる、分割閾値の刃の上の状態です。
縮減不能：Apple libm を再現する移植可能な hypot はありません（同じ境界についての
`arm-pow.ts` の前例）。`sfdp.241_0` は、かつてこのクラスで受け入れられていましたが、
T28 以降は A1 のずれとなり、退役しました（上を参照）。`sfdp.42` はこのクラスには
**含まれません**。そのレジストリのエントリーは A1（`comparisons/sfdp-42.md`）であり、上の
プローブでは説明できませんでした。

**fdp** の xdot エンジントラック（`parity-fdp.json`、ネイティブの `dot -Kfdp -Txdot`、
±0.5）は、以前は同じグラフ `241_0` をこのクラスとして示していました。
オラクルの正確なルーティング前の位置を注入しても、1 本のエッジ
（`0->1#0`、maxΔ 3.39pt）に数値の `unfilled_bezier` の差分 11 件が残り、
それは同一円周上の内接円の同順位に帰されていました。その帰属は誤りでした。
`fix(T9): start swapped
cdt faces at the new diagonal as gts does`（2026-10-22）が
ポート側の誤った移植を見つけました。GTS の `swap_if_in_circle` は 2 つの新しい面を
`gts_face_new(en, e5, e2)` と `gts_face_new(en, e3, e4)` として作り（`cdt.c:509-511`）、
`gts_triangle_vertices` は面をその辺の順序から読むため、ネイティブはそれらを
(v3, v4, v2) と (v4, v3, v1) として列挙します。ポートは両方を 1 つずつ回転した状態で保存しており、
マルチスプラインルーターの `triCenter` はその順序で頂点を合計していました。順序を修正すると、
fdp の `241_0` はすべてのトラックでネイティブと一致し（xdot は pass、json は conformant、
plain と stderr は一致）、`accepted-divergences-engines.json` と
`accepted-divergences-json.json` のエントリは退役しました。一方、fdp の `2095` は **A9 ではなく A1-drift** です。
空の名前の 1 つのノードを注入すると（原因特定のインジェクターが `""` という名前のノードに
一致するよう修正された後）、その残差はゼロに収束します — 以前の「A9 のロングテール」は、
注入されなかった空のノードが接続エッジを引きずっていたものでした。sfdp の `2095` の受け入れも
同じ盲点でした — 修正したインジェクターでの sfdp の原因特定の再生成（2026-07-22）は、
それも 0 に注入されることを確認し、その受け入れは削除されました（上の
`2095 reclassified` の注記を参照）。

**sfdp `2168_3` — `poly_init` における Apple libm `sin` の 1 ULP 差（2026-12-24 に解決）。** graphviz!5265（[U12](#u12)、[#450](https://github.com/knowvah/dot-engine/issues/450)）以降、両側がこのエッジをルーティングして何も出力せず、xdot はバイト単位で一致します。`sin` の差は今も存在しますが、出力は何も変えません。この段落の残りは履歴です。**影響:** sfdp `2168_3`（stderr のみ。ポートは `Pshortestpath` 警告を 1 件余分に出力する。両側とも直線にフォールバックするため xdot エンジントラックのウォークは通過する）。 **相違点:** `shapes.c:2329` は `temp = GAP / sin(gamma)` を計算する（ポート側 `src/common/poly-sizing.ts:379`）。gamma = 1.0092081171617377 のとき macOS の libm は 0.8464104077694533、V8 は正しく丸められた 0.8464104077694532 を返す（1 ULP）。この差は multispline ルーターに（`neatosplines.c:428,444` → `multispline.c:598`）ルーター点 10/18、y 28.391789367446776 対 …78 として到達し、共円の台形（点 9、10、15、16）が別の Delaunay 対角線で三角形分割されるため、エッジ 1 のコリドー多角形が異なり、ポート側の多角形で `Pshortestpath` が失敗する。 **受容理由:** この `sin` 値だけを注入する対照実験で stderr・三角形・多角形・xdot がネイティブと一致する（`atan2` だけでは一致しない）。sfdp の位置はビット一致で、incircle 述語、pathplan、`makeObstacle` の hypot、輪郭リングの演算順序は除外済み。一致させるには Apple の `sin` のビット正確なモデルが必要だが、そのソースは非公開であり、移植可能なコードでは再現できない（`arm-pow.ts` の先例と同じ境界）。 **根拠:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md)、2026-10-20 T13 の行。

---

### A10. ポリオミノパッキングにおける V8 の `Map` サイズ上限（`2784`、パックベースの 5 エンジン） {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**graphviz 16.1.3 時点の状況：現役だが、2026-12-25 以降はスイープから外れ、エントリーもありません**（この節の最後の段落）。
16.1.3 はページのサイズを飽和させ（[#358](https://github.com/knowvah/dot-engine/issues/358)、
`lib/common/emit.c:init_job_pagination`）、ポートも同じようにするため、`2783` と `2784` は `dot` の調査で conformant です。
上限そのものは変わりません。ポートは両方の id で、5 つのエンジンすべてで、
xdot、`json`、imagemap において `Map maximum size exceeded` を投げます（30 回中 30 回、
2026-12-14）。パッチ適用済みの 16.1.3 オラクルは完了します。`circo` の `2783` では、
ステップ 2147483647 と 2 011 656 764 個のセルを出力します。これはポートが到達するのと同じ数値で、
常駐メモリは 68.4 GB です（2026-12-15）。

この節の残りは graphviz 16.1.2 について述べています。

**影響を受けるもの：** `circo`、`twopi`、`neato`、`fdp`、`sfdp` での `2784` と `2783`。
ポートは、5 つのエンジンすべての xdot、`json`、imagemap のスイープでエラーを投げます。
`plain` スイープでは、ネイティブオラクル自体がスイープの制限時間 300 秒以内に完了しないため、
それらの行はオラクルエラーです（`sfdp` の `plain-ext` での `2783` は例外で、ネイティブは完了し、
ポートがエラーを投げます）。ネイティブはこれらの入力に 180〜410 秒かかるため、マシンの負荷が高いときは
`json` や imagemap の行もオラクルエラーに見えることがあります。`dot`、`osage`、`patchwork` では
どちらも合格します。

`2783` は `2784` と同じ形をしており、graphviz 16.1.2 でスイープに加わりました。
16.1.2 では、そのポートエラーの 15 行にレジストリのエントリーがなかったため、
ダッシュボードには受け入れられていないポートエラーとして表示されました。`twopi`、
`neato`、`fdp`、`sfdp` での `2784` の `json` の行も同様でした。`1ac8efd5` から上記の 16.1.3 のエントリーまで、
30 行のいずれにもエントリーがありませんでした。

**何が起きるか。** `lib/pack/pack.c` は、コンポーネントが占めるセルを `PointSet` に記録します。
`2784`（高さ 3e16 pt の単一ノード、`splines="ortho"`）では、忠実な整数の `step`/配置の演算に
2 011 656 764 個のセルが必要です。ネイティブの 16.1.0 は常駐 67.3 GB（ピーク 101 GB）を使って
482 秒で完了します。ポートの `PointSet` は JavaScript の `Map` で、V8 はこれを 2^24 エントリーに
制限しているため、`Map maximum size exceeded` を投げます。

**受け入れる理由。** コードより下の層のランタイム制限であり、ロジックの欠落ではありません。
原因は `97fcccd8` の忠実な演算です（それ以前は、ポートは小さく誤ったレイアウトを計算しており、
上限に到達しませんでした）。受け入れられる結果は `diverged` 判定ではなくスローされたエラーであるため、
2026-12-26 まで、`accepted-divergences-engines.json`、`accepted-divergences-json.json`、
`accepted-divergences-map.json` のエントリーは `verdict: "port-error"` と `errIncludes: "Map maximum size exceeded"` を宣言していました。
証拠：[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md)。

**2026-12-25 以降、スイープから除外。** 両方の id は、この 5 つのエンジンについて `test/corpus/engine-exclusions.json` に登録されています。
ネイティブは、この上限を確認するたびに数分と約 65 GB を必要とするためです。
そのレジストリのエントリーは退役しました。これらの id で別の失敗が起きても、
スイープにはもう現れません。

### A11. 退化した入力における GTS の Delaunay 面の順序 — クローズ済み {#a11-gts-delaunay-face-order-on-degenerate-input}

[U13](#u13) で解決しました。オラクルは GTS を使わずに三角形分割し、面を 1 つの固定した順序で返し、
ポートはその順序に従います（[#433](https://github.com/knowvah/dot-engine/issues/433)）。
GTS はポインタをキーとするテーブルの順に面に番号を付けるため、ネイティブ自身の順序が実行ごとに変わっていました。
1 つの退化した入力に対する 60 回の実行で、22 通りの出力になりました。`test/triangulation/oracle.test.ts` は、
面を C のものと順序どおりに比較します。

### A12. 字句解析器エラーに `<stdin>: ` 接頭辞が付かない {#a12-no-stdin-prefix-on-lexer-errors}

**影響を受けるもの：** 字句解析器（`aagerror`）が stderr に報告する DOT の構文エラー。

**何が異なるか。** 標準入力を読むネイティブの `dot` CLI は `<stdin>: syntax error in line N …` を出力する。ポートは同じメッセージを接頭辞 `<stdin>: ` なしで出力する。

**受け入れる理由。** `aagerror`（`lib/cgraph/scan.l:157`）は `InputFile` が設定されている場合にのみ `InputFile: ` を付加する。CLI は標準入力を読むときにこれを `<stdin>` に設定するが、ポートが写しているライブラリのエントリ `agmemread` は未設定のままで、接頭辞を出力しない。ポートには CLI がないため、報告すべき `InputFile` が存在しない。stderr プローブは比較時にこの接頭辞を正規化する。

### A13. `_background` の再生で解放された塗りつぶし色（svg） — クローズ済み {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 は、グラデーションの `bgcolor` のストップの色を、`emit_xdot` がグラフの描画オペレーションを再生する前ではなく後で解放します（上流の issue [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)）。
独自の塗りつぶし色を持たないオペレーションは、ポートが以前からそうしていたように、
ネイティブの出力でもグラデーションの最初のストップを出力するようになりました。
`src/gvc/emit-xdot.test.ts` と `draw-replay-a13` は、両者を完全一致で比較します。

### A14. 兄弟クラスターの組ごとに 1 本の補助エッジ（`2475_1`、dot） {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**影響を受けるもの：** `dot` での `2475_1`。5 711 個の兄弟クラスターからなるグラフです。V8 の既定のヒープ（リファレンスホストでは 4 192 MB）では、ポートのレンダリングは `JavaScript heap out of memory` で終了するため、dot の調査はこの 1 つの ID にだけ大きなヒープを与えます（`test/corpus/survey.ts` の `PORT_HEAP_MB`）。

**何が起きるか。** `separate_subclust`（`lib/dotgen/position.c:454`）は、`rank` の範囲が重なる兄弟クラスターの組ごとに、x 座標の制約グラフへ補助エッジを 1 本追加し、それらはすべて `remove_aux_edges` まで割り当てられたままです。`2475_1` ではすべての組が重なり、エッジは 16 304 905 本になります。ネイティブの 16.1.0 は 1 本あたり約 423 B を使い、常駐メモリのピークは 8.41 GB です。ポートは同じエッジを同じ順序で構築します（`separateSubclust`、`src/layout/dot/position-cluster.ts`）。

**受け入れる理由。** この増加は C のアルゴリズム自体のもので、兄弟クラスター数の 2 乗に比例し、ネイティブのピークだけで V8 の既定ヒープの 2 倍あります。ポート固有の分は取り除かれました。以前は補助エッジ 1 本が 995 B でした（各エッジが 2 つの `Port` オブジェクトと空の属性 `Map` も持っていたため）が、現在は 458 B です。表の `cN` は `2475_1` の先頭 N 個のクラスターで、各セルは常駐メモリのピークと実行時間です。

| 入力 | クラスターの組 | ネイティブ 16.1.0 | 修正前のポート | ポート |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

証拠：[issue #145](https://github.com/knowvah/dot-engine/issues/145)。

### A15. svg の `fill=` と `stroke=` でエスケープされる色文字列 {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**影響を受けるもの：** 最初の項目が既知の色名で、後続の項目に `"`、`&`、`<`、`>` を含む色リストを、点ノードの塗りつぶしまたは矢印の塗りつぶしで svg に出力する場合。例：`fillcolor="red:\" onclick=\"x"`。

**何が異なるか。** svg では、既知の色名はリスト文字列全体を保持し、ネイティブはそれを属性にそのまま書き出します（`svg_print_paint`、`plugin/core/gvrender_core_svg.c:126`）。そのため `"` が属性を終わらせ、`onclick="x"` が独立した属性になります：`<ellipse fill="red:" onclick="x" …>`。ポートは文字列を XML エスケープします：`<ellipse fill="red:&quot; onclick=&quot;x" …>`。テキストの塗りつぶし（`svg_textspan`）も同じようにエスケープされます。これら 4 文字を含まない色文字列は、ネイティブと同じくバイト単位でそのまま書き出されます。

**受け入れる理由。** これはセキュリティ修正で、持ち込んだ upstream の修正だけがポートの挙動を変えてよいとする ADR-0003 の規則の代わりに、メンテナーの裁定（#319、2026-12-11）で行いました。ネイティブの出力では、信頼できない DOT がイベントハンドラーなどの属性を SVG に追加できてしまいます。upstream の issue：https://gitlab.com/knowvah/graphviz/-/work_items/20。`src/render/svg-color-sink.test.ts` は、プローブ `plans/issue-319-render-audit/harness/probes/review/color-sink.gv` についてエスケープ後の出力を固定します。

### A16. xdot 文字列の末尾の不完全な文字は捨てられる {#a16-partial-character-in-an-xdot-string}

**影響を受けるもの：** 手書き、または別のツールで作られた xdot テキストで、
文字列のバイト数がマルチバイト文字の途中で終わる場合。このようなテキストは 3 か所から来ます。
`_background`、`-Tjson` が読み戻す保存された描画属性（たとえば `_tldraw_`）、
そしてレンダラーが置き換えなかったために `getDrawOps` が読む属性（たとえば不可視ノードの `_draw_`）です。
Graphviz がこのようなバイト数を書くことはありません。これを含むと分かっているコーパス入力はありません。

**何が異なるか。** 文字列は、最後の完全な文字で終わります。ネイティブ（`lib/xdot/xdot.c:parseString`）は次の文字の先頭のバイトも保持しますが、
それは有効な UTF-8 ではありません。`T 1 2 0 5 1 -ÿ` のテキストは、ポートでは `""`、
ネイティブでは 1 バイトの `C3` です。文字列を名指しするメッセージもそれに応じて変わります。
`S 5 -bold中` に対して、ネイティブはスタイル `bold` + `E4` は未対応だと警告し、
ポートは対応しているスタイル `bold` を読んで何も出力しません。オペレーションの数と解析エラーのフラグは同じです。
どちらも指定されたバイト数で停止し、その後のオペレーションを警告なしで捨てます。

**受け入れる理由。** [#330](https://github.com/knowvah/dot-engine/issues/330) に対するメンテナーの裁定です。
オペレーションの列は C に従い、不完全な文字は捨てます。`src/xdot/parse-string-bytes.test.ts` が、
libxdot の出力に照らしてこれを固定しています。

### A17. トポロジカル魚眼：C がゼロで割る箇所で有限の位置 {#a17-topological-fisheye}

**影響を受けるもの：** `@knowvah/dot-engine/topfish` のみで、対象は、ノードが 1 つのグラフ、
すべてのノードが 1 か所または 1 本の直線上にあるグラフ、または 1 か所に非常に多くのノードがあって近傍全体（最大 41 項目）に広がりがないグラフです。

**何が異なるか。** Smyrna の `rescale_layout_polar`（`lib/topfish/rescale_layout.c`）は、
レイアウトの高さと、各項目の周囲の平均エッジ長で割り、どちらかが 0 のときは NaN か無限大を返します。
ポートは常に、領域内の有限の位置を返します。また、`fineNodes` 個より多いノードが焦点に重なる場合、
C は焦点をまとめてしまうことがありますが、ポートは焦点を独立した項目として表示します。
どの絵が正しいかには影響しないものの、ポートの絵が Smyrna の特定の実行と異なる原因が 4 つあります。
隣接要素の順序（C の順序はメモリアドレスに従います）、円周上の点の 2 本の対角線の選び方、
乱数（ここでは固定）、そして領域（整数に切り詰めません）です。

**受け入れる理由。** ビューアーは NaN の位置にノードを描けません。[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) は、
すべての違いを理由とともに挙げています。`test/topfish/oracle.test.ts` はすべての段階を C と比較し、
C が有限の位置を返さないグラフを固定しています。`src/topfish/topfish.test.ts` は、
同じグラフでポートの位置を検査します。

### A18. オーバーラップ除去：円周上の点の Delaunay エッジ — クローズ済み {#a18-delaunay-edges}

[U13](#u13) で解決しました。オラクルは現在、ポートと同じ規則に従い（[ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)）、
受け入れていた 14 件の xdot の行はすべて合格し、その `json`、imagemap、`plain` の行も合格します。
エントリーは残っていません。2026-12-23（[#430](https://github.com/knowvah/dot-engine/issues/430)）からそれまで、
円周上の 4 点について、ポートは番号が最も小さい点から対角線を取り、ネイティブは GTS がたまたま到達した対角線を取っていました。
また、ポートは GTS が省いた凸包のエッジを保持していました。[比較ページ](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md)が記録を残しています。

---

## 適用中の上流修正（U シリーズ） {#u-series}

適合性のオラクルは、graphviz 16.1.3 に `test/corpus/oracle-patches/` のパッチを加えたものです（[ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md)、
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)）。
U1 の修正は、16.1.3 のタグより後に `e0c59b69a`（graphviz 17.0.0）として上流にマージされました。
適用中のパッチは現在、そのマージされたコミットを 16.1.3 のタグにチェリーピックしたものです。
行が U シリーズに加わるのは、上流へのマージリクエストが提出された後に限ります（ADR-0003、
D2）。パッチはそれ以降適用され、ポートは C の修正に従います。フォークのブランチやフォークの issue にだけ存在する修正は、
元の場所に残ります（たとえば A15 や第 10 部）。U シリーズのエントリーは受け入れ済みの差分ではありません。
ポートとパッチ適用済みオラクルは一致し、修正が固定するリリースに入った時点でパッチを外します。

U2 から U4 は、ポートに先立って 2026-12-12 に適用されました（[#374](https://github.com/knowvah/dot-engine/issues/374)）。
ポートは [#376](https://github.com/knowvah/dot-engine/issues/376) 以降 U2 に、
[#377](https://github.com/knowvah/dot-engine/issues/377) 以降 U3 に、[#378](https://github.com/knowvah/dot-engine/issues/378) 以降 U4 に従います。

| U# | 修正 | 上流（MR/issue） | パッチ | 状況 | 外す時点 |
|---|---|---|---|---|---|
| U1 {#u1} | `-Tplain` と `-Tplain-ext` の `canon` は、引用符が不要なラベルを出力するときに解放済みメモリを読まなくなった（[#266](https://github.com/knowvah/dot-engine/issues/266)） | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch`（上流 `e0c59b69a`） | 上流にマージ済み（17.0.0）、16.1.3 に適用中 | `e0c59b69a` を含むリリースに固定を移すとき |
| U2 {#u2} | クラスターとランクセットの両方にあるノードは、入力でどちらが先でもクラスターから外れ、クラスターとランクセットは結合されなくなった。`rank.c:collapse_sets` はクラスターより先にランクセットを処理する。1308、1308_1、1514、1581、2521、2759、2759_1、2760、2761、2761_1、2762、2762_1、2825 が変わる | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch`（上流 `7bc51aef8`） | 上流にマージ済み、16.1.3 に適用中。ポートは [#376](https://github.com/knowvah/dot-engine/issues/376) 以降これに従う | マージされた修正を含むリリースに固定を移すとき |
| U3 {#u3} | 最初と最後の両方のランクに制約されたセットは、循環を作る（`trouble in init_rank`）代わりに、警告を出して最初のランクに留まる：`rank.c:minmax_edges`。セットは `min` または `source` として最初のランクに、`max` または `sink` として最後のランクに置かれる。1328 と 2745 が変わる | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch`（上流 `4807dd738`） | 上流にマージ済み、16.1.3 に適用中。ポートは [#377](https://github.com/knowvah/dot-engine/issues/377) 以降これに従う | マージされた修正を含むリリースに固定を移すとき |
| U4 {#u4} | `concentrate=true`：マージされたエッジの矢先は自身のノードでクリップされ、クラスターとの間の繰り返しエッジは 1 回だけ描かれ、ノードの異なるポートへのエッジは落とされなくなった。2764、2764_1、2765、2765_1、graphs-b15 が変わる | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`、`0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`、`0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch`（上流 `864ff4d98`、`9d92fadfd`、`8ef1a9aee`） | 上流にマージ済み、16.1.3 に適用中。ポートは [#378](https://github.com/knowvah/dot-engine/issues/378) 以降これに従う | マージされた修正を含むリリースに固定を移すとき |
| U5 {#u5} | neato は、1 本のエッジのルーティングが失敗したときに、多角形を 2 回解放することも、リークすることもなくなった：`multispline.c:genroute`、`neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`、`0008`、`0009`（上流 `6ff8b0fc9` からプラグインのリビジョン更新を除いたもの、`842a7cf1f`、`54fcdfaab`） | 上流にマージ済み、16.1.3 に適用中。メモリのみで、移植するものはない | マージされた修正を含むリリースに固定を移すとき |
| U6 {#u6} | ノード数より次元の多い `mode=hier` は、方向ベクトルの外に書き込まなくなった：`stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010`（上流 `7ca2a9cbe`） | 上流にマージ済み、16.1.3 に適用中。ポートはこれに従う | マージされた修正を含むリリースに固定を移すとき |
| U7 {#u7} | `model=circuit` または `model=mds` の `mode=KK` は、行列を連番ではなくノード id でインデックスする。`model=circuit` は現在、連結グラフで circuit レイアウトを出力する。以前は常に警告して最短経路を使っていた：`circuit.c:circuit_model`、`neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012`（上流 `4e1ec91f8`） | 上流にマージ済み、16.1.3 に適用中。ポートはこれに従う | マージされた修正を含むリリースに固定を移すとき |
| U8 {#u8} | fdp は、派生グラフを解放するときに派生ノードのポインタをクリアし、クラスターのレイアウトが失敗したときに派生グラフを解放する：`fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`、`0013`、`0014`、`0015`（上流 `e1cdadf8f`、`5d3e7ce8d`、`a8503da7c`、`92b342996`） | 上流にマージ済み、16.1.3 に適用中。ポートも同じくクリアし、出力は変わらない | マージされた修正を含むリリースに固定を移すとき |
| U9 {#u9} | `gvpack` は、クラスターの複製を入力レコードに入れず、警告ではなくエラーの場合にのみ停止する | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`、`0017`、`0018`（上流 `9f697e4cc`、`b257aea96`、`ff376b9dd`） | 上流にマージ済み、16.1.3 に適用中。`gvpack` は移植していない | マージされた修正を含むリリースに固定を移すとき |
| U10 {#u10} | `TB_balance` はエッジの重みを 64 ビットで合計する：`common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019`（上流 `fc6e494c4`） | 上流にマージ済み、16.1.3 に適用中。移植するものはない。ポートは重みを double で加算し、桁あふれで折り返さない | マージされた修正を含むリリースに固定を移すとき |
| U11 {#u11} | prism のオーバーラップ除去は、2 つのノードが実際に重なる場合にのみ、重なっているとみなす。Graphviz 12.0.0 以降は、高さが近い 2 つのノードが、どれだけ離れていても対象になっていたため、prism はそれらを離したままにし、余裕のあるレイアウトを縮められなかった。NaN の位置で走査がクラッシュすることもなくなった：`overlap.c:get_overlap_graph`、`comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`、`0026` | 提出済み | それを含むリリースが固定されたとき |
| U12 {#u12} | 丸め誤差でルーティング多角形のわずかに外側（1e-6 未満）に置かれたエッジの終点は、`Pshortestpath` を失敗させなくなった。最も近い三角形が引き受ける。以前は、dot はそのエッジを失い、ほかのエンジンはそのエッジと平行エッジを 1 本の代替の経路に描いていた：`shortest.c:Pshortestpath`、`findtri`。`triang.c:ccw` は `area2` になる。dot の graphs-structs、tree-doc-dotguide-structs、tree-doc-infosrc-record、tree-graphs-directed-structs と、circo、twopi、neato、fdp、sfdp の 2168_1 から 2168_4、241_0、241_1、42、tree-graphs-undirected-ngk10_4 の一部が変わる | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`、`0028` | 提出済み。ポートは [#450](https://github.com/knowvah/dot-engine/issues/450) 以降これに従う | それを含むリリースが固定されたとき |
| U13 {#u13} | Delaunay 三角形分割は GTS を使わなくなった。厳密で、円周上の点については番号が最も小さい点から対角線を取り、実行のたびに同じ結果を返す。prism のオーバーラップ除去、sfdp の `smoothing`、障害物を避けるエッジのルーティングで使われ、三角形が異なると別の経路になることがある：`delaunay.c:delaunay_tri`、`get_triangles`、`UG_graph`、`mkSurface`。新しい `triangulation.c`、`delaunator.c`、`constrained.c`、`predicates.c`。A11 と A18 を解決する | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` から `0036` | 提出済み（最後の 3 件はドラフト）。ポートは [#433](https://github.com/knowvah/dot-engine/issues/433) 以降これに従う | それを含むリリースが固定されたとき |

**U1 の経緯。** パッチ 0001 までは、解放されたラベルは受け入れ済みのオラクルのバグ（クラス A4、
「canon() の use-after-free」）でした。`canon`（`lib/common/output.c`）は、
文字列を返す前に `agstrdup` した参照を解放していたため、ネイティブは `\N` の後に別のテキストが続くようなテキストに対して、
空か壊れたラベルを出力していました。ポートは正しいテキストを出力しました。
パッチ適用済みオラクルも、そのテキストを出力します。これに依存していた 64 件の受け入れ済みの `plain` エントリーのうち、
57 件は退役しました。`graphs-b56` を除く、すべてのエンジンのすべての id です。
7 件の `graphs-b56` のエントリーは、新しい理由で残りました。ネイティブは `charset=latin1` の下でそのラベルの生の Latin-1 バイトを書き出し、
ポートは UTF-8 を出力していました。#207 がこの 7 件も退役させました。バイト入力では、
ポートは同じ生のバイトを書き出します（[A5](#a5-invalid-input-bytes-encoding-representation)）。
上流は欠陥を根元で修正しました。マージされた `e0c59b69a` により、`agstrcanon`（`lib/cgraph/write.c`）は常に呼び出し側のバッファを返し、
16.1.3 ではそのコミットが元の `output.c` のパッチに置き換わりました。

---

## 保留中の 16.1.1 ポート {#pending-16-1-1-ports}

オラクルは graphviz 16.1.0 から 16.1.1 に移りました（[ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)）。以下の上流の変更はそれぞれ、変更をポートするまでは、その箇所でなお 16.1.0 に従っているポートから一部の id を遠ざけます。件数は再ベースラインの分類（`plans/graphviz-16-1-1-rebaseline/classification/`）に基づいており、この分類は 2 つのオラクルの間で判定が変わったものをすべて原因まで追跡したものです。これらは受容済みの差分ではありません。いずれも、それぞれの issue で進行中の作業です。

| issue | 上流の変更 | 16.1.1 で動いた id | エンジン |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` は、流入するフラットエッジが制約されているランクを飛ばす | サーベイの 34 件の id が conformant → diverged（23 件）または structural-match（11 件）に変わり、その中に `2368` と `2592` があります。`2854_1` と `2855` はネイティブでハングしなくなり、いまは conformant です。ゴールデン: `dot-newrank-cluster-ranksame`、`dot-pack-flat-label`、および 10 件の `pt-issue-*` フィクスチャ（`test/golden/known-failing.json`） | `dot`; この 34 件の id は、サーベイの conformant な id を対象とするすべてのエンジンの走査からも外れる |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | libc の `rand()` による ortho セグメントの並べ替え | 6: circo `1658` (いまはオラクルエラー), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` は本体のノードの後に、作成順でエッジを書き出す | 2: `1514`, `1581` | `-Tdot`, `-Txdot` 出力 |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | 補助エッジが長すぎるときはレイアウトを失敗させる | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` は、abomination ランクについてラベル付きの非隣接 `other` エッジを数える | 1: `2723` (ネイティブは 16.1.0 でクラッシュしていたが、いまは終了コード 1 で SVG を出力する。ポートはまだ出力しない) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | すべてのボックスが縮退しているパスを拒否する | 1: `2778` (`2723` と同じパターン) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | ドキュメントのない `compact` 属性が削除された | コーパスの id なし; ゴールデン `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | 16.1.1 のその他の挙動変更 | コーパスにもゴールデンにもなし | — |

各変更に到達する入力は [#148](https://github.com/knowvah/dot-engine/issues/148) で追跡しています。

**graphviz 16.1.2 時点の状況：** この表のすべての issue はクローズされ、変更はポート済みです。
この表は履歴として残しています。#158 の 34 件の id、#160 の 4 件、`2783`（#164）、
および 16.1.1 で加わった 14 件の入力は、`dot` で再び conformant になり、すべてのスイープに戻りました。

## 16.1.2 のポート {#pending-16-1-2-ports}

オラクルは graphviz 16.1.1 から 16.1.2 に移りました（[ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)）。
再ベースラインの分類（`plans/graphviz-16-1-2-rebaseline/classification/`）は、
変化したすべての結果を原因まで追跡しました。コーパスの結果を動かす上流の変更は 2 つだけです。
次の節で述べるレンダリングスキップと、`mapc` の変更です。どちらも受け入れ済みの差分ではありません。
`mapc` の変更はポート済みです（[#303](https://github.com/knowvah/dot-engine/issues/303)）。
`mapc` は現在、エッジの端点の名前をクラスターのマップで検索し、`is_a_cluster` が成り立つ場合にクラスターを保持します。
そのため、`cluster=true` のクラスターや、大文字小文字の異なるクラスターを名指しする端点は、
ネイティブと同じくクラスターエッジになります。これに当たるコーパス id は fdp の `2717` の 1 件だけです（ネイティブは 16.1.1 でクラッシュし、
16.1.2 でレンダリングします）。これは余分なノード `domestic_cats` を持っていましたが、
現在は svg、xdot、`-Tdot`、`plain`、`json` でネイティブの多数派のレイアウトと一致し、
imagemap はもともと conformant でした。ネイティブの `2717` は非決定的です。
形式ごとに 20 回実行すると 2 つのレイアウトのどちらかになり、多数派は 13 回（`plain`）から 18 回（`json`）です（`plans/issue-303-mapc-is-a-cluster/harness/survey.md`）。
レンダリングスキップはポートしていません（[#299](https://github.com/knowvah/dot-engine/issues/299)）。
ポートは libgvc の挙動を保ち、レイアウトエラーの後もレンダリングします。その 26 件の `dot` の調査の id と 5 件のエンジンの id はオラクルエラーで、
3 件のゴールデンは 16.1.1 の参照を保持します。[16.1.2 のレンダリングスキップ](#render-skip-16-1-2)を参照してください。

Graphviz 16.1.2 は 7 件の入力を追加します。[#298](https://github.com/knowvah/dot-engine/issues/298) はそのうち 6 件をコーパスに受け入れました。
`2745`、`2762`、`2762_1`、`2764`、`2764_1`、`2870_3` です。`2762`、`2762_1`、
`2764`、`2764_1` は svg、xdot、`-Tdot`、`plain`、`json`、imagemap で conformant です。
`2745` は、パッチ適用済みオラクルが graphviz!5211（[U3](#u3)）を取り込むまではレンダリングスキップでした。
`2764` と `2764_1` は、ノードに入るエッジも出るエッジもないときの `conc_slope` の代替処理に対する上流の入力で、
[#301](https://github.com/knowvah/dot-engine/issues/301) がこの代替処理をポートしました。
この 2 つの入力で、ポートは 16.1.2 と同じく 1 本のエッジの終端の傾きを制約するようになりましたが、
描画は同じでした。その傾きが形を決める経路の部分が、矢先側のノードの内側にあるためです。
このとき、コーパスの `concentrate=true` の 21 件の入力（`dot` では id と形式の行が 126 行。
この 2 つを含む）で、出力はまったく動きませんでした。graphviz!5212（[U4](#u4)）以降、
代替処理に到達していた繰り返しエッジはルーティングされないため、どちらの入力ももうそこに到達しません。
`2870_3` は、ネイティブでこれを直した変更を [#300](https://github.com/knowvah/dot-engine/issues/300) がポートするまで、
ポートで例外を投げていました（`flat_edges` は `other` の走査で自己ループをスキップするため、
ラベル付きのランク 0 のループが空のランクを追加しなくなりました）。現在は同じ 6 形式で conformant です。
7 件目の `2760` は `oracle-crash` として隔離されていました。ネイティブの 16.1.2 はこれでセグメンテーション違反により終了し、
上流はそのテストを期待される失敗としています。パッチ適用済みの 16.1.3 オラクルはこれをレンダリングし（[U2](#u2)）、
ポートは [#376](https://github.com/knowvah/dot-engine/issues/376) 以降、同じ 6 形式でそれと一致するため、
[#357](https://github.com/knowvah/dot-engine/issues/357) が受け入れました。
素の 16.1.3 は、今もこれでセグメンテーション違反により終了します。

[#298](https://github.com/knowvah/dot-engine/issues/298) は、`oracle-crash` として隔離されていたもののオラクルをクラッシュさせない 6 件の入力も受け入れました。
`2746`、`2761`、`2761_1` と、`tests/` の外の 3 つのファイル `tree-doc-infosrc-record`、
`tree-doc-dotguide-structs`、`tree-graphs-directed-structs` です。ネイティブの 16.1.2 は、
いずれもレイアウトエラーで 1 で終了するため、6 件すべてがレンダリングスキップでした。
`2761` と `2761_1` はオラクルが [U2](#u2) を取り込んで以降、3 件の `tree-*` の id は [U12](#u12) を取り込んで以降、
レンダリングされます。

**graphviz 16.1.3 時点の状況：** [#298](https://github.com/knowvah/dot-engine/issues/298)、
[#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) と [#314](https://github.com/knowvah/dot-engine/issues/314) はクローズされポート済みで、
[#299](https://github.com/knowvah/dot-engine/issues/299) はポートせずにクローズされました（レンダリングスキップ、
次の節）。

## 16.1.3 のポート {#pending-16-1-3-ports}

オラクルは graphviz 16.1.2 から 16.1.3 に移りました
（[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)）。
再ベースラインの分類（`plans/graphviz-16-1-3-rebaseline/classification/`）は、変わったすべての結果を原因までたどりました。原因は、16.1.3 の変更、main 上のポートのコミット、古いレジストリ、またはネイティブのばらつきのいずれかです。コーパスの結果を動かす上流の変更は 2 つあります。どちらも受容済みの差分ではありません。行にポート済みと書かれていない限り、それぞれの issue で進める作業で、[#363](https://github.com/knowvah/dot-engine/issues/363) から追跡します。

| issue | 上流の変更 | 16.1.3 で動いた id | エンジン |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` と `init_job_pagination` が飽和する（`f9c0849b3`、`9602a6669`） | 2 件：`2783` と `2784`、`dot` の調査で conformant → structural-match。どちらもすべてのスイープから外れた（56 行）。ポート済み：どちらも `dot` で再びネイティブと一致し、表は次の調査で更新される | `dot`、すべてのエンジンのスイープがこれらを失う |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp の `deriveGraph` と `genPorts` がノードを `ND_id` 順に並べる（`eb0eda57c`、upstream 2879） | 7 件の id の 10 行。16.1.2 ではすべてオラクル非決定的で、現在は決定的。`1652`、`2108`、`2371`、`2475_2` は合格、`2475_1` はソルバーのずれで diverge、`json` では `share-b124` が conformant、`tree-doc-infosrc-plugins` は accepted。ポートは 16.1.3 と同じく、すでに作成順に並べている | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | `basic_merge` の重みの飽和（#359：ポート済み。`basic_merge` と `merge_oneway` の残りも含む。マージした重みが INT_MAX を超えるグラフは例外を投げていたが、現在は描画される。他の重みの合計は [#403](https://github.com/knowvah/dot-engine/issues/403) 以降、ネイティブと同じく折り返す：`merge_chain`、`group` の係数、newrank の `merge`。折り返して負の重みになる合計は、32 ビット上限のエラーを投げる。ネイティブはそこでクラッシュするか 1 で終了する。[#397](https://github.com/knowvah/dot-engine/issues/397) を参照）、`_background` のテキスト演算、`parseString` のエスケープされたバックスラッシュ（#361：解析は [#330](https://github.com/knowvah/dot-engine/issues/330) とともにポート済み。`_background` でそれが供給するテキスト演算は #360 まで描画されない）、`pack` が `sortv` を符号なしとして読む（#365：ポート済み。負の `sortv` は折り返し、ネイティブと同じくそのコンポーネントを最後に並べる。以前のポートは 0 として読み、最初に並べていた。読み取りは macOS の libc に従う。macOS の libc は数値を最大 512 文字まで読むが glibc にはその制限がないため、Linux でビルドしたオラクルは長い `sortv` を異なる値に読む。dot のコンポーネントは、ユーザーの `_cc_<n>` サブグラフからのみ `sortv` を得るが、ポートはまだそれを再利用しない。[#349](https://github.com/knowvah/dot-engine/issues/349)） | コーパスのスイープにもゴールデンにもなし | `dot`、xdot、xdot、`pack` |

### 16.1.3 の入力 {#inputs-16-1-3}

Graphviz 16.1.3 は 7 件の入力を追加します。`2750`、`2753`、`2754`、`2879`、
`2880`、`xdot_span`、`xdot_slash_span` です。これらは [#357](https://github.com/knowvah/dot-engine/issues/357) が `2760`（前の節）とともに受け入れるまで、
`pending-input` として隔離されていました。

- **`dot` で conformant：** そのうち 6 件と `2760` は、svg、xdot、`-Tdot`、`plain`、
  `json`、imagemap で、パッチ適用済みのネイティブ 16.1.3 と一致します。
  - `2753` と `2754` は同じ入力が 2 回現れたものです。`nslimit1=0` の `flat_edges` です。
  - `2880` は `splines=ortho` を使います。
  - `xdot_span` と `xdot_slash_span` は、どちらの側でも `T` オペレーションを描きません。
    `xdot_slash_span` に対する上流の 2 番目の手順（`neato -n1`）は、[#399](https://github.com/knowvah/dot-engine/issues/399) を待っています。
- **`dot` の `2750`：** ネイティブは何も出力せずに 1 で終了します。この終了はライブラリによるもので、
  `dot` コマンドのレンダリングスキップ（次の節）ではありません。`lib/common/ns.c:x_cutval` が `Error: overflow when computing edge weight sum` を報告して終了します。
  ポートは同じ行を出力し、`RenderError` を投げます（`src/layout/dot/ns-range.ts:cutvalOverflow`）。
  そのため、その調査の行は `oracle-error` になります。
- **ほかのエンジン：** ほかの 7 つのエンジンでは、次を除き、8 件すべての id が同じ 6 形式でネイティブと一致します。

| id | エンジン | 差異 | 原因 | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | 三角形が別の向きに描かれる | [A1](#a1-floating-point-determinism-force-directed-engines)：`spring_electrical_embedding` の `pow(dist, 2)` が、macOS の libm とポートの `pow` で同順位に近い値を異なる方向に丸め、`pcp_rotate` がそのずれを回転に変える | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | 位置が最大 0.037 pt ずれる | A1、同じ `pow` の同順位に近い値 | [#257](https://github.com/knowvah/dot-engine/issues/257) |

8 件の id には、まだ調査やスイープの行がありません。メンテナーの次の全件実行で、
調査とスイープに入ります。分類は `plans/issue-357-corpus-1613-inputs/classification.md` にあります。

## 16.1.2 のレンダリングスキップ（未移植、#299） {#render-skip-16-1-2}

graphviz 16.1.3 でもスキップは維持されます。この節の件数は 16.1.3 のものです。

graphviz 16.1.2 以降、`dot` コマンドはレイアウトがエラーを報告するとレンダリングを行いません（上流のコミット `19b33b581`、
`cmd/dot/dot.c:main`）。終了コード 1 で終了し、何も書き出しません。graphviz 16.1.1 も 1 で終了しましたが、
レイアウトが途中までのドキュメントは書き出していました。ポートは 16.1.1 のときと同じく、
今もこれらの入力をレンダリングします。

メンテナーは [#299](https://github.com/knowvah/dot-engine/issues/299) で、
移植しないと裁定しました。レイアウトエラー（エラーレベルの `agerr`）では、
ネイティブの `dot` 16.1.2 は何も書き出さずに 1 で終了します。ポートは描画をレンダリングし、
libgvc の `gvLayout` の後に `gvRender` を呼ぶ場合と同じく、エラーを `console.error`、
または `agseterrf` で設定したハンドラーに報告します。エラーが報告された後にレンダリングした描画は、
途中で失敗したレイアウトから作られるため、不完全なことがあります。

`dot` のスキップが必要なプログラムは、エラー報告から作れます。`agseterrf` でハンドラーを設定し、
レンダリングし、以前のハンドラーを復元して（この呼び出しがそれを返します）、
ハンドラーが `"Error"` という断片を受け取った場合に描画を捨てます。各メッセージは断片に分かれてハンドラーに届きます。
レベル（`"Error"` または `"Warning"`）、次に `": "`、次に本文です。ハンドラーはレンダリングごとではなくプロセス全体に適用され、
コンソールに置き換わります。ハンドラーがない場合、エラーは `console.error` に、
警告は `console.warn` に送られます。

- 上流の変更は、ライブラリではなくコマンドにあります。`cmd/dot/dot.c:main`（16.1.2 の 70〜77 行）では、
  入力グラフのループが `gvLayoutJobs` の後に `agreseterrors()` を呼び、0 が返った場合にのみ `gvRenderJobs` を呼びます。
  `-P` の分岐（`gvPluginsGraph`、61〜63 行）は、この検査なしで今もレイアウトしてレンダリングします。
  `agreseterrors`（`lib/cgraph/agerror.c:185`）は、前回のリセット以降に `agerr` が受けた最も高いエラーレベルを返して消去するため、
  警告はレンダリングをスキップさせず、エラーはスキップさせます。
- `agreseterrors` を呼ぶライブラリ関数はありません。16.1.2 でこれを呼ぶのは、
  `dot`（`cmd/dot/dot.c:71` と `:75`）と Qt の GUI `gvedit`（`cmd/gvedit/csettings.cpp:405`）の 2 つのプログラムです。
- したがって、libgvc をリンクして `gvLayout`、次に `gvRender` を呼ぶプログラムは、
  レイアウトエラーの後も描画を得ます。ポートはライブラリであり、libgvc と同じように動作します。

プローブは `digraph { ordering=bogus; a -> b }` です（`plans/issue-299-render-skip-docs/harness/`）。

| ビルド | 終了コード | 出力 | エラー報告 |
|---|---|---|---|
| ネイティブ `dot` 16.1.2（パッチ適用済み）、`-Tsvg` | 1 | 0 バイト | stderr `Error: ordering 'bogus' not recognized.` |
| ネイティブ `dot` 16.1.1（パッチ適用済み）、`-Tsvg` | 1 | 1306 バイト | 同じ行 |
| ポート、`renderSvg(src, 'dot')` | n/a | 1294 バイト、ノード 2 個 | `console.error`：`Error: ordering 'bogus' not recognized.` |
| ポート、`agseterrf` でハンドラーを設定 | n/a | 描画 | ハンドラーは `"Error"`、`": "`、`"ordering 'bogus' not recognized.\n"` を受け取る |

ネイティブのドキュメントがないため比較するものがなく、以下の各行はオラクルエラーであり、
diverge でも受け入れ済みの差分でもありません。すべての `oracle-error` の行がレンダリングスキップとは限りません。
`2750` のネイティブの終了はライブラリによるもの（[16.1.3 の入力](#inputs-16-1-3)）なので、
この表にはありません。

**`dot` の調査、id 26 件**（レイアウトが最初に報告するエラー別）。25 件は 16.1.1 の調査にありました（`2781` と `2781_1` を除いてすべて conformant で、
この 2 件は structural-match でした）。残りの 1 件 `2746` は、[#298](https://github.com/knowvah/dot-engine/issues/298) が受け入れました。
16.1.3 で再実行した調査は、これをオラクルエラーとして記録しています。

| 最初のエラー | id |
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

ほかに `1581`、`2761`、`2761_1`、`2825` の 4 件の id は、パッチ適用済みオラクルが graphviz!5195（[U2](#u2)）を取り込むまで、
この表にありました（`install_in_rank`、および `rebuild_vlists: lead is null for rank 1`）。
現在ネイティブは 4 件すべてをレンダリングし、ポートは [#376](https://github.com/knowvah/dot-engine/issues/376) 以降それと一致します。
その調査の行は、次の全件調査までオラクルエラーのままです。`2761` と `2761_1` では、
以前はポートが例外を投げていました。パックされたコンポーネントのレイアウトは、
交差最小化の段階の失敗を無視するためです（[#235](https://github.com/knowvah/dot-engine/issues/235)）。
このギャップはコードに今も残っていますが、到達する既知の入力はもうありません。

さらに `1328` と `2745` の 2 件の id は、パッチ適用済みオラクルが graphviz!5211（[U3](#u3)）を取り込むまで、
`trouble in init_rank` の行にありました。現在ネイティブは警告を出して両方をレンダリングし、
ポートは [#377](https://github.com/knowvah/dot-engine/issues/377) 以降それと一致します。
その調査の行は、次の全件調査までオラクルエラーのままです。

さらに `graphs-structs`、`tree-doc-infosrc-record`、`tree-doc-dotguide-structs`、
`tree-graphs-directed-structs` の 4 件の id は、パッチ適用済みオラクルが graphviz!5265（[U12](#u12)）を取り込むまで、
`Pshortestpath failed` の行にありました。現在ネイティブはそのレコードポートのエッジをルーティングし、
ポートは [#450](https://github.com/knowvah/dot-engine/issues/450) 以降それと一致します。
その調査の行は、次の全件調査までオラクルエラーのままです。`1332` と `2470` は、
両側で今も失敗します。まず `triangulation failed` が出て、そこまでに作られた三角形は終点から 9.8 pt と 450 pt 離れています。
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

[#302](https://github.com/knowvah/dot-engine/issues/302) 以降、ポートは `2746` の `in routesplines, Proutespline failed` と `lost 00 1 edge` をネイティブと同じく報告しますが、
ネイティブが何も書き出さないところで今もドキュメントを書き出します（レンダリングスキップ、
未移植、[#299](https://github.com/knowvah/dot-engine/issues/299)）。テストは `src/layout/dot/proutespline-fail-2746.test.ts` です。

さらに `1879`、`2619`、`2821_0`、`2821_1`、`2821_2` の 5 件の id は、[#314](https://github.com/knowvah/dot-engine/issues/314) まで画像の行に挙げられていました。
ハーネスがネイティブをリポジトリのルートから実行し、そこでは入力が名指しする画像が見つからなかったためです。
現在ネイティブは、上流のテストスイートと同じくコーパスのルートから実行され、
ポートのワーカーはネイティブと同じように画像の大きさを決めます（`test/corpus/corpus-image-sizer.ts`）。
16.1.3 で再実行した調査では 5 件すべてが conformant で、すべてのスイープに戻りました。

**ほかのすべてのスイープ。** `-Tdot`、xdot、`json`、imagemap、`plain` のスイープと 7 つすべてのエンジンのスイープは、
調査で conformant だった集合から id を取ります。16.1.2 でレンダリングされなくなった調査済みの 29 件の id（上記の 25 件と、
再びレンダリングされる `1328`、`1581`、`2825`、`graphs-structs`）のうち、16 件がその集合にあったため、
その 16 件はどのエンジンでもどの形式でももうスイープされません：`1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825`, `graphs-structs`。
エンジンごとのレジストリにあった受け入れ済みのエントリーは退役しました。これらの多くは、
ほかのエンジンではネイティブで今もレンダリングできる（id とエンジンの組 112 件のうち 89 件）ため、
エンジンは維持できたはずのカバレッジを失います。
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` と `2619` も #314 まではスイープから外れていましたが、16.1.3 の再実行で戻りました。
`1328`、`1581`、`2825`、`graphs-structs` は、次の全件調査で戻ります。

**エンジン自体で、id 5 件**（xdot、`json`、imagemap、`plain` の行。いずれも 16.1.1 では合格していました）：

| エンジン | id | エラー |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters`（ポートはこれをまだ出力しません。[#256](https://github.com/knowvah/dot-engine/issues/256)） |

オラクルエラーのレジストリは、この 5 件を `native-crash` とラベル付けしています。
分類器には「すべての試行が失敗した」ための別のクラスがないためです。ネイティブは何も出力せずに 1 で終了するだけで、
クラッシュはしません。

**ゴールデン 3 件：** `pt-issue-31-inline`、`pt-issue-31-rubebe`、`pt-issue-31-zuduxu` は graphviz 16.1.1 の参照を保持します。
16.1.2 と 16.1.3 は参照を書き出さないためです（`test/golden/inputs/PROVENANCE.md`）。

## 追跡中のロングテール（`dot` の属性とエッジケース） {#tracked-long-tail-dot-attribute-edge-case}

**デフォルト**では、`dot` エンジンはゴールデンコーパス上で、厳密な決定的許容誤差の範囲で
C のバイナリと一致します（`conformant` 判定。冒頭の注記を参照）。残る差異は、
**属性とエッジケースのロングテール**であり — あらゆる Graphviz のポートで歴史的に
難しい部分です。上の受け入れ済みの差分と異なり、これらは*解消されます*。
件数とともに、
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
でライブに追跡されています。

| カテゴリ | 何が異なるか |
|---|---|
| **path-structure** | 特定の構成でのエッジのスプラインルーティング（たとえば、一部のフラットエッジや密な回廊のケース）。 |
| **element-count** | 特定のグラフで、C より多い／少ない SVG 要素を出力する機能。 |
| **color-stroke** | 特定のスタイル属性に対するストローク／塗りの出力の違い。 |
| **parser-gap** | パーサーがまだ完全には受け付けない DOT 入力が少数。 |

グラフが一般的な属性と `dot` エンジンだけを使っているなら、ほぼ確実に決定的許容誤差による一致の経路にあります。
レイアウトがおかしく見える場合は、その入力クラスについて `PARITY-dot.md` を確認してください —
未知のものではなく、オラクルで固定された修正ミッションを伴う追跡中の項目である可能性が高いです。

> **ラベル主導のケースについての注記。** テキスト計測のクラス (A2) はクローズ済みです —
> それに基づいて受け入れられている `dot` のグラフはもうありません。現在
> structural-match にあるグラフは、フォントメトリクスの差分ではなく、追跡中のギャップです。

### `concentrate=true` での対向エッジの矢じり {#concentrate-true-opposing-edge-arrowheads}

`concentrate=true` が逆平行のペア (`A->B; B->A`) を 1 本の生き残るエッジにマージするとき、
そのエッジは**両端**に矢じりを描かなければなりません。これは現在移植済みです
（`arrow_flags` の `conc_opp_flag` の分岐。`src/common/splines-clip.ts:arrowFlags` を参照）。
そのため `graphs-b135`、`167`、`2087` は一致します（矢じりが欠落する `element-count` の差異と、
クリップされていないスプラインの `@d` の副作用は、どちらも解消しました）。

一部の concentrate グラフは、矢じりの修正では対処されない**別の、既存の残差を保持しています** —
それは矢じりの欠陥ではなく、ノードの **x 座標**の位置の差分（x 方向ネットワーク単体法 /
コンパスポート）です。

- **`graphs-b15`、`graphs-b69`** — 大きなレコード／クラスターの「エレベーター」グラフ。
  concentrate は作動し、正しくマージします。残差は約 1pt のノード x の差分で、
  それが `element-count`/スプラインの `@d` の差異へと増幅されます。矢じりの出力そのものは
  現在は正しいです（b69 は欠けていた矢じりの多角形を得ます）。x 座標の根本原因については
  `b69-concentrate-undermerge` のエージェントノートを参照してください。
- **`1453`** — 依然として、conc_opp_flag の矢じりとは無関係の、最上位の
  `element-count` が原因で乖離します。
- **`2825`** — この矢じりの修正の時点では、conc_opp_flag とは無関係の最上位の
  `element-count` が原因で乖離していました（そこでは対向ペアのマージは
  起きません）。その後 fix-2825-rebuild-vlists ミッションによりクローズされました。
  上の A4 を参照してください。#376 以降は、エラーなしでレイアウトします。

これらは x 座標／構造に関する追跡中の項目であり、矢じりのバグ**ではありません**。

### 2.0 フィデリティミッションからのレイアウト忠実度のギャップ（neato、sfdp、fdp、twopi、circo） {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

2.0 フィデリティミッションは、未移植の属性値を明示的に失敗させるようにしました
（[エラーと例外](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)の
`UNSUPPORTED_FEATURE` の表を参照）。次の項目が残され、
`plans/v2-fidelity/decision-journal.md` に記録されています。

**明示的に失敗するもの。** `overlap=prism` または `false` の下での sfdp の `label_scheme=1` と `3` だけです。
これらではネイティブがクラッシュします（[下記](#native-crashes-port-gaps)）。

**既知のギャップ（依然として暗黙のもの）。** ポートはこれらをエラーなしでレンダリングし、
ネイティブの Graphviz とは異なります。`v2-silent-gaps` ミッション
（`plans/v2-silent-gaps/decision-journal.md`）で発見されたもので、受け入れ済みの差分ではありません。

- **`getAdjustMode` の "Unrecognized overlap value" の警告は出力されません。**
- **回転した多角形の頂点は、ネイティブと最下位ビットが異なることがあります
  （縮減不能：ホストの数学ライブラリ）。** `poly_init` は各頂点を
  `atan2`、`hypot`、`sin`、`cos` で配向します。ビット単位で同一の入力でも、macOS の libm と
  V8 は異なる最下位ビットを返し（例：`atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`：libm `…21d1`、V8 `…21d2`。次の頂点での `hypot`：
  libm `…fffd`、V8 `…fffe`）、そのため `orientation=20` のボックスは、頂点の y が
  ポートでは `-18`、ネイティブでは `-17.999999999999996` になります。ネイティブの Graphviz 自身も
  プラットフォームの libm によって変わり、ブラウザーはそれを呼び出せません。ポート自身の
  演算は C と一致します（`RADIANS` の順序は固定。サンプルした 1664 個の頂点座標のうち 776 個が
  ビット単位で同一で、残りは libm のみを介して異なる）。影響：ちょうど接する `polyOverlap` の
  判定が反転しうる。ネイティブの頂点を使えばすべての判定が一致します。
- **sfdp は macOS 上でネイティブと異なることがあります（縮減不能：ホストの libm の `pow`）。**
  計装したネイティブの sfdp で診断しました。位置は、斥力の 1 つの項
  `pow(dist, 1 - p)`（`spring_electrical.c`、`p = -1` なので `pow(x, 2)`）が、macOS の libm から
  `x*x` より 1 ulp 小さい値を返すまで、ビット単位で同一のままです
  （`pow(1.4116727416983157, 2)`：libm `1.9928199296540394`、正しく丸めた値は
  `…396`。macOS の `pow(v, 2) != v*v` は、サンプルした 16201 個の `v` のうち 20 個）。
  これが反復の `Fnorm` を最下位ビットで変え、sfdp の適応的な冷却がそれを
  異なる（しばしば鏡像の）レイアウトへと増幅します。ポートの `armPow` は ARM の
  optimized-routines の `pow`（glibc ≥ 2.28）、つまり Linux の Graphviz が計算するものであり、
  macOS のオラクルのほうが外れ値です。除外したもの：シード（明示的な `start=` の値は
  一致する）、`pcp_rotate`（同じ入力は同じ出力を与える）、位置と引力の項
  （ビット単位で同一）。例：デフォルトのシードでの単独の三角形 `a--b; a--c; b--c`。
- **fdp は、ホストの libm の `cos`/`sin` を介してネイティブと異なることがあります。** fdp は 15.0.0 以降の Graphviz（hypot 距離の斥力、`Mlimit`）に従い、ホストの libm の `hypot` をビット単位で再現します（`src/common/libm-hypot.ts`、40 万サンプルで不一致 0）。クラスターポートの箇所（`layout.c:getEdgeList`、`tlayout.c:initPositions`）の `atan2` は正しく丸めた値で計算します（`src/common/libm-atan2.ts`、10 万サンプルで外れ 0）。これは macOS の libm と一致しますが、macOS 自身が正しく丸めない稀な入力（ランダム入力の約 0.4%。`windows-KW91` と `share-b106` がそれに当たります）では異なります。dot の `conc_slope`（`splines.c`、`concentrate=true` のとき。ポートでは `concSlope`）も [#370](https://github.com/knowvah/dot-engine/issues/370) 以降、4 つの `atan2` 呼び出しに同じモデルを使います。それ以外の `atan2` 呼び出しはすべて `Math.atan2` を使います。ポート配置の `cos`/`sin`（`T_Wd * cos(alpha)`）はモデル化していないため（#209 の裁定）、そこでの macOS の libm と V8 の `Math.cos`/`Math.sin` の 1 ulp の差は今もレイアウトを動かします。macOS の `cos(-2.3840764867756761)` は V8 の値と 1 ulp 異なり、fdp の力のループがそれを約 3 インチに増幅します。ゴールデン入力 `parallel-cluster-ldbxtried` と、コーパスの行 `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`, `tree-doc-infosrc-plugins`、`tree-doc-dotguide-compound`（クラスター 1 つの `bb` が 1.6e-14 ずれる）は、この理由だけで異なります。macOS の値を注入するとネイティブと一致します（graphviz 16.1.3）。
- **VPSC の同順位はヒープアドレスではなく作成順に従う。** ネイティブの `IncVPSC::splitBlocks` は、ヒープアドレス順の `std::set<Block*>` に挿入しながらそれを走査し、`CmpNodePos` は位置の同順位をアドレスで決めます。そのため `overlap=vpsc|ipsep` と制約付き `mode=ipsep` のネイティブ出力は、位置が同じ場合に実行ごとに変わります（あるケースでは 300 回の実行で 21 通りの異なる結果）。ポートは同順位を作成順で並べ、新しいブロックを常に訪れるため、出力は決定的です。スイープイベントの同順位は libc++ に従います。ポートは libc++ の `std::sort` のポートを含むため、同順位の順序はネイティブと一致します。確認した同順位のケースでは、サンプリングしたネイティブの実行の 1 つと一致します。以前はサンプリングした 29 件のネイティブ結果のどれとも一致しなかった 40 ノードのケース（`dir1 n40`）は説明がつきました。ネイティブの 332 回の実行で、オラクルの `libvpsc.a` は 17 通りの異なる出力を返しましたが、`Blocks` だけを作成インデックス順に並べたネイティブのコピーは 332 回中 1 通りの出力を返し、ポートはそれとビット単位で一致します。このケースでは、ブロックのアドレス順が差のすべてです。この主張は `dir1 n40` でのみ測定したものです（フォローアップ 110）。

### `dim`、`dimen`、`z`（neato、sfdp） {#dim-dimen-and-z-neato-sfdp}

neato と sfdp は、すべてのモードで C の `MAXDIM`（10）を上限とする `dim` 次元でレイアウトします。`dim=3` だけだと 3-D でレイアウトしますが、座標は 2 つ出力します。`dimen=3` だけだと `dim` を 3 に設定し、3 つ出力します。`dim=11 dimen=11` は 10 を出力します。z 座標は属性 `pos` と `z` からのみ取得でき、`getLayout` は変わりません。fdp、circo、twopi、osage、patchwork は C が強制するとおり 2-D のままです。2-D を超える `mode=hier` は、ポート済みの `opt_smart_init`（`constrained_majorization.c:95`、`stress.c:874`）経由で (`dim`-1) 次元のレイアウトから始まります。有向辺のない、または階層のない `mode=hier` のグラフは、エラーを投げる代わりに描画されるようになりました。`mode=major start=self` は引き続きエラーを投げます。レンダラの `GVRENDER_DOES_Z` 分岐（`lib/common/emit.c:1660,2734`）は未ポートです。z を描画するデバイスが必要で、ここにはそのようなデバイスがありません。

### ネイティブのクラッシュとヒープアドレスによる変動（パート 10） {#native-crashes-and-heap-address-variation-part-10}

各項目は、ネイティブが何をし、ポートが何をするかを述べます。

- **`len=0.001` での `mode=hier dim=3`。** ネイティブはシグナルで死にます。19 ノードでは 8 回中 3 回（SIGBUS）、27 ノードでは 8 回中 8 回（SIGBUS、SIGSEGV、SIGTRAP）です。スタックは `stress_majorization_kD_mkernel` 配下の `mfm_alloc` で、ヒープ破壊を示しますが、正確な箇所は証明されていません。ポートは描画し、ネイティブが生き残る場合（19 ノード、8 回中 5 回）はバイト単位で一致します。
- **同じグラフでの fdp の 2 回目のレイアウトは、ネイティブではヒープアドレスで変動します。** `deriveGraph` と `genPorts` はノードのポインタを比較します（`lib/fdpgen/layout.c:466,501,637`）。それぞれ 12 回のネイティブ実行で、`graphs-fdp` の `plain` での 2 回目の描画は 2 クラス（1 回と 11 回）に、`1581` の `dot` では 2 クラス（8 回と 4 回）に分かれます。ポートは `plain` の 1 回のクラスとバイト単位で一致し、`dot` の 4 回のクラスから 5e-13 以内です。この 3 つの比較を `ND_id` に対して行うよう再ビルドしたネイティブは 8 回中 8 回で再現し、`plain` でポートとバイト単位で一致します。ポートだけの選択として、ネイティブの `attach_attrs` は `undoClusterEdges`（`lib/common/output.c:403-404`）で終わります。ポートの `json` と `json0` のライターは、C と同じく書き出しの前にプロキシを元に戻します。`dot` と `xdot` のライターは `__0:` プロキシを読むため、これらでは元に戻す処理が描画時ではなく次のレイアウトで走ります。フォークの issue：https://gitlab.com/knowvah/graphviz/-/work_items/4（ブランチ `fix/fdp-pointer-compare`）。
- **サブグラフでの neato。** ネイティブは、テストした 1 つのグラフの 2 つのサブグラフ（通常のサブグラフとクラスタ）のどちらをレイアウトしても終了コード 139 で終了しました。ポートは出力を返します。
- **数値のない `sep` または `esep`。** 空の値、空白、または単独の `+` に対して `sscanf` は EOF を返し、`parseFactor` (`lib/neatogen/adjust.c:1019`) はこれを成功とみなします。ネイティブは初期化されていない 2 つの数値で処理を続けます。ポートは属性から余白を読み取らないため、既定の余白が適用されます。

### ネイティブのクラッシュとハング（2026-12 の移植） {#native-crashes-port-gaps}

- **`overlap=prism` または `false` の `label_scheme=1` または `3`（sfdp）。** ネイティブは毎回クラッシュします。
  `get_edge_label_matrix`（`lib/sfdpgen/post_process.c`）がこれらの方式では `x00` を null のままにし、
  `StressMajorizationSmoother_smooth` がそれを読みます。ポートは `UNSUPPORTED_FEATURE` を投げます。
  方式 `2` と `4` はレンダリングできますが、GTS を使っていた最後の測定では、
  一部のグラフでネイティブ自体が実行ごとに変わりました（[U13](#u13)）。
- **別のノードの内側から始まるエッジがある `splines=compound`（fdp）。** ネイティブは終了しません。
  `Pobspath`（`lib/pathplan/cvt.c`）が、先行ノードのないノードから後ろにたどり、
  `dad[-1]` を読みます。ポートはそのたどりを終え、エッジを描きます。
- **カット値が 2147483647 を超えるエッジの重み（dot）。** ネイティブはカット値を `int` で加算します（`treeupdate`、
  `lib/common/ns.c`）。その合計が桁あふれすると、ネイティブは多くの場合、無限ループするかクラッシュします。
  ポートは正確な合計を保ち、グラフを描画します。ネイティブも描画できる場合は、
  両者は一致しました（[#403](https://github.com/knowvah/dot-engine/issues/403)）。
- **`neato -n2` または `-n3` でのエッジラベル付きの `ratio`。** ネイティブは、
  解放済みのラベルテキストを読んでクラッシュします。ポートはラベルを保持します。

### 第 11 部の結果

- **`xdot` と `dot` 出力の長い文字列（解決済み）。** ネイティブは、引用符で囲んだ値を 128 桁で、またはルートグラフの `linelength` が 0 か 60 以上のときはその桁で、末尾のバックスラッシュとともに折り返します（`lib/cgraph/write.c:160-195,670-677`）。ポートも `_draw_` ファミリの文字列を同じように折り返すようになり、ネイティブとバイト単位で一致します。
- **クラスタへのエッジを持つ fdp の `json` と `json0`（解決済み）。** ネイティブは json を書く前にクラスタエッジのプロキシを元に戻します（`lib/common/output.c:403`）。ポートは `__0:` プロキシを出力していましたが、先に元に戻すようになりました。ネイティブの 16.1.1 の fdp は `2717` で全形式とも終了コード 139 で終了しました。
16.1.2 はこれをレンダリングし、[#303](https://github.com/knowvah/dot-engine/issues/303) 以降、
ポートの `json` はネイティブの多数派のレイアウトと一致します（ネイティブの `2717` は 16.1.2 では 2 通りに変動しましたが、
16.1.3 はその 1 つだけを出力します）。
- **2 次元の `mode=sgd`（受け入れ、A1）。** ポートは `lib/neatogen/sgd.c:223` の macOS libm の `hypot` を `src/common/libm-hypot.ts` でモデル化しています。レイアウトは `exp`（`sgd.c:216`）の最下位ビットで依然としてネイティブと異なり、その差は試したグラフで最大 0.01 ポイントです。macOS の `exp` のモデルは予定していません（#133、PR 119）。項の 2 つのノードが一致する場合、レイアウトはネイティブと同じく NaN になります（[#208](https://github.com/knowvah/dot-engine/issues/208)。[A6b](#a6b-degenerate-nan-layout) を参照）。
- **ルートより先に描画されたサブグラフ、fdp と osage（解決済み）。** ネイティブは保存された属性値を出力し（後の描画は前の描画の `_draw_`、`_ldraw_`、`xdotversion` を保持します）、`inf` と `nan` を C の printf と同じ形で出力し、各エッジのスプラインボックスをページのクリップと照合します（`edge_in_box`、`lib/common/emit.c:2692`）。ポートはこの 3 点をすべて行うようになり、fdp 自身のドリフトによるクラスタ境界ボックスの 1 値（1.6e-11 と -3.3e-11）を除いてネイティブと一致します。ネイティブの fdp 自体がヒープアドレスによって変動し（`lib/fdpgen/layout.c:466,501,637`）、`graphs-fdp` の最初の描画も例外ではないため、比較にはそれらの比較を取り除いたネイティブを使います。副作用として、`1581` の svg には、ラベル付き自己ループ用の空の `<g id="edgeN">` グループが 2 つ加わり、ネイティブと同じになります。

---

## 意図的に移植しないもの（非目標） {#intentionally-not-ported-non-goals}

これらはバグではなく、意図的なスコープの境界です。このライブラリが対象とするのは **SVG**
（および `json` / `xdot` / `dot` / `plain` / imagemap の中間テキスト形式）です。

- **その他の出力形式。** ラスター（PNG/JPG/GIF/WebP/BMP）、PostScript/PDF/EPS、
  および GUI／対話型のバックエンドは対象外です。ラスターが必要なら、SVG の出力を使い、
  下流で変換してください。
- **SVG での `page=` によるページ分割。** ネイティブの `dot` も SVG をページ分割しない
  （SVG デバイスはページ分割のフラグを設定しない）ため、`page=` はこの経路では
  どちらの実装でも何もしません — よくある混乱の元であるためにここに記載しているだけです。
- **`gvpr`**（グラフ処理のスクリプト言語）— 対象外です。
- **C++ の便利なラッパー**（`cgraph++`、`gvc++`）— まず C の API が移植されます。
  必要なら、慣用的な TypeScript の便利なレイヤーは別のパッケージになります。
- **ブラウザーのテキスト計測での `fontnames=svg|ps`。** ブラウザーでは、
  canvas の計測器は、PostScript のエイリアスの `fontnames=native` のファミリーリスト
  （`Times-Roman` → `Times, serif`）からフォントを構築します。これは SVG のエミッターが
  デフォルトでレンダリングするのと同じ書体です。`TextMeasurer` はグラフのコンテキストを持たないため、
  `fontnames=svg` や `fontnames=ps` を設定したグラフは、SVG が svg/ps のファミリー名を出力する一方で、
  ネイティブのリストに対して計測されます。CSS が定義しないエイリアスのウェイト
  （`book`、`demi`、`light`、`medium`、`roman`）は、C と同様にそのまま出力されます。
  ブラウザーはそれらを無視して通常のウェイトでレンダリングし、計測器もそれに合わせて
  通常のウェイトで計測します。Node の出力は影響を受けません（canvas の計測器は決して使いません）。
- **複数グラフの入力と空入力の `NULL`。** `parse` と `renderSvg` は、cgraph の `agmemread` と同じやり方で 1 つの DOT 文字列を読み込みます。
  最初のグラフの閉じ波括弧の後で、`endgraph`（`lib/cgraph/grammar.y`）が `aglexeof`（`lib/cgraph/scan.l`）を呼び出し、
  これがファイル終端トークンを押し戻すため、その波括弧以降は何も字句解析されません。
  後続のテキスト、終端されていない文字列やコメント、さらなるグラフは、エラーも警告もなく無視されます。
  一方、`dot` CLI は `agread` を再度呼び出してファイル内のすべてのグラフをレンダリングするため、
  2 つのグラフを含むファイルは CLI では 2 つの SVG ドキュメントになり、ここでは 1 つになります
  （複数グラフのコーパスファイル `1845`、`2835`、`graphs-multi` では、ポートのレンダリングは CLI の最初の
  ドキュメントと一致し、これらは隔離されたままです）。複数のグラフをレンダリングするには、
  ソースを分割してグラフごとに `renderSvg` を 1 回呼び出します。空入力またはコメントのみの入力では、
  `agmemread` は `NULL` を返し CLI は何も出力しません。`parse` は代わりに空の無向グラフを返し、
  `renderSvg` はそれをレンダリングします。API は 1 回の呼び出しにつき 1 つの `Graph` と 1 つの SVG を返すためです。
- **レイアウトエラーの後のレンダリングのスキップ。** graphviz 16.1.2 以降、`dot` コマンドは、
  レイアウトがエラーを報告すると何も書き出さずに 1 で終了します。これを行うライブラリ関数はないため、
  ポートは libgvc の `gvLayout` と `gvRender` と同じようにレンダリングし、エラーを `console.error` または `agseterrf` で報告します（[16.1.2 のレンダリングスキップ](#render-skip-16-1-2)、
  [#299](https://github.com/knowvah/dot-engine/issues/299)）。
- **ネイティブ専用のメカニズム**は、ブラウザーで安全な同等のものに置き換えられています。
  動的なプラグインのロード (`dlopen`) は静的なエンジン／レンダラーの登録に、
  ファイルシステムの読み取り（フォント、画像、設定）は呼び出し側が提供するコールバック
  （たとえば `setImageSizer`）に置き換えられます。挙動は保たれ、メカニズムが異なります。

- **画像タイプと `imagepath` の警告。** `setImageSizer` 経由でのみ知られている画像（resolver のバイト列なし）にはタイプがないため、`No loadimage plugin` の警告を出力しません。ネイティブは常にファイルを読むので、常にタイプを知っています。`GV_FILE_PATH` と `SERVER_NAME` は考慮されず、ホストに `imagepath` の `<dir>/<name>` 名が問い合わされることもありません。

---

## 差異の報告 {#reporting-a-divergence}

C と異なる出力を見つけ、それが上記の受け入れ済みの差分でも、`PARITY-dot.md` にあるものでも、
非目標でもない場合、それは報告する価値のあるバグです — C のソースが仕様であり、
一覧にない差異は、受け入れられた挙動ではなく欠陥として扱われます。
