---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# C Graphviz'den bilinen farklılıklar {#known-divergences-from-c-graphviz}

@knowvah/dot-engine, kanonik C uygulamasına mümkün olan en yakın sadakati hedefler.
C kaynak kodu belirtimdir; listelenmemiş bir fark, kabul edilmiş bir davranış değil,
bir kusur olarak ele alınır.

> **Burada “eşleşme” ne demek.** `conformant` adlı derlem parite kararı,
> **sıkı bir belirlenimci tolerans**tır; harfi harfine bayt bayt SVG eşitliği
> *değildir*: sayısal koordinatlar ve yollar **±0.01** dahilinde uyuşmalı ve
> sayısal olmayan tüm içerik (etiketler, renkler, metin) tam olarak eşit olmalıdır
> (`compareSvg(…, 'deterministic')`). Bu belge boyunca “eşleşme” ve “uyumlu”,
> bu tolerans kararına işaret eder. Tam tanım:
> [Uygunluk](./conformance.md).

Çıktı *gerçekten* farklı olduğunda, tam olarak dört sınıftan birine girer:

1. **Kabul edilen farklar** — araştırdığımız, kök nedene kadar anladığımız ve
   **bilerek uyumlu hale getirmemeyi seçtiğimiz** farklar. Her biri aşağıda
   sınırlandırılmış, nitelendirilmiş ve gerekçelendirilmiştir. Bunlar hata değildir
   ve belirli, ayrı kapsamlı bir gerekçe olmadıkça “düzeltilmeyecektir”.
2. **Takip edilen uzun kuyruk** — kapatılması *planlanan* bilinen boşluklar; her
   birinin kâhine sabitlenmiş bir düzeltmesi vardır. Bunlar güncel sayılarla
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
   içinde tutulur.
3. **Hedef dışı kalanlar** — bilinçli kapsam sınırları (hiçbir zaman yeniden
   üretmeyi hedeflemediğimiz biçimler ve mekanizmalar).
4. **Taşınan yukarı akış düzeltmeleri (U serisi)** — yamalı referanstaki,
   düzelttiğimiz ve bir graphviz birleştirme isteği olarak gönderdiğimiz bir
   yukarı akış kusuru. Kâhin derlemesi düzeltmeyi bir yama olarak taşır; böylece
   port ve kâhin uyuşur. Bkz. [Taşınan yukarı akış düzeltmeleri](#u-series).

Yetkili ve sürekli güncellenen kayıtlar
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(yerel `dot`'a karşı girdi başına parite panosu) ve
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(algoritma düzeyinde port durumu envanteri) dosyalarıdır.

Hangi grafların *kabul edildiğinin* (aşağıdaki 1. sınıf) **makine tarafından
okunabilir** yetkili kaynağı
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json)
dosyasıdır. Araçlar bunu rapor zamanında birleştirir: `PARITY-dot.md`, **kabul edilen
farkları** **takip edilen** birikimden ayırır ve kural kapısı izin listesini
buradan alır. Aşağıdaki düzyazı bölümleri her kaydı açıklar (A1 geçerlidir;
A2, A3, A6b ve A8 kapatılmıştır ve geçmiş olarak saklanır; A10'un, graphviz 16.1.3 kimliklerini taramalardan çıkardığından beri geçerli kaydı yoktur). İki CI testi bu listenin fark edilmeden
çürümesini önler: `accepted-divergences.test.ts` kabul edilen her grafın hâlâ
farklılaştığını doğrular, `registry-staleness.test.ts` ise motor başına bir kayıttaki
bir girdi işlenmiş tarama satırıyla artık eşleşmediğinde başarısız olur.

---

## Kabul edilen farklar (bilerek uyumlu hale getirmiyoruz) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Bir farkı — bayt eşitliğinin peşinden koşmak yerine — yalnızca aşağıdakilerin
**hepsi** geçerliyse kabul ederiz:

- Kök neden, portta bir mantık hatası değil, bir **taşınabilirlik kısıtıdır**
  (JavaScript/tarayıcı çalışma zamanının tam olarak yeniden üretemediği bir şey).
- Fark **algılanamaz** düzeydedir ve kanıtlanabilir biçimde **sınırlıdır**.
- Bir düzeltmenin, getirisine kıyasla **orantısız maliyeti ve etki alanı** olurdu
  (tipik olarak: yüzlerce zaten uyumlu grafın kullandığı ortak bir ilkel yapıya
  dokunur ve bir pikselin kesri kadar kazanç için gerileme riski taşırdı).

Bir farkı kabul ettiğimizde, tüketicilerin hiçbir zaman şaşırmaması için burada
nitelendiririz. Kabul edilen bir farktan etkilenen graflar, bayt çıtası yerine
**yapısal / tolerans** çıtasına karşı doğrulanır.

### A1. Kayan nokta belirlenimciliği (kuvvet yönelimli motorlar) {#a1-floating-point-determinism-force-directed-engines}

**Etkilenenler:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (yinelemeli,
yay modelli motorlar). `dot` motorunun *yerleşimi* bu yinelemeli model
belirlenimciliğinden **etkilenmez**; `dot` spline yönlendirmesindeki eski kayan nokta
farkları (A3, A8) kapatılmıştır ve aşağıda geçmiş olarak saklanır.

<!-- Code review: GVBINDIR=/tmp/ghl1613-carried (and the sibling /tmp/ghl* dirs) sit in world-writable /tmp, so on a shared host another user could pre-create the directory and plant plugin libraries the native oracle would dlopen. Revisit if the oracle runs on a shared or multi-user machine or in CI with untrusted co-tenants. -->

> **Kapsam; tarihsel olarak ölçülmemiş bir uyarıydı — şimdi kısmen ölçülüyor.**
> **Ana dot motoru SVG taraması** (`test/corpus/survey.ts`) hâlâ
> **yalnızca dot içindir**: yerel kâhin, yalnızca `core` + `dot_layout`
> eklentilerini sembolik bağlayan `GVBINDIR=/tmp/ghl1613-carried` altında çalışır
> (`test/corpus/gen-headless-gvbindir.sh` tam olarak `core dot_layout` üzerinde
> döner — `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` yerleşim eklentisi yoktur)
> ve hem kâhin hem port `dot` motoruyla çağrılır. Dolayısıyla `*_neato` /
> `*_circo` / `root_twopi` gibi derlem kimlikleri, o taramada yerel motorlarıyla
> değil `dot` ile yerleştirilen *dosya adlarıdır* ve A1 orada **sıfır** grafla
> eşleşir — motorların uyumlu olduğu kanıtlandığı için değil, o tarama onları hiç
> çalıştırmadığı için.
>
> **Ancak altı A1 motorunun hepsinin artık kendi yerel motor taraması var**;
> `test/corpus/engine-walk.ts` + `parity-report.ts` aracılığıyla
> (`GVBINDIR`'den bağımsız — her biri doğrudan `dot -K <engine> -Txdot`
> çalıştırır), aşağıda ayrı ayrı belgelenen iki farklı titizlik düzeyinde:
> `circo`/`twopi`/`osage`, dot taramasıyla aynı **±0.01 belirlenimci**
> toleransta ve kimlik başına kök neden triyajıyla çalışır (aşağıda “Motor hattı
> kabulü”); `neato`/`fdp`/`sfdp` ise kimlik başına nedene bağlamayla daha
> gevşek bir **±0.5 nitelendirme** toleransında çalışır (aşağıda “Yinelemeli motor
> nitelendirmesi”). Motorlar arası güncel sayılar:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Nitelendirme.** Bu motorlar, sonuçları kayan nokta yuvarlamasına bağlı olan
yinelemeli sayısal yerleşimler çalıştırır — özellikle JavaScript motorları ve CPU
mimarileri arasında farklılaşabilen birleşik çarp-topla (FMA) ve `Math.pow`.
Port, mümkün olduğunda C'nin işlem sırasını izler (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — örneğin `sfdp`, eşleştirilmiş bir PRNG ve `fma` ile
yerel kâhine karşı ~6 anlamlı basamağa sabitlenir — ancak tam ve özdeş koordinat
üretimi **platformlar arası garanti edilmez**. Topoloji korunur; olası fark ince
düğüm koordinatlarındadır.

**Neden kabul edildi.** Bu, bir tasarım tercihi değil, JS'de çalışmanın katı bir
kısıtıdır — A3/A8'in (o zamandan beri kapatılmış) `hypot`/FMA duyarlılıklarıyla aynı aile. Tüm hedef çalışma
zamanlarında bit düzeyinde özdeş aşkın fonksiyon/FMA sonuçlarını garanti etmenin
bir yolu yoktur; bu yüzden bir bayt çıtası yalnızca pahalı değil, sınanamaz olurdu.
**A1'i değerlendirmek** (yalnızca uyarıyla geçiştirmek yerine) ayrı bir yerel motor
parite hattı gerektirdi — 2026-07-11'de `test/corpus/engine-walk.ts` +
`parity-report.ts` olarak kuruldu; her girdiyi `dot` yerine kendi motoruyla tarar.
Bu çalışmanın dürüst tavanı, A1'i “başvuru platformunda etkin fark yok” düzeyine
**daraltmaktır**; platformlar arası uyarıyı asla ortadan kaldırmak değil; şimdiye
kadarki sonuçlar (aşağıda) bu tavana uyar: `circo`/`twopi`/`osage` her biri bir
avuç gerçek A1/A9 örneği ortaya çıkarıp kök nedenine indirdi; `neato`/`fdp`/`sfdp`
ise 955 öğelik evrende (graphviz 16.1.3) yerel çıktının 0.5pt içinde sırasıyla
%100/%98,6/%69,4 düzeyinde — yani taşınan aritmetik (`fma.ts`, `arm-pow.ts`,
eşleştirilmiş PRNG) graflarının çoğu için geçerli — ve 955 öğelik evrenin her
farklılaşan kimliği, triyajsız bir sürüklenme olarak bırakılmak yerine enjeksiyonla
(çözücü sürüklenmesi ile port kusuru) tek tek nedene bağlanmıştır. Aşağıdaki yinelemeli motor nitelendirmesine
bakın.

**Motor hattı kabulü: twopi oklar ailesi.** <a id="a1-twopi-arrows-family"></a>
Yukarıdaki alıntı bloğu, A1'in sıfır grafla eşleştiği dot motoru SVG taramasını
anlatır; ayrı `twopi` **xdot motor hattı** (`parity-twopi.json`, yerel
`dot -K twopi -Txdot` kâhini, `test/corpus/engine-walk.ts`) ise yerel motoruyla
*çalışır* ve 9 derlem kimliğinde somut, doğrulanmış bir A1 örneği ortaya çıkarır:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
ve (2026-07-28'de eklendi, 905 öğelik evrene yeni) directed/ kardeşi
`tree-graphs-directed-oldarrows` — her biri tek bir baskın kenarda
(`Z->I` veya `i->Z`; 12–64 çizim işlemi farkı) ayrışır. Enjeksiyon A/B (karar günlüğü,
2026-07-10 “injection A/B verdicts: twopi arrows family EXONERATED...” kaydı)
mekanizmayı doğrudan kanıtladı: yerel `spline_edges`'in giriş `ND_pos` değerini
dökümleyip portun `splineEdgesShifted` işlevine enjekte etmek, `graphs-arrows`
üzerinde **tamamen uyumlu** çıktı üretir (`Z->I`, kâhinle bayt bayt özdeş olur,
aynı 7/14 noktalı spline) — yani fark %100 `twopi`'nin PRISM çakışma giderme
çözücüsünden çıkan yönlendirme öncesi düğüm konumu sürüklenmesidir ve portun spline
yönlendirmesi/üretimi aklanmıştır. 8 kimlikten 6'sında görünür belirti, bezier nokta
sayısı değişimidir (`unfilled_bezier[ptCount]: 8 vs 14`): `Proutespline`'ın
uydurduğu parça sayısı, sürüklenmiş düğüm konumunun bir engel sınırının hangi
tarafına düştüğüne duyarlıdır; bu yüzden PRISM'in yinelemeli çözümünden sonra ULP
altı bir konum farkı, uydurulan spline'ın segment sayısını değiştirir (diğer 2
kimlik, `graphs-arrowsize`/`nshare-arrows_dot`, aynı sürüklenmeyi parça sayısı
değişimi olmadan daha küçük, yalnızca konumsal bir fark olarak gösterir). Motor
hattı düzeyinde `test/corpus/accepted-divergences-engines.json` aracılığıyla kabul
edilir; `parity-report.ts` bunu `PARITY-twopi.md` ile birleştirir — `accepted.ts`'in
dot hattı `PARITY-dot.md` için yaptığı birleştirmenin aynısı. Dokuz kimliğin
hepsi artık twopi xdot hattında `oracle-nondeterministic` olarak okunur, çünkü
yerel sürümün kendisi bunlarda değişiklik gösterir: aşağıdaki karar paragrafına
bakın.

`oldarrows` kök neden analizi (2026-07-28), ailenin nokta sayısı belirtisinin tam
değişim noktasını belirledi. `i`–`Z`–`I` yelpazesi bir halka çapı üzerinde doğrusaldır
ve pathplan `directVis`'in `intersect()` işlevi, bir engel köşesi doğru parçası
“üzerinde” olduğunda görüş hattını keser — burada `wind()`'in 1e-4 doğrusallık
toleransı, doğru parçasından 270pt uzaktaki bir düğümü bile doğrusal sayar ve
`inBetween()` (doğrusallığı varsayar) bu durumda yalnızca **x izdüşümünü**
sınamaya indirgenir: köşe, ancak x değeri iki uç nokta x koordinatı arasındaki
ULP genişliğindeki aralığın kesinlikle içine düşerse keser. İki aynalı radyal
kenardan hangisinin büküleceği bu yüzden, PRISM çözümünden çıkan nominal olarak
eşit üç x değerinin son ULP sıralamasına bağlıdır — C `Z->I`'yı bükerek (`i`
düğümünün eksen köşesi kendi aralığının içine düşer), port `i->Z`'yi bükerek
(`I` düğümünün köşesi kendi aralığının içine düşer). `directVis`'i her tarafın
dökümlenmiş engel kümesi üzerinde çevrimdışı yeniden oynatmak her tarafın kararını
birebir yeniden üretir ve kâhinin yönlendirme öncesi `ND_pos` değerini porta
enjekte etmek 0 fark verir (`attribution-twopi.json`) — yönlendirme ve üretim bayt
bayt sadıktır.

**Yerel sürüm [U13](#u13)'ten (2026-12-26) beri bu kenarları yineliyor.** Ondan
önce yerel sürüm `Z->I` ve `i->Z` kenarlarını çalıştırmadan çalıştırmaya iki ya
da üç biçimde çiziyordu, çünkü GTS kenarları ayırma adresine göre sıralar ve
twopi'nin çakışma gidermesi `lib/neatogen/overlap.c:call_tri` üzerinden
üçgenleme yapar. Bu yüzden dokuz kimlik twopi xdot hattında
`oracle-nondeterministic` olarak okunuyordu; beşi
`test/corpus/oracle-nondeterministic.json` içindeki bir sabitlemeyle (pin)
([#391](https://github.com/knowvah/dot-engine/issues/391)). Şimdi 40 çalıştırmanın
40'ı her kimlik için tek bir çıktı veriyor. Port, #336'dan beri `i->Z` kenarını
yerel sürüm gibi çizer ve yerel sürümün düz çizdiği yerde `Z->I` kenarını
yönlendirir: hepsi o kenarda olmak üzere 10, 20 veya 36 çizim işlemi farkı. Yerel
sürümün yönlendirme öncesi konumlarını enjekte etmek dokuzunun hepsinde 0 fark
verir (`attribution-twopi.json`); yani yukarıdaki mekanizma hâlâ geçerlidir,
yalnızca farklı olan kenar ve onu büken taraf değişmiştir. Sabitlemeler
kaldırıldı ve `accepted-divergences-engines.json` içindeki dokuz kayıt bu
satırları kabul eder.

**Sabitlemeler (pin).** Sabitleme listesi boştur. Bir sabitleme, yerel çıktısı
taramanın üç ek çekilişinin çoğu zaman kaçıracağı biçimde değişen bir satırı
işaretler; dosyanın yorumu bunun nasıl ölçüleceğini söyler. Taramanın bu tür
çekilişlere ilişkin kendi kaydı yerel derleme başına tutulur
(`oracle-env.ts:oracleBuildSig`), çünkü taşınan bir yama değişkenliği sona
erdirebilir.

<a id="a1-fdp-b143-json"></a>fdp `json` üzerinde `graphs-b143` de sabitlenmişti:
yerel sürüm iki ayrı kenar etiketi konumu kümesi veriyordu. [U13](#u13)'ten beri
tek bir küme veriyor (40 çalıştırmanın 40'ı) ve port ona eşittir.

`1855`, aynı yönlendirme öncesi PRISM kayan nokta mekanizmasının radyal/yıldız
**ayna** varyantıdır (2026-07-11'de kabul edildi): 31 yaprağı tam olarak eşdairesel
olduğundan yıldız yerleşimi yansıma simetriktir ve PRISM'in çakışma giderme işlemi
simetri açısından kararsız bir dengede durur; `circleLayout`'un `setAbsolutePos`
işlevinde 5 yaprak açısında V8 ile libm arasındaki 1 ULP'lik `cos`/`sin` farkı
ters ayna havzasını seçer ve tüm radyal yerleşim kâhininkinin tam x ekseni aynası
olarak oturur (azami düğüm kayması 6.04pt, bb korunur). Enjeksiyon A/B iki yönü de
kanıtladı: C'nin tam `circleLayout` konumlarını portun PRISM'ine beslemek kâhini
düğüm düğüm yeniden üretir (3e-14); yalnızca ULP açısından ayrışan 5 yaprak
konumunu geri yüklemek tüm yerleşimi portun aynasına geri çevirir. Tam kök neden
analizi: `.agent-notes/twopi-radial-drift-rca.md` (karar günlüğü 2026-07-11).

Aynı yıldız `circo` izinde de [U13](#u13)'e kadar sapıyordu (2026-10-16'da kabul
edildi, 599 çizim işlemi farkı, en fazla 0.71pt) ve o zamandan beri geçiyor:
üçgenleme artık ayırma adreslerine bağlı değildir. Kayıt aşağıdadır. Port, `circpos.c` içinde clang'ın FMA
daraltmasını ve değerlendirme sırasını izler; bu yüzden PRISM'e giren 32 konumun
31'i bit düzeyinde birebirdir. Sonuncusu 1 ULP farklıdır, çünkü V8 ve Apple libm
`positionChildren` içindeki üç çocuk açısında `cos`/`sin` değerlerini farklı
yuvarlar. Ardından PRISM'in Delaunay üçgenlemesi ayna ekseni üzerindeki
neredeyse eşdairesel bir köşegeni çevirir. Enjeksiyon A/B: yerel `cos`/`sin`
değerleri verildiğinde port kâhinle eşleşir. V8'in değerleri verildiğinde yerel
derleme 30 çalıştırmanın 22'sinde kâhinin yerleşimini, kalan 8'inde portun
yerleşimini üretir, çünkü GTS kenarlarını ayırma adresine göre sıralar.

**Yinelemeli motor nitelendirmesi: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
±0.01 sınırına tabi olan yukarıdaki `circo`/`twopi`/`osage` motor hatlarının aksine,
`neato`/`fdp`/`sfdp` ±0.5pt toleransla karşılaştırılır ve bunların ayrışan her kimliği,
aşağıda anlatıldığı gibi, nedene bağlanmıştır — `engine-walk.ts` bu üçü için
`tolerance: 0.5` alanı kaydeder ve `parity-report.ts` onları
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)
içinde ayrı bir “Iterative engines (±0.5 characterization)” bölümünde işler;
bu bölüm bu belgedeki başka yerlerde geçen ±0.01 belirlenimci geçme oranlarıyla
açıkça **karşılaştırılamaz**. graphviz 16.1.3'e karşı güncel sayılar (955 öğelik evren; geçme yüzdesi, C
kâhininin işleyemediği girdileri ve yerel çıktısı çalıştırmadan çalıştırmaya değişen girdileri
dışarıda bırakır, bkz. [Uygunluk](./conformance.md)):

| motor | taranan | ±0.5pt içinde | uyumlu olmayan | port hatası / zaman aşımı | kâhin hatası | kâhin belirlenimsiz |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (%100) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (%98,6) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (%69,4) | 292 | 0 | 0 | 0 |

Artık hiçbir girdi belirlenimsiz değildir. Graphviz GTS olmadan üçgenleme
yapmaya başlayana kadar ([U13](#u13)) yerel çıktı çalıştırmadan çalıştırmaya
değişiyordu. `fdp` üzerinde `share-b51` ve `graphs-b143`, `sfdp` üzerinde ise
`linux.x86-neatosplines_neato1` artık her çekilişte aynı okunur ve geçer. `fdp`
üzerindeki `2620` ve `windows-proc3d` de öyledir (40 çalıştırmanın 40'ı,
2026-12-26) ve çözücü sürüklenmesiyle ayrışır. `fdp` üzerindeki `1879`
(`splines=compound`), kümelerden kaçınan kenar yönlendirmesi taşınana kadar
([#354](https://github.com/knowvah/dot-engine/issues/354)) bir port hatasıydı;
şimdi yalnızca çözücü sürüklenmesiyle ayrışır. `fdp`'nin altı kâhin hatasından
dördü, `fdp`'nin kendisindeki [işleme atlamadır](#render-skip-16-1-2).

(Evren 2026-12-25'te 957'den 955'e küçüldü: `2783` ve `2784` bu motorların,
`circo` ve `twopi`'nin taramalarından çıktı
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Yerel fdp eskiden `2239`'da ve bazı çalıştırmalarda `2620`'de çökerdi. `0011`
yaması ([U8](#u8)) iki çökmeyi de sona erdirir. `2239` artık her seferinde aynı
biçimde işlenir ve port yalnızca çözücü sürüklenmesiyle farklıdır; [U13](#u13)'ten
beri `2620` de öyledir.)

(2026-12-16 ile 12-18 arasındaki tam taramalarla evren 942'den 957'ye büyüdü:
`dot` taramasının conformant kümesine 15 kimlik katıldı; `2783` ve `2784` de
bunların arasındaydı.)

(Evren, graphviz 16.1.3'te port değişikliği olmadan 933'ten 942'ye büyüdü.
11 kimlik `dot` taramasının conformant kümesine girdi: `1367` (bayt düzeyinde sadık girdi,
`678646ad`), yerel sürümün artık görüntülerini bulduğu beş #314 kimliği ve #298'in
kabul ettiği beş girdi. `2783` ve `2784` kümeden çıktı.)

(Evren, graphviz 16.1.2'de port değişikliği olmadan 898'den 933'e büyüdü:
önceki port düzeltmelerinin zaten conformant yaptığı 53 kimlik, `dot` taraması yeniden
çalıştırıldığında taramalara girdi ve işlemesi atlanan 18 kimlik çıktı.)

(`fdp` geçme oranı %77,5'ten yükseldi, çünkü daha önceki işlenmiş
tarama bir önceki görevin port durumundan önceye aitti.
`neato` geçme oranı %90,5'ten yükseldi; çünkü 16.1 ayrıştırmasındaki birleştirilmiş
stress çekirdekleri üretim kD yoluna ulaştı (16.1 sonrası takip işleri, bölüm 5, T15):
çözücü kayması nedeniyle ayrışan 83 kimlik artık geçiyor; bunların arasında daha önce
kabul edilen kimlik başına kalıntı `2619_2` de var ve kabulü kaldırıldı; graphviz 16.1.2'de ±0.5pt dışındaki iki `neato` kimliği `2784` (A10) ve `2371`'di (A1 kayması); 16.1.3'te `2784` bir sonraki `dot` taramasına kadar (#358) taramaların dışındadır ve `2371` tek kalandır.)

(2026-07-11'de 762 öğede yapılan ilk tarama ±0.5pt içinde 263/311/260 ölçmüştü —
güncel oranlara sıçrama, o tarihten beri girilen kimlik başına düzeltmelerden
geldi; başlıcaları neato'nun taşınmamış `user_pos`/`P_SET` işlenişi, motor
başlatma birleştirmesi ve `setEdgeType` makro-işlev düzeltmesidir.)

İlk taramanın aksine, 955 öğelik evrenin ayrışan satırlarının hepsi graphviz
16.1.3'e karşı tek tek nedene bağlanmıştır: enjeksiyon düzeneği
(`test/corpus/attribute-divergence.ts`) yerel kâhinin yönlendirme öncesi `ND_pos`
değerini porta besler ve yeniden karşılaştırır; ayrışan her kimlik
`drift-exonerated`'dır (çözücü sürüklenmesi kaldırılınca portun yönlendirmesi ve
üretimi kâhini tam olarak yeniden üretir). En son nedene bağlananlar, 2026-12-26'da,
sfdp'nin yeni gelenleri `2753` ve `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)) ile `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)) oldu. fdp `1436`,
[#211](https://github.com/knowvah/dot-engine/issues/211)'e kadar; fdp `2717` ise
[#303](https://github.com/knowvah/dot-engine/issues/303), 16.1.2'nin `mapc`
işlevini taşıyana kadar (bkz. [16.1.2 portları](#pending-16-1-2-ports)) bir
istisnaydı: port artık yerel sürümün çoğunluk yerleşimini verir. graphviz
16.1.2'de yerel sürümün `2717` için kendi çıktısı iki yerleşim arasında
değişiyordu (biçime göre 20 çekilişin 13 ila 18'inde çoğunluk yerleşimi);
16.1.3 yalnızca çoğunluk yerleşimini verir ve `2717` her taramada geçer. fdp
`1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` ve `2769_2` tek bir
belirlenimci kusurdu ([#224](https://github.com/knowvah/dot-engine/issues/224))
ve düzeltildiğinden beri her taramada geçerler: aynı adlı iki küme ya da bir küme
ile bir düğüm, yerel `deriveGraph` içinde tek bir türetilmiş düğümü paylaşır,
port ise iki tane oluşturuyordu. Bir kenar, aynı adlı iki kardeş kümenin
ilkinden çıkarsa yerel sürüm segfault verir (başka bir grafın düğümünde
`agedge`); port grafı çizer ve kümenin düğümlerini yerleştirirken o kenarı yok
sayar. Ayrıca kabul edilmiş kimlik başına artıklardan biri sfdp `241_0`'ın ana
makine libm `pow` sürüklenmesiydi (T28 tarafından yeniden teşhis edildi; enjeksiyon
satırı `12dddc48`'den beri `drift-exonerated` olarak okunur).
[#450](https://github.com/knowvah/dot-engine/issues/450)'den beri 0.01 pt'nin
altındadır ve kabulü emekli edilmiştir. sfdp `2556`'nın NaN yerleşimi
ikincisiydi; [#208](https://github.com/knowvah/dot-engine/issues/208)'den beri
yerele eşittir ve kabulü emekli edilmiştir ([A6b](#a6b-degenerate-nan-layout)).
fdp `241_0`,
`fix(T9): start swapped cdt faces at the new diagonal as gts does` değişikliğinden beri
geçer (bkz. A9 altındaki fdp paragrafı). fdp `2471` ve sfdp `2371` önceden enjeksiyondan sonra farklı kalan kenar etiketi
konumlarını (`lp`) koruyordu, yani xlabel yerleştirici farklı bir aday seçiyordu.
`2471`, portun `dotneato_closest` işlevi clang'ın birleştirilmiş (fused) de Casteljau
hesaplaması ve DIST2'si gibi yuvarlamaya başlayınca düzeldi: kenar etiketi çapaları 1–2
ULP farklıydı ve bu, yerleştiricinin katı kapsama testini tersine çeviriyordu. `2371`,
portun R-ağacı C'de olduğu gibi dikdörtgenleri değerle kopyalamaya başlayınca düzeldi.
`2471`'in yerel fdp yerleşimi koşudan koşuya değişir; bu yüzden satırı tek bir koşuyu
kaydeder. (sfdp `42` A1 sürüklenmesidir, bkz.
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**sfdp çözücü kaymasının başladığı yer (bölüm 10, T2).** Araçlandırılmış yerel sfdp, küçük id'lerde port ile karşılaştırılarak izlendiğinde, itme kuvvetindeki `pow(dist, 1-p)` ifadesinin son bitinde ilk kez ayrışır (`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). `flatedge` üzerinde `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` yerelde `...8811p+2`, portta `...8812p+2` verir; `graphs-p` ve `1767` aynı şekilde başlar. Uyarlamalı soğutma bu biti büyütür: `x[0]`'a 5. yinelemede ulaşır, `max|dx|` 100. yinelemede 2.4e-9, 200'de 3.9e-5 olur ve adım 244. yinelemede döner. Bunu iki denetimli çalıştırma doğrular. Yerelin bitleri tam bu 8 çağrıda uygulandığında `flatedge`'in 62090 satırlık izi aynıdır ve macOS'un gerçek `pow`'u bir Node-API eklentisinin arkasındayken geçmeyen 292 id'den 288'inin izi bit bit aynıdır (diğer 4, hepsi `overlap=false`, yalnızca `xfinal`'da ayrışır). Çözücüde, çok düzeyli kısımda, quadtree'de ve seyrek kodda işlem sırası ve birleştirme dışlandı. Bu, ana makinenin libm'idir ve A1 kapsamında kabul edilmiştir (aşağıdaki bilinen boşluklar listesindeki `pow` maddesine bakın); `src/` değişmedi, bu yüzden sayılar 929'da 632 olarak kalır. Yalnızca macOS'ta yapılan deney 929'da yaklaşık 923'e ulaştı; bu, kâhinin `pow`'unu ölçer ve kütüphanenin her ana makinede yapabileceği bir şey değildir. İtme kuvvetinde `Math.pow`, 292'den 153'ünü geçirir ancak bugün geçen 6 id'yi geriletir, bu yüzden uygulanmadı. Tablodaki sfdp satırı [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)'dekine eşittir: 3 ayrışan artı 291 kabul edilen graphviz 16.1.3'te 294 eder ve bir id (`linux.x86-neatosplines_neato1`) orada kâhin tarafında belirlenimsiz olarak listelenir.

Aşağıdaki sınıf kabulü, aklanan kümeyi resmileştirir; güncel sayılar motor başına
panolarda
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**A1-drift sınıf kabulü (yinelemeli motorlar, hesaplanan üyelik).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`,
yinelemeli motor başına (`neato`, `fdp`, `sfdp`) bir `"A1-drift"` **sınıf** kaydı
taşır — `{ class: true, attributionFile, ref }` — yukarıdaki `circo`/`twopi`/`osage`
hatlarında kullanılan kimlik başına kayıtlardan farklıdır (D2,
`plans/iterative-parity-campaign/decisions.md`). Kimlik başına bir kaydın aksine,
sınıf üyeliği kayıt defterinde asla elle sayılmaz: `parity-report.ts` bunu rapor
zamanında eşleşen `attribution-<engine>.json` dosyasından hesaplar (T1'in
enjeksiyon-nedenlendirme düzeneği, `test/corpus/attribute-divergence.ts`) — yerel
yönlendirme öncesi `ND_pos` değeri porta enjekte edilip yeniden karşılaştırıldığında
±0.5'te uyumlu çıkan her ayrışan kimlik, o dosyada `verdict: 'drift-exonerated'`
alır; bu, iki motorun yinelemeli çözücülerinin sayısal olarak farklı ama her biri
kendi içinde tutarlı yerleşimlere yakınsadığı anlamına gelir (yukarıdaki A1
nitelendirmesine göre bir kayan nokta birikim farkı; bir port yönlendirme ya da
üretim hatası değil). Kimlik başına kanıt — kova biçimi, taban ve enjekte edilmiş
fark sayısı, düzgün öteleme/ayna tespiti — bu belgeye veya kayıt defterine
kopyalanmaz, nedenlendirme çıktısının kendisinde yaşar (D2). Daha sonra tümüyle
geçmeye başlayan ya da yeniden nedenlendirmesi kararını değiştiren bir kimlik,
bir sonraki rapor yenilemesinde sınıftan otomatik olarak düşer — bayat bir kabul
düzenlemesi gerekmez ve koruma testi başarısız olmaz. `attribution-<engine>.json`
dosyası henüz üretilmemiş motorlarda sınıf, sıfır üyeyle “attribution pending”
olarak görünür; bu, hiç kabul olmamasıyla aynıdır — sınıf kaydının verisinden önce
gelmesine izin verilir (bkz. `test/corpus/accepted-divergences-engines.test.ts`).

### A2. Metin ölçümü (yazı tipi metrikleri) → etikete bağlı yerleşim — KAPATILDI <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Durum (2026-07-01): kapatıldı.** Bu sınıf altında artık kabul edilen derlem
kimliği yoktur; bölüm, mekanizmanın ve onu etkisiz kılan enjekte edilebilir
`TextMeasurer` genişletme noktasının tarihsel belgesi olarak korunur. Ardışık metin
ölçümü düzeltmeleri (`EstimateTextMeasurer` geçişi, yazı tipine duyarlı dikey
metrikler, ASCII dışı UTF-8 bayt düzeltmesi) burada eskiden bulunan etikete bağlı
yerleşim farklarının hemen hepsini çözdü. Eski kanonik A2 örneği **`proc3d`**, üç
derlem dizininin hepsinde (`graphs-`/`share-`/`windows-proc3d`) tamamen
**`conformant`**'tır: eşleşen bbox, sıfır yol verisi farkı, sıfır etiket çapası
farkı.

**Son üyeler emekli oldu (2026-07-01).** **`NaN` ailesi**
(`graphs-NaN` / `share-NaN` / `windows-NaN`), düğüm geometrisi C ile zaten tam
olarak eşleştiği (76/76 başvuru noktası) hâlde uzun süre burada tutuldu. Gerçek
artığı — dört karşıt 2-döngü çiftindeki (`Target↔TThread`, `Interp↔InterpF`,
`Event↔Target`, `AtomProperties↔NRAtom`) 6–14 pt kayan 8 düz kenar uç noktası —
yeniden teşhis edildi ve **hiçbir yazı tipi metriği etkisi olmadığı**, dot'un çoklu
kenar yönlendirmesindeki iki port kusuru olduğu ortaya çıktı (görev
`plans/fix-nan-a2-retire/`, `.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Karşıt çift şerit sırası.** Port, Multisep şerit ofsetlerini atamadan önce
   her paralel kenar grubunu özgün oluşturma sırasına göre yeniden sıralıyordu;
   C ise şeritleri edgecmp toplama sırasıyla atar (önce MAINGRAPH ileri temsilci,
   ikinci olarak AUXGRAPH ters üye — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Ters üyesi önce bildirilmiş bir 2-döngü, her
   kenarı diğerinin 18 pt'lik koridoruna çiziyordu.
2. **Sıralar arası birleştirilmiş kenarlarda sahte düz komşuluk.** `markAdjacent`,
   C'nin aynı sıra korumasını (`flat.c:272-276`) uygulamadan `ND_other`
   girdilerini işaretliyordu; bu da `groupSize`'ın düz komşuluk kısa devresinin
   portcmp grup kesimlerini yutmasına yol açıyordu.

İkisi de sadakatle düzeltilince aile, üç dizinin hepsinde **`conformant`** oldu
(öğe başına: farklı düğüm 0, farklı kenar 0) ve aynı mekanizma `42`, `clust2`,
`ngk10_4`'ü (structural-match → conformant) kapattı ve `b124`'ü diverged'dan
structural-match'e taşıdı — hepsi 2-döngü/paralel çiftlerde.

**Anket yapılan her iki taraf da aynı kestiriciyi çalıştırır — ölçüm etkisiz kılınmıştır.**
Yerel `dot` kâhini, yalnızca `core` ve `dot_layout` eklentilerini sembolik bağlayan
başsız bir `GVBINDIR` altında çalışır (`test/corpus/gen-headless-gvbindir.sh` →
`/tmp/ghl1613-carried`) — `gd`/`pango`/`quartz` metin yerleşimi eklentisi yoktur. Bu yuva boş
olduğunda graphviz, yerleşik `estimate_textspan_size` işlevine geri döner.
TypeScript portunun `EstimateTextMeasurer`'ı (`src/common/textmeasure.ts`) aynı
yordamın sadık bir portudur ve `createMeasurer()`
(`src/common/textmeasure-factory.ts`) tarafından çözümlenen Node varsayılanıdır.
**Bu nedenle her parite karşılaştırmasının her iki tarafı da metni özdeş kestiriciyle
ölçer** — gerçek FreeType/pango glif ilerlemeleri karşılaştırmaya hiç girmez. Bu
yüzden buradaki bir karar gerilemesi bir yazı tipine değil yerleşim koduna işaret
eder; ve kestiricinin kendi hatalarını düzeltmenin (UTF-8 bayt sayımı, dikey
metriklerde yazı tipi farkındalığı) bu sınıfın çoğunu, yalnızca bir yazı tipi metriği
boşluğunu daraltmakla kalmayıp doğrudan kapatmasının nedeni budur.

**Enjekte edilebilir `TextMeasurer` genişletme noktası.** Bu etkisizleştirme
yalnızca, metin ölçümünün iki motora da sabit bağlanmamış, bilinçli bir genişletme
noktası olması sayesinde mümkündür. `TextMeasurer`, her etiket boyutlandırma çağrı
noktasına bağımlılık enjeksiyonuyla verilen tek yöntemli bir arayüzdür
(`measure(text, font, size, flags) → {w, h, …}`) —
`polyInit`, `recordInit`, `initEdgeLabels` ve `makeNodeLabel` ölçücüyü bir parametre
olarak alır; hiçbir şey metni genel bir değişken üzerinden ölçmez. Testler/CI için
`setTextMeasurer(...)` veya `GV_TEXT_MEASURER=estimate` ile sabitlenir. Genişletme
noktası ayrıca bir artığın yalnızca ölçüme bağlı olduğunun *kanıtlanmasına* olanak
verir: porta C'nin ölçtüğü tam genişlikleri (kâhinden yakalanmış) besleyin ve
yerleşimin C'yi tam olarak yeniden üretip üretmediğine bakın. Bu deney, `proc3d` için
A2 kararına başlangıçta izin veren deneydi (aşağıdaki tarihsel eke bakın) — teknik
geçerliliğini koruyor. Tersi ise sınıfı emekli etti: ölçüm anket yapılan her iki
tarafta da kanıtlanabilir biçimde etkisiz kılındığından, `NaN` kenar artığı bir
yazı tipi metriği etkisi olamazdı; bu da yukarıdaki iki yönlendirme kusurunu bulan
yeniden teşhisi zorunlu kıldı.

::: details Tarihsel analiz (2026-06-30'da geçerliliğini yitirdi) — kayıt için saklanıyor
Aşağıdaki malzeme, `EstimateTextMeasurer` geçişi, yazı tipine duyarlı dikey
metrikler ve ASCII dışı UTF-8 bayt düzeltmesi bu sınıfın çoğunu kapatmadan önceki
daha eski bir durumu anlatır. Artık güncel davranışı anlatmaz — yalnızca buraya
götüren akıl yürütme kaybolmasın diye saklanır. Özellikle: (1) aşağıdaki ölçüm
tablosundaki “yerel C” genişlik sayıları, gerçek yazı tipli bir işleme yolundan
gelen **FreeType** değerleridir; parite taraması bu yolu hiç çalıştırmaz — her iki
taraf da `estimate_textspan_size` çalıştırır (yukarıya bakın) — dolayısıyla tablo,
paritenin şu anda nasıl ölçüldüğünü yansıtmaz; (2) aşağıdaki bindirme şekilleri ve
golden/ours işlemeleri, parite taramasının parçası olmayan, **derlem dışı** bir
`proc3d`'yi (`graphs/directed/proc3d.gv`, ~2620 pt) betimler; derlemdeki `proc3d`
varyantları artık sıfır farkla uyumludur, bu nedenle onlar için gösterilecek bir
bindirme yoktur; (3) aşağıdaki `NaN`/`ratio=compress` düğüm-x anlatısı geçerliliğini
yitirmiştir — güncel ölçüm 76 düğüm noktasının tamamının tam olarak eşleştiğini
gösteriyor; dolayısıyla tarif ettiği genişlik hatası → düğüm kayması zinciri artık
`NaN` için geçerli değildir.

**`ratio=compress` altında `NaN` (tarihsel).** `NaN.gv` ailesi
(`orientation=landscape; ratio=compress; size="16,10"`), o zamanki kararı
*structural-match* yerine *diverged*'a düşen bir A2 örneğiydi. compress x-ağ
simpleksi yolu sadıktı — her kısıt girdisi C ile eşleşiyordu (genişlik kısıtı değeri,
`containNodes` minlen'leri, 471/wt 1612 yardımcı kenar sayıları, `lrBalance` ve sıra
düzenlerinin hepsi özdeşti) *yalnızca* ölçücünün C'den 0.5–1.03 pt daha geniş
bildirdiği 9 düğümün yarım genişlikleri hariç. `ratio=compress`'in ağırlık-1000
paketlemesi, normalde gevşek olan soldan sağa ayrım kısıtlarını **bağlayıcı** hale
getirdi; böylece compress olmadan görünmez olan bu piksel altı genişlik hatası,
−3..−5 pt'lik bir iç x kayması olarak yüzeye çıktı. Bu kayma `Target<->TThread` düz
spline'ını bir düğüm kutusu duvarının 0.55 pt ötesine itti; yönlendirici onu fazladan
bir bezier parçasına büktü (C'nin 4'üne karşılık 7 nokta) — *yapısal* bir fark, dolayısıyla
*diverged*. 9 genişliği C'nin değerlerine zorlamak C'yi tam olarak yeniden üretti
(düğüm-x 53/76→0/76 sapma; spline 7→4 nokta); bu, **o eski fark için** artığın %100
yukarı akıştaki yazı tipi metrikleri olduğunu, compress ya da spline kodu olmadığını
doğruladı. Tam kanıt (görsel golden-ile-bizimki yan yana ve 4-ya-karşı-7 noktalı
spline farkı bindirmesiyle):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (düzyazı
yazımı: `…/nan-compress-xcoord.md`).

**Yazı tipi metriği ölçüm örneği (tarihsel — FreeType ile kestirim).**
Yerel Graphviz, gerçek bir metin yerleşimi eklentisiyle çalıştırıldığında (parite
taramasında kullanılan başsız kâhinle değil) metni FreeType/libgd glif ilerlemeleriyle
ölçer. Portun `EstimateTextMeasurer`'ı bir glif rasterleştiriciyi yinelemez. Çoğu
dizgede ikisi tam olarak uyuşur; bazılarında bir puntonun kesri kadar ayrışırlar.
Ölçülmüş örnek — Times-Roman 14 pt, `"/home/ek/work/src/lefty/lefty.c"` dizgesi
(31 karakter):

| | genişlik |
|---|---|
| yerel C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (kestirim) | 176.75 pt |
| fark | **+0.75 pt (+%0,43)** |

Aynı düğümün diğer etiket satırı `"93736-32246"` **özdeş** ölçüldü (ikisinde de
96.00 pt) — hata dizgeye bağlıdır ve düzgün bir ölçek çarpanı değil, glif başına
birikir. Bu FreeType-ile-kestirim boşluğu gerçektir ancak parite taramasının
ölçtüğü şey **değildir** (her iki taraf da `estimate` çalıştırır); yalnızca
@knowvah/dot-engine çıktısı bu tarama dışında gerçek yazı tipli bir C işlemesiyle
karşılaştırılsaydı önem taşırdı.

**Eski `proc3d` farkı üzerindeki aşağı akış etkisi (tarihsel).** Etiket genişliği
düğüm boyutunu, o da yerleşimi besler:

1. Daha geniş bir etiket → biraz daha geniş bir düğüm kutusu (bir *elips* düğüm için
   genişlik ayrıca √2 ile ölçeklenir; dolayısıyla +0.75 pt metin → +0.53 pt yarım
   genişlik).
2. Düğüm yarım genişlikleri, x koordinatı ağ simpleksinin soldan sağa ayrım
   kısıtlarını belirler; bu kısıtlar tamsayıya `ROUND()` edilir, dolayısıyla piksel
   altı bir genişlik değişikliği bir kısıtı *N*'den *N+1*'e itebilir.
3. Ağ simpleksi bu durumda farklı — ama eşit derecede en iyi — bir tamsayı x ataması
   seçer ve bazı düğüm x konumlarını 1–2 birim kaydırır.

Derlem dışı `proc3d.gv` için (`graphs/directed/proc3d.gv`, ~2620 pt, parite
taramasının üyesi değil) bu, x kapsamında **≤ 3.55 pt**'lik bir fark (**%0,13**)
üretti; aşağıda bindirilmiş olarak — **yeşil = yerel C `dot` (golden), kırmızı =
@knowvah/dot-engine (bizimki)**:

![proc3d golden ve bizimki bindirmesi: yeşil = C, kırmızı = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Yakınlaştırıldığında saçak neredeyse tamamen uzun dosya yolu oval etiketlerinde
görünüyordu:

![proc3d bindirmesi, geniş yol etiketi ovallerine yakınlaştırılmış: yeşil = C, kırmızı = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — yerel `dot` | Bizimki — @knowvah/dot-engine |
|---|---|
| ![C Graphviz ile işlenmiş proc3d](/img/proc3d-golden.svg) | ![@knowvah/dot-engine ile işlenmiş proc3d](/img/proc3d-ours.svg) |

Bağımsız yazım (kök neden, metrik başına sayılar, yeniden üretme komutu) kendi
sayfasındadır:
[**proc3d — kanonik A2 yazı tipi metriği farkı (tarihsel)**](/tr/divergences-proc3d-a2).
Bu sayfa, derlem dışı bir girdideki çözülmüş bir farkı anlatır; güncel derlem
`proc3d` varyantları uyumludur.

**Bunun o zaman neden kabul edildiği.** FreeType'ın glif başına ilerlemelerini her
yazı tipi ve dizgede bayt bayt eşleştirmek, metrik tablolarını, ipucu işlemeyi ve
yuvarlamayı yinelemeyi gerektirirdi — büyük, kırılgan ve yine de tam olması
garanti değil. Metin ölçücü ortak bir ilkel yapıdır: derlemdeki her etiket ondan
geçer; bu yüzden tek bir dizgeyi hedefleyen bir düzeltme, algılanamaz bir kazanç
için başkalarını gerileme riskine sokardı.
:::

### A3. Spline yönlendirmesinde `hypot` beraberlik çözümü (`dot`) — KAPATILDI {#a3-hypot-tie-break-in-spline-routing-dot}

**Durum (2026-10-12): kapatıldı.** Artık bu sınıf altında kabul edilen hiçbir derlem
kimliği yoktur; bölüm, mekanizmanın tarihsel belgesi olarak saklanır. Eski üyelerin
(`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) tümü yeni taramada **`conformant`**'tır
(`test/corpus/parity-probe.json`).

**Mekanizma ve onu kapatan şey.** Spline uydurucu (`Proutespline` -> `findMaxDev`,
`src/pathplan/route.ts`), uydurulmuş bir bezier'i en büyük sapmaya sahip iç rota
noktasında böler. Geometrik olarak simetrik bir kanalda aday sapmalar ~1 ULP
farklıdır; bu yüzden kazananı aritmetiğin son biti belirler. Porta indirgenemez bir
boşluk atfedilmişti (“Apple `hypot`'u hiçbir taşınabilir `hypot` ile eşleşmez”) ve
öteleme-eşdeğişkenli, toleranslı bir beraberlik çözümüyle telafi edilmişti. Bu atıf
çürütüldü: beraberliği C'nin *tam* aritmetiği belirler ve bu yeniden üretilebilir.
`cdf597bc` commit'i
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) onu taşıdı:
uzaklık için libm `hypot` (`route.c:448`), C'nin katı `>` karşılaştırması
(`route.c:139`) ve clang'ın bezier değerlendirmesinin `fp-contract` birleştirmesi
(`route.c:137-138`), `mkspline` determinantları (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) ve `B23` (494). Toleranslı beraberlik çözümü
kalktı; `241_0` düğümü C'nin yönlendirme çerçevesinde sabitlenmiştir, çünkü C
bu tür beraberliklerde öteleme-eşdeğişkenli değildir. Bu, `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` ve `graphs-decorate`'i kapattı. graphviz 16.1.1'de `2368` ilgisiz bir nedenle yeniden ayrıştı, yerelin `flat_reorder` değişikliği ([#158](#pending-16-1-1-ports)); değişiklik taşındığı için artık yine conformant.

`241_1` bir `hypot` beraberliği değildi: `87347711` ile kapatıldı
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C,
bir ana kenarı paylaşan her bitişik düz kenarı tek bir `make_flat_adj_edges`
çağrısında gruplar ve portları tüm grup boyunca sınar; bu yüzden portlu bir
kenarın portsuz kardeşi yardımcı graf üzerinden yönlendirilir. Port grubu port
varlığına göre ayırdı ve kardeşi `makeSimpleFlat` üzerinden yönlendirdi; onun
kırpması farklı bir `bezier_clip` noktasına düşer (54.28, yerel 54.46'ya karşı).

Her iki düzeltme de gerilemesiz taze derlem taramalarıyla doğrulandı
(günlük satırları “T5 land” ve “T6 land”,
`plans/plantuml-tracker-2/decision-journal.md`).

**Düzeltmeden önceki kanıt (tarihsel).** `2368` referans üyeydi.
`376->76` yayı, C'ye göre karşı köşeye bölünüyordu; bu yayın grafı ile düzeltme
öncesi C ve port yolları kayıt için saklanır.

::: details Graf tanımı (`2368.dot`)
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


### A4. Kâhin kabul edilmiş bozuk bir durumda (init_rank / pathplan ailesi) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **graphviz 16.1.2'den beri kâhin bu aile için hiçbir şey yazmaz.** `dot` artık
> yerleşim bir hata bildirdiğinde işlemeyi atlar; bu yüzden `1939`, `2470`,
> `2471` ve `2796` taramada kâhin hatasıdır, conformant veya diverged satırı
> değildir; `1435` etkilenmez. Port bunları aşağıda anlatıldığı gibi hâlâ işler.
> Bkz. [16.1.2 işleme atlama](#render-skip-16-1-2). Aşağıdaki metin, graphviz
> 16.1.1'e kadarki durumu anlatır.
>
> **`graphs-structs` artık üye değildir.** Bir yuvarlama hatası, kayıt portlu
> kenarının uç noktasını yönlendirme çokgeninin dışına koyuyordu. Yamalı referans
> bu noktayı graphviz!5265'ten ([U12](#u12)) beri kabul eder: kenarı yönlendirir
> ve port [#450](https://github.com/knowvah/dot-engine/issues/450)'den beri ona
> eşittir.
>
> **`1581` ve `2825` artık üye değildir.** Her birinde bir kümenin içinde ve
> kümeden sonra bildirilen bir rank set içinde bir düğüm vardır; bu, kümenin
> sıralarını bozuyordu. graphviz!5195 bu nedeni düzeltti ([U2](#u2)). Yamalı
> referans düzeltmeyi taşır ve port onu
> [#376](https://github.com/knowvah/dot-engine/issues/376)'dan beri izler: iki graf
> da hatasız yerleşir ve port yerel sürüme eşittir. Aşağıda onlar hakkında
> söylenenler o düzeltmeden önceki durumdur.

**Etkilenenler (graphviz 16.1 taraması):** `1435` (structural-match, bir spline
kontrol noktasında maxΔ 0.39; 15.x kâhinine karşı 503'tü — düşüş ikili aramayla
bulunmadı) ve `1581` (diverged: üst düzey çocuk sayısı 39'a karşı 22, maxΔ 0). Aile
üyeleri `1939` ve `2825` **uyumludur** ve kaydı yoktur; `2470` ve
`graphs-structs` 2026-07-11'de onlara katıldı (ikisi de ortho komşuluk
taşması/chancmpid, fmadd `polylineMidpoint` ve yarı-çift beraberlik yuvarlama
düzeltmeleri girdikten sonra uyumluya çöktü — port artık kâhinin kurtarma çıktısını,
özdeş kaybolan kenarlar dahil, tam olarak yeniden üretiyor); kabul kayıtları
emekli edildi. **`2796` ve `2471` graphviz 16.1'de onlara katıldı** (ikisi de taze
taramada `conformant`, kabul kayıtları emekli edildi): port ve 16.1 kâhini artık
`init_rank` kurtarma çıktısında, kaybolan kenarlar dahil, anlaşıyor. Neden ikili
arama ile ayrıştırılmadı (adaylar 16.1 dotgen portu `3cfbf55c` ve kaybolan kenar
tüketimi düzeltmesi `5b6b9bfc`'dir); aşağıdaki `init_rank` açıklaması sınıfın
mekanizması olarak saklanır ve iki kimlik parite taramasıyla uyumlu olarak sabitlenmiştir.

`1581` ve `2825`, kilitlenme kurtarma durumlarıydı (fix-element-count-bucket
görevi): yukarı akış testlerinin **yalnızca** dot'un çökmediğini doğruladığı
fuzzer/yozlaşmış girdiler (`test_1581`: ASan ihlali yok; `test_2825`:
`rebuild_vlists` -1 döndürdüğünde çökme yok). C dahili bir `Error:` ile karşılaşır
(`install_in_rank` / `rebuild_vlists: lead is null`) ve kurtarması yerleşim
içeriğini atar; port **özdeş rankset silme kararlarına** ulaşır (uyarı paritesi
doğrulandı: `mark_clusters`'ın “already in a rankset” uyarılarında aynı
düğüm/graf adları, cluster.c:317-320).

`2825` artık tamamen kapanmıştır. fix-2825-rebuild-vlists görevi (1581'den sonra)
boşluğu önce bir katman kapattı: port, C'nin *tam* dahili hata durumuna ulaşır —
mesaj sırası dahil bayt bayt özdeş stderr (`Error: rebuild_vlists: lead is null for
rank 1`, ardından önek taşımayan `agerr(AGPREV, ...)` devamı `concentrate=true may
not work correctly.`) — ve `dotLayoutPipeline`, `dot_position`'ın başarısızlığını
doğru biçimde yayarak `dot_splines`/`dotneato_postprocess`'i atlar; bu, C'nin
`dotLayout`'uyla eşleşir (`dot_position`'dan sonra `if (r != 0) return r;`,
dotinit.c:322-325). Bir devam çalışması (2. kısım) kalan işleme katmanı boşluğunu
kapattı: C'nin `emit_node`'u her düğümü `node_in_box(n, job->clip)` ile kapılar
(emit.c:1806-1809) ve bu iptal yolunda `job->clip` yozlaşmıştır, çünkü `GD_bb`,
atlanan `dot_position` kuyruğundaki `set_aspect` tarafından hiç ayarlanmamıştır —
böylece C *sıfır* düğüm yayar, yalnızca (yine yozlaşmış) küme çerçevelerini. Port
aynı `node_in_box` kapısını taşıdı (`src/gvc/device.ts:renderNode`, `job->clip`'in
tek sayfa eşdeğeri olarak `job.bb`/`job.pad` kullanarak) ve `g.info.bb` ayarlı
değilken canlı düğüm konumlarından makul bir bbox'ı yeniden hesaplamayı bıraktı
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` olduğu gibi; `init_gvc`'nin
`gvc->bb = GD_bb(g)` işlemini yansıtır, emit.c:3272) — her yerleşim motoru,
iptal olmayan her yolda `render()` çalışmadan önce `g.info.bb`'yi zaten kendisi
ayarlar; bu yüzden sağlıklı graflarda bayt bayt özdeştir ve çıktıyı yalnızca bu
iptal yolunda değiştirir. `2825` artık `conformant`'tır (4 öğeli çıktı, kâhinle
bayt bayt özdeş). Her iki kısmın tam mekanizma izi için bkz.
`.agent-notes/2825-rebuild-vlists-abort.md`. `1581` tutarsız duruma hiç ulaşmaz
(`rebuild_vlists` değil, *farklı* bir yukarı akış küme penceresi hatası); bu yüzden
hayatta kalan grafı tam olarak yerleştirdi; bu boşluk
[#376](https://github.com/knowvah/dot-engine/issues/376) ile kapandı. `1581`
üzerindeki kâhin çıktısı, yukarı akış tarafından tanımlanmış anlamı olmayan kurtarma
enkazıydı. Kanıt:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md).
Bu girdilerin her birinde bozuk olan, graphviz'in kendi ifadesiyle **C kâhinidir**:
`2471`, `1939` ve `1435` yukarı akışta
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
durumundadır (sorunlar
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), bkz.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); tek düzeltme girişimi
olan [taslak MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849)
birleştirilmemiş bir taslak olarak kalıyor (son düzenleme 2026-03-20).
`graphs-structs`, kararlı graphviz 15.0.0'ın doğru işlediği eski kayıt-yönlendirme
kaybı sınıfıydı (#102/#242/#274/#1323) — graphviz!5265'in ([U12](#u12)) düzelttiği
bir geliştirme derlemesi kâhin gerilemesi.

**C ne yapar.** `init_rank` üyelerinde (`2796`, `2471`, `1939`), yerel dot'un x
koordinatı yardımcı grafı, küme duvarı kısıt kenarları üzerinden yönlü bir döngü
kapatır; onun
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
işlevi her düğümü tarayamaz, `Error: trouble in init_rank` yazdırır ve yerleşim bu
kurtarma durumundan devam eder — `2471`/`2796`'da `Pshortestpath` üçgenleme enkazı ve
kaybolan kenarlarla sonlanır. `1435` ve `graphs-structs`'ta bozuk aşama pathplan'ın
kendisidir (kulak kırpma üçgenlemesi çıkmazları; kaybolan bir kayıt-portu kenarı).

**Girdiler doğrulandı, ardından sadık hale getirildi (yük taşıyan kısım bu).**
`verify-oracle-bug-family` görevi
([özet](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md)),
her iki tarafın ağ simpleksine beslediği kısıt grafını her aile üyesi için satır
satır dökümledi — ve portun bu ailedeki önceki “temiz” davranışının **dört gerçek
port kusurundan** geldiğini buldu; hepsi düzeltildi:

1. `flatEdges`, C'nin
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   çağrısını atlıyor, düz etiket vnode eklemesinden sonra küme sıra pencerelerini
   bayat bırakıyordu (bu tek başına portun `2471`'de C'nin 6 kenar kaybettiği
   yerde **9** kenar kaybetmesine yol açtı).
2. Aynı-`group` kenar cezası, aynı boş olmayan gruptaki uç noktalar yerine
   kendi kendine döngülerde tetikleniyordu
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS`, C'nin `_WIN32` değeri olan 100'ü kullanıyordu; kâhin platformu 1000
   kullanır
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Bir üçgenleme çıkmazı, C'nin uyar-ve-devam-et + düz çizgi geri dönüşü yerine
   `Pshortestpath`'i iptal ediyordu
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Düzeltmeden sonra ailenin NS kısıt dökümleri C ile **satır satır özdeştir**
(`2471`'de 253 rank2 çağrısı; `1939`/`1435`/`graphs-structs`'ta tüm çağrılar) ve
port, kabul edilmiş bozuk kurtarma boyunca C'yi izler: aynı kaybolan kenarlar
(2796'da `3->16`; 2471'de özdeş 6), aynı öğe ağaçları. `1939` tamamen uyumlu oldu.
Kalan sayısal farklar (ve 1435'in farklı pathplan enkazı), proje politikasının
bilerek peşine düşmediği kurtarma durumunun *içindeki* davranıştır.

**`2723` (segfault; sabitlendi, peşine düşülmedi).** Yerel `dot`,
`tests/2723.dot` üzerinde (yönsüz, `rank=same` grupları, etiketli kenarlar)
segfault verir (çıkış 139); dolayısıyla C'nin eşleştirilecek çıktısı yoktur.
Yukarı akış [sorun #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) açıktır
ve `tests/test_regression.py:test_2723` `xfail`'dir. Port `InternalError` fırlatır
(`INTERNAL_ERROR`, `src/layout/dot/flat.ts:flatLabelYpos` kaynaklı, `rank[r-1]`'in
tanımsız olduğu bir `TypeError` nedeniyle). Doğru bir kâhin olmadığından dürüst
başarısızlık geçerli kalır ve port değiştirilmez; `src/layout/dot/flat-2723.test.ts`
bunu sabitler. Yukarı akış sorunu düzeltirse o testi güncelleyin.

**Politika notu.** Önceki A4 duruşu (“port, sorunun beklentilerini karşılıyor;
yinelemeyin”), portun döngüsüz yardımcı grafının zararsız yerel bir varyanttan
geldiği inancına dayanıyordu. Öyle değildi — `2471`'i açıkça yanlış yerleştiren
kusur (1)'den geliyordu. C kaynağına sadakat kazandı: port artık C'nin kabul edilmiş
bozuk sonuçlarını, doğrulanmış özdeş girdilerden yeniden üretir ve buradaki her kayıt,
**yukarı akış ilgili sorunu düzelttiğinde yeniden ölçülmelidir** (kâhin çıktısı
değişecek; bu kimliklerin o yükseltmede gerileme olarak yanmasını bekleyin — bu
tasarım gereğidir, çürüme değil).

**Kanıt.** Kimlik başına karşılaştırma sayfaları (yan yana işlemeler + kanıt
kayıtları):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(düzeltme öncesi taban çizgisi
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)
içinde saklanır). Teşhis çıktıları: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Geçersiz girdi baytları (kodlama temsili) {#a5-invalid-input-bytes-encoding-representation}

**Etkilenenler:** #207'den beri taramada hiçbiri. `1367` tek kayıttı (diverged,
maxΔ 0, bir yapısal fark); artık **conformant**'tır ve kabulü emekli edilmiştir.
A5 altında kalan, dize API'sinin kendi sınırı ve aşağısındaki iki paragraftır.

**Ne farklıydı.** `1367`, bir düğüm adının içinde çıplak bir UTF-8 devam baytı
(`0x80`) içerir. C, çıplak devam baytlarını 0x80–0xBF “kendilerini temsil eden
geçerli karakterler” olarak ele alır (`lib/common/utils.c:htmlEntityUTF8`, uyarı
yok) ve düğüm adı `<title>` metni karakter kümesi dönüştürmesini tamamen atlar
(`agnameof` baytları doğrudan `gvputs_xml`'e akar). Bu nedenle kâhin SVG'si ham
baytı içerir ve bildirilen kodlamasına rağmen **geçerli UTF-8 değildir**. Derlem
düzeneği böyle bir dosyayı eskiden Latin-1 olarak çözüyordu (`0x80 → U+0080`); bu
yüzden port iyi biçimlendirilmiş UTF-8 yayıyordu (`\xc2\x80`).

**Nasıl kapatıldı.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md),
porta C'nin bayt modelini verir. `parse`, dosyanın baytlarını bir `Uint8Array`
olarak alır; düzgün biçimlendirilmiş hiçbir UTF-8 dizisinin parçası olmayan bir
bayt, tek bir eşleşmemiş düşük vekil (U+DC00 + bayt) olarak taşınır, bir bayt
olarak ölçülür ve `encodeBytes` tarafından o bayt olarak geri yazılır. Derlem
işçileri artık bayt okuyup yazdığı için aynı değişiklik ailenin geri kalanını da
kapattı: `1472` (etiket genişlikleri, xdot `T` bayt sayısı, iki Latin-1 geri dönüş
uyarısı; `-Tdot` ve `-Txdot` üzerinde yerel sürüme bayt bayt eşit), yedi motordaki
`graphs-b56` `plain` satırları ile `share-Latin1` ve `windows-Latin1` `json`
satırları.

**Bir dize hâlâ neyi yapamaz.** `renderSvg`, `tryRenderSvg` ve `renderSvgAsync`
bir dize alır; `parse(string)` de öyle. Bir dizenin “`0x80` baytı” demenin bir yolu
yoktur: U+0080, geçerli iki baytlık `C2 80` dizisidir ve port da onu öyle ölçer ve
yazar. Geçerli UTF-8 olmayan bir dosya için yerel sürümün sonucunu isteyen bir
çağıran, `parse` işlevine baytları verir. Bu, API'nin sözleşmesidir; hiçbir derlem
satırında bir fark değildir. Diğer artık durumlar ADR-0005'te listelenir:
`charset=latin1` bayt girdisinde düzgün biçimlendirilmiş çok baytlı bir dizi (C
onu bayt bayt dönüştürür, port karakteri korur) ve geçersiz bayt içeren HTML
benzeri etiketler.

**HTML `SIDES` uyarıları bir baytı karakter olarak gösterir.** `sidesfn`
(`lib/common/htmllex.c`), değerin `l`, `t`, `r` veya `b` olmayan her baytı için bir
kez uyarır. Baytı `%c` ile, işaretli `char` değerini ise `%d` ile yazdırır. ASCII
olmayan bir harf için (`é`, `0xC3 0xA9`'dur) yerel sürüm iki tek başına bayt yazar,
dolayısıyla onun stderr çıktısı da geçerli UTF-8 değildir. Port aynı iki uyarıyı
aynı sayılarla yazdırır (`-61`, `-87`). Uyarıları JS dizgeleri olduğundan, her baytı
o Latin-1 kod noktasına sahip karakter olarak gösterir (`Ã`, `©`). #207 bunu olduğu
gibi bıraktı (kapsamı dışındaydı).

**Etiketlerdeki bazı sayısal karakter başvuruları karakterlerini korur.**
`htmlEntityUTF8` (`lib/common/utils.c`), bir başvurunun değerini kendisi bir ila üç
bayt olarak yazar. `&#127;`, `&#2047;`, bir vekil (`&#55296;` ile `&#57343;` arası)
ve `0xFFFF` üzerindeki her değer için (`&#128512;` `FF 98 80` verir) bu baytlar
geçerli UTF-8 değildir ve yerel sürüm bunları olduğu gibi yazar. Port, başvurunun
adlandırdığı karakteri yazar (vekil için U+FFFD). Metin genişliği bayt başına
tahmin edildiğinden etiketin genişliği de farklı olabilir. HTML etiketleri
etkilenmez: expat başvurularını geçerli UTF-8'e çözer. Bayt modeli artık yerel
sürümün baytlarını tutabilirdi, ancak bunları yazmak dize girdisinin çıktısını
değiştirirdi; #207 kararı bunu dışlamıştır. Soru
[#339](https://github.com/knowvah/dot-engine/issues/339) altındadır.

**`charset=latin1` altında ham bir DEL tek baytını korur.** `latin1ToUTF8`
(`lib/common/utils.c`), bir değeri yalnızca `0x7F` altındaysa tek bayt olarak
yazar; bu yüzden `charset=latin1` bir grafta yerel sürüm `7F` baytını `C1 BF`
olarak yazar ve bu geçerli UTF-8 değildir. Port, `&#127;` için yaptığı gibi, hem
dize hem bayt girdisinde U+007F'yi korur; aynı sorudur, #339.

**Kanıt.** `1367` için #207 öncesi durum:
[karşılaştırma sayfası](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(yan yana işleme + kanıt kaydı). Kapanış için:
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
içindeki erişim satırı tablosu ve `src/common/html-entities.bytes.test.ts`
tarafından yeniden oynatılan 45 kâhin sınaması.

---

### A6. Yozlaşmış girdide `unsigned int` tuval taşması {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Etkilenenler:** yok. sfdp `2556` (bir NaN yerleşimi) [#208](https://github.com/knowvah/dot-engine/issues/208)'den beri yerele eşittir; [A6b](#a6b-degenerate-nan-layout) kaydına bakın. `1314`
— saçma yazı tipi boyutu (`fontsize="991836031967s8"`) çizimi ~2.75e11 pt'ye
şişiren fuzzer kaynaklı bir girdi — graphviz 16.1'de **conformant**'tır ve kabulü
emekli edilmiştir: port artık sayfa boyutunu yerel `ROUND` dönüşümünün yaptığı gibi
daraltır (`47f3165d`) ve sayfa kırpmasını `setup_page` sırasıyla kurar
(`da6c4a53`). Aşağıdaki mekanizma paragrafları özgün farkı anlatır.

**Ne olur.** C, `job->width` / `job->height` değerlerini **`unsigned int`** olarak
saklar (`gvcjob.h:327-328`). Devasa punto boyutunun `ROUND(...)` işlemi
(`emit.c:1249-1250`) 32 biti aşar ve mod 2³² etrafında sarar; SVG arka ucu bunu
**işaretli** bir `%d` ile yazar (`gvrender_core_svg.c:258-259`) — bu yüzden C
`height="-425618343"` yazdırır. Port matematiksel olarak tutarlı (sarılmamış) değeri
korur. Diğer her değer — düğüm elips `cx/cy/rx/ry`, kök `translate`, çokgen, metin
`font-size` — bayt bayt özdeştir; yalnızca üst düzey `<svg>` width/height farklıdır.

**Neden peşine düşmüyoruz.** C'nin 32 bit tamsayı taşmasını yinelemek, port etmeye
değer bir yerleşim davranışı değildir ve girdi yozlaşmıştır. Yukarı akış taşmayı
düzeltirse (örn. alanı genişletir ya da boyutu kıstırırsa) yeniden değerlendirin.

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Yozlaşmış NaN yerleşimi (`sfdp`, patolojik `repulsiveforce`) — KAPATILDI {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Durum (2026-11-30): kapatıldı.** `2556`,
[#208](https://github.com/knowvah/dot-engine/issues/208)'den beri `plain`,
`plain-ext`, `dot`, `xdot`, `svg` ve `json` çıktılarında yerele eşittir ve kabulü
emekli edilmiştir. Bölüm tarihsel belge olarak saklanır.

**Sınıf.** `repulsiveforce=100` (⇒ itici kuvvet `pow(dist, 101)` kullanır),
yay-elektrik çözücüsünü **her iki motorda da NaN**'a sürükler. Yerel kâhinin
kendisi tüm düğüm ve kenar konumlarını `nan` ve yozlaşmış bir sınırlayıcı kutu
olarak yayar. Farklı olan yalnızca her tarafın bu yerleşimi nasıl yazdığıydı.

**Mekanizma.** Bu bölüm eskiden C'nin `NaN`'ı `int`'e yuvarladığını söylüyordu. Bu
yanlıştı. `compute_bb` kutusunu `{INT_MAX, INT_MAX}` / `{-INT_MAX, -INT_MAX}`
değerinden başlatır (`lib/common/utils.c:596-597`) ve `fmin` / `fmax` ile büyütür
(`expandbp` ve `expandbbf`, `lib/common/geomprocs.h:45-66`); bunlar biri NaN
olduğunda diğer işleneni döndürür. Hiçbir düğüm kutusu ve hiçbir spline noktası
kutuya girmez, bu yüzden kutu başlangıç değerlerini korur ve sol alt köşe kadar
öteleme `bb="0,0,-4.295e+09,-4.295e+09"` verir. Port ±Infinity'den başlıyor,
kutuyu `Math.min` / `Math.max` ile büyütüyordu (bunlar NaN döndürür) ve sıfır
kutuya geri düşüyordu.

**Kapatıldı ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Portun
iki `compute_bb` kopyası C'nin başlangıç değerlerini ve `fmin` / `fmax`'ı
kullanır, etiketler için `addLabelBB`'nin yaptığı gibi karşılaştırır
(`src/common/compute-bb.ts`); `plain`, `nan`, `inf` ve `-0`'ı C'nin `%.5g`'sinin
yaptığı gibi yazdırır (`lib/common/output.c:71`). Bu bölümün listelediği kenar
çizim işlemleri #208 başladığında artık farklı değildi: `xdot` yalnızca `bb`'de ve
arka plan çokgeninde farklıydı. Aynı değişiklik, bir terimin iki düğümü
çakıştığında neato `mode=sgd` için yerelin NaN yerleşimini verir
(`lib/neatogen/sgd.c:223-225` sıfır testi içermez; port terimi eskiden atlıyordu).
Böyle bir yerleşimde bir fark açık duruyor ve kabul edilmiş değil: etiketli bir
kenarın her noktası NaN olduğunda yerel sürüm `polylineMidpoint`
(`lib/common/splines.c:1224`) içinde abort ile sonlanır, port ise çıktı döndürür
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Bunu erişilebilir kılan port düzeltmeleri (savuşturulmadı — gerçek hatalar).**
Bunlardan önce port yozlaşmış duruma ulaşamıyordu bile: (1) `armPow`
(`src/common/arm-pow.ts`) hızlı yol dışındaki her argümanda hata fırlatıyordu; artık
ARM `pow.c`'nin tam özel durum dalını taşıyor, böylece `pow(NaN, y) = NaN` olur
(libm gibi). (2) `bezierClip` (`src/common/splines-geom.ts`), yakınsama sınaması
C'nin `while (ABS > .5)` koşulunun saf olumsuzlaması olduğundan NaN kontrol
noktalarında sonsuza dek döndü (sonlu değerler için denk, NaN için değil); artık C'yi
tam olarak yansıtıyor ve NaN'da sonlanıyor. İkisi de C'ye sadıktır ve yalnızca NaN
girdilerini etkiler.

---

### A7. `round()` kutu duvarı yuvarlama sınırı (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Etkilenenler:** `graphs-honda-tokoro` ve (2026-07-28'de eklendi, 905 öğelik evrene
yeni) `graphs/directed/` kardeşi `tree-graphs-directed-honda-tokoro` (ikisi de
structural-match, tek kenarda `n012->n011` maxΔ ≈ 1 pt). Kardeş yalnızca
`samearrowhead` öznitelikleriyle farklıdır; bunlar bu çiftin yönlendirmesine
dokunmaz — `n012->n011` geometrisi hem port hem kâhin tarafında kabul edilen
kimlikle bayt bayt özdeştir; dolayısıyla aşağıdaki mekanizma birebir geçerlidir.

**Ne farklı.** `maximal_bbox`'ın baş koridoru kutu duvarı, iki `n012->n011`
paralelinin paylaşılan `samehead` portu için C'de iç x=90'a, portta ise x=89'a
oturur. Paylaşılan port yapısı (`buildSharedPort`) ve paralel gruplama ikisi de C'ye
bayt bayt uyumludur; 1 px'lik boşluk tamamen bir `round()` yuvarlama sınırı
artefaktıdır — yukarı akıştaki ~1e-14 kayan nokta gürültüsü, tam bir `.5` sınırında
duran bir değeri komşu tamsayıya iter. Portun `maximal_bbox` formülü C'ninkini zaten
tam olarak yansıtır.

**Neden peşine düşmüyoruz.** `round()`, derlemdeki her yönlendirilen kenarın geçtiği
bir ilkel yapıdır; sınır davranışını bu tek duruma uydurmak için kurcalamak, 2
kenardaki 1 px için derlem genelinde bir gerileme riskidir — `bbox-class-control-hull-vs-curve`
içinde belirtilen kontrol gövdesi yuvarlamasıyla aynı ortak ilkel yapı kısıtı. Tam
teşhis: `.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA yuvarlaması ile katı IEEE (`dot`) — KAPATILDI {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Durum (2026-10-12): kapatıldı.** Artık bu sınıf altında kabul edilen hiçbir derlem
kimliği yoktur; bölüm tarihsel belge olarak saklanır. Bilinen her iki örnek de
**`conformant`**'tır: `2620` (2026-07-11) ve `2646` (2026-10-12).

**Her noktada karara bağlandı (2026-12-13, #336).** Kâhinin kendi derleyici çıktısı,
clang'ın birleştirdiği her çarp-topla işlemini listeler. Portun sahip olduğu bir C
işlevindeki her biri için bir kayıt (`plans/issue-336-fma-contraction/harness/ledger/`)
portun ne yaptığını belirtir: onu `fma()` (`src/common/fma.ts`) ile birleştirir, çarpım
kesin olduğu için düz bırakır ya da kâhinin vektörel ana döngüsü birleştirmediği yerde
birleştirmeden bırakır. `fmin`/`fmax` çağrıları `src/common/libm-fminmax.ts` üzerinden
geçer. `poly_init`, #336'dan önce zaten birleştirilmişti. Aşağıdakiler geçmiş kaydıdır.

**Sınıf.** clang arm64, kâhin ikilisini `-ffp-contract=on` ile derler ve seçili
çarp-topla dizilerini tek FMA komutlarında birleştirir; port ise katı IEEE-754
yuvarlaması yapan V8 üzerinde çalışır. Bit düzeyinde özdeş
girdilerde ikisi, derleyicinin birleştirmeyi seçtiği ifadede 1-2 ULP farklılaşır.
İki örnek biliniyordu: iki farklı yerde, iki farklı yükseltme mekanizmasıyla:

- **2646** — ULP, `Proutespline`'ın `points2coeff`/`solve3` kübik çözümünün içinde
  doğdu ve bir spline uydurucu kök sayısını doğrudan çevirdi.
- **2620** — ULP, `poly_init`'in çokgen köşe kapsamı döngüsünde (düğüm boyutlandırma)
  doğdu ve `ortho`'nun sadık, relax başına tamsayı kırpmasıyla aşağı akışta
  eşit maliyetli bir labirent koridoru beraberliği çevrilmesine yükseltildi.

**Kapatıldı: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Üç smode uzun kenar bacağı (`edge2575`, `edge3905`,
`edge15467`) paralel teğetli bir bariyer duvarında biter; bu yüzden
`splinefits` kesişim kübiğinin neredeyse çift kökü vardır. `points2coeff` bu kübiği
yıkıcı sadeleşme yoluyla kurar; kâhin `route.c:397-398` ve `solvers.c:43`'ü
birleştirir, dolayısıyla katı IEEE'li port farklı bir `solve3` kök sayısı, sahte bir
kesişim ve fazladan bir `a` yarılaması elde etti (maxΔ 42.09). Bunun indirgenemez
olduğu yönündeki önceki sonuç (“tüm spline uydurucuda yazılımsal FMA öykünmesi”,
kısmi düzeltme çürütülmüştü) çürütüldü: birleştirme noktaları sonlu ve sayılabilirdir.
Port artık `points2coeff` (`route.c:397-398`), `splineintersectsline` (371-372, 374,
360-361, 383-384), `solve3` (`solvers.c:41, 43, 46`) ve satır içi `solve2`'sindeki
(80, 85) her birleştirmeyi yansıtır; `solve3`/`solve2`/`solve1` C'nin biçimine yeniden
taşındı. `2646`'nın yakalanan 42 432 `Proutespline` çağrısının tümü kâhinle bit
düzeyinde özdeştir (günlük satırı “T7 land”). Özgün teşhis (mekanizma için hâlâ geçerli):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Etkilenenler (tarihsel):** `2620` (eskiden structural-match, maxΔ 585; 24 kenar
yolunda ve 22 ok ucunda 423 fark). **2026-07-11'de uyumluya çöktü**: sadık `sgraph`
komşuluk tamponu taşması + `chancmpid` çift yönlü kapsama portu
(bkz. `.agent-notes/ortho-maze-circo-rca.md`) farkı ortadan kaldırdı; kabul kaydı
emekli edildi ve bu bölüm A8 sınıfının belgesi olarak saklanıyor.

**Ne farklı.** `ortho` (`splines=ortho`) ardışık düzeni, özdeş girdiler verildiğinde
C ile bayt bayt uyumludur — C'nin tam labirent girdisini (koordinatlar,
`xsize`/`ysize`) portun ortho aşamasına enjekte ederek kanıtlandı: 378/378
yönlendirilmiş segment bayt bayt özdeş çıkar; yani `src/ortho` içinde hiçbir şey
kusurlu değildir. Asıl fark, labirent *girdisindeki* 1-2 ULP'dir: düğüm `ysize`
(ve sıra içi birikimle `ND_coord.y`), C'nin `poly_init` çokgen köşe kapsamı
döngüsünde (`shapes.c`) hesaplanır; `-ffp-contract=on` altında `R.x +=
sidelength*cosx` ifadesi, portun katı IEEE aritmetiğinden ~1 ULP büyük bir FMA'da
birleştirilir (her iki taraf da aritmetik olarak özdeş ifadeyi uygular). `2620`'nin
173 kesirli genişlikli çokgen düğümü vardır; hepsinde C ≥ port, 1-2 ULP. Bu ULP,
`ortho`'nun Dijkstra gevşetmesi tarafından — ortaya çıkarılmayıp — yükseltilir;
bu gevşetme, ham hücre kapsamlarından türetilen ağırlıklar üzerinde (`maze.c:257`)
çalışan mesafesini adım başına sadakatle kırpar (`sgraph.c:165`, portta
`Math.trunc` olarak yansıtılır). ULP kaymış geometri, 4 yönlendirilmiş kenar için
(yollar + ok uçları) eşit maliyetli bir koridor beraberliğini çevirir; kalan farklar
bu 4 çevirmeden kaynaklanan ±1 iz yeniden numaralandırma etkileridir.

**O zaman neden kabul edilmişti (kontrollü bir deneyle gösterildi; geçmiş kaydı).**
Yalnızca `-ffp-contract`'ı değiştiren bağımsız bir C düzeneği, ayrışan altıgen
köşesinde her iki tarafı da yeniden üretti: `-ffp-contract=on` →
`310.29250168188713` (kâhinle eşleşir), `-ffp-contract=off` →
`310.29250168188707` (portla eşleşir); ayrışan işlem `i=3` köşesine yalıtıldı
(`R.x=-0.50000000000000011` birleşik, `-0.5` birleşmemiş). İkinci bir girdi enjeksiyonu
deneyi (tek değişken: ortho girdi değerleri) yükselticiyi doğruladı: portun kendi
`orthoEdges` işlevine C'nin tam `coord`/`xsize`/`ysize` değerlerini beslemek 4
koridor ayrışmasının hepsini 0'a indirir — ortho kodunda kusur yok, yalnızca (C'nin
kendi labirent maliyeti yönlendirmesi gibi) girdisindeki 1-2 ULP kaymaya duyarlı.
O zaman bu, derlenmiş bir artefakt olarak kabul edilmişti; artık port bunu da
birleştiriyor.
Tam teşhis:
`plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Öykünülen istisna (kabul edilmedi): `visibility.c:area2`.** Bir birleştirme
noktası kabul edilmek yerine bit bit YENİDEN ÜRETİLİR: pathplan'ın `area2` işlevi
`fnmul`+`fmadd` olarak derlenir (tam ilk çarpım − yuvarlanmış ikinci); bu yüzden
işareti, doğru parçası üzerindeki her nokta için 0 değildir, parçanın bir uç
noktasına bit düzeyinde eşit bir sorgu noktası için bile.
`src/pathplan/visibility.ts` aynı çarpımı birleştirir ve işareti
`src/pathplan/triang.ts:area2Sign` alır: düz ile birleşik işaretlerin
kanıtlanabilir biçimde uyuştuğu yerde düz fark, sıfıra yakın durumlarda ise
birleşik değer karar verir. graphviz!5265'e ([U12](#u12)) kadar işlev
`triang.c:ccw` idi ve bu işaret bir uç noktayı her üçgenin dışına koyduğunda
(“destination point not in any triangle”) `Pshortestpath` başarısız oluyordu:
`makeMultiSpline` bu durumda her birleşik 2-döngü için düz yönlendirmeye geri
dönüyordu. [#450](https://github.com/knowvah/dot-engine/issues/450)'den beri 1e-6'dan
az dışarıda kalan bir uç nokta, her iki tarafta da en yakın üçgeni alır.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm trigonometri 1-ULP → CDT eşdairesel beraberlik çevrilmesi (`circo`/`twopi` çoklu spline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Sınıf.** V8'in `Math.sin`/`Math.cos` işlevleri, Apple libm'in `sin`/`cos`'uyla bit
düzeyinde özdeş değildir (kanıtlandı: sekiz elips engeli köşe açısından biri olan
`2π·4.5/8`'de 1-ULP uyuşmazlık). V8'in trigonometri yuvarlaması CPU'ya ve Node sürümüne de bağlıdır: bu açıda arm64 üzerinde Node 22–26 1 ULP kaymış değeri döndürür, x64 üzerinde Node 26 ve arm64 üzerinde Node 20 ise doğru yuvarlanmış değeri döndürür. Bu defterdeki yürüyüşler ve RCA'lar kâhinin macOS arm64 ana makinesinde onunla yan yana çalıştırıldı. `makeObstacle`'ın çevrel 8-gen köşeleri bu ULP'yi
devralır; bu yüzden üçgen yönlendiricisinin girdi koordinatları kâhininkinden ≤6e-14
farklıdır. Simetrik yerleşimler (bir sıra/halka üzerinde eşit boyutlu düğümler),
yönlendiricinin dörtgenlerini gerçek aritmetikte **tam eşdairesel** yapar; bu yüzden
tam iç çember yüklemi bir bıçak sırtında durur: girdi ULP'si işaretini çevirir,
kısıtlı-Delaunay köşegeni çevrilir ve kâhinde `Pshortestpath`'te başarısız olan
koridor çokgeni (“destination point not in any triangle” → düz spline geri dönüşü)
portta başarılı olur (veya tersi). Ortaya çıkan spline'lar ~0.2–0.5pt farklıdır. graphviz!5265'ten
([U12](#u12)) beri bir koridor, yuvarlama bir köşeyi dışarı koyduğu için artık
başarısız olmaz; dolayısıyla sınıfın bu etkisi ortadan kalkmıştır; çevrilmiş bir
köşegen yine de başka bir koridor seçebilir.
(artık kapatılmış) **A3**/**A8**'in kardeşi: C kaynak anlambiliminin altında indirgenemez bir kayan nokta
taşınabilirliği kısıtı — eşleştirmek, JS'de Apple libm'in tam `sin`/`cos`
yuvarlamasını yeniden üretmeyi gerektirirdi.

**16.1 yeniden tabanlaması.** Çoklu spline koridor geometrisinde clang'ın FMA
birleştirmesi eksikti (elips köşesi radikandı, `mkCtrlPts`, `DIST` = sqrt(fmadd),
`line_intersect` iç çarpımı); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) onu yansıttı. Bu sınıfın aşağıdaki eşdairesel
beraberliğe atfettiği twopi ve neato `241_0` **conformant**'a döndü (kabuller
emekli edildi) ve sfdp `42`'nin hiç beraberliği olmadığı ortaya çıktı (A1
sürüklenmesidir, bkz. [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp `241_0` ise
sonradan, üçgenlemede portun ikinci bir düzeltmesinden sonra (bir kenar takasından sonra yüz
köşe sırası; bkz. aşağıdaki fdp paragrafı) **conformant**'a döndü. circo `241_0`, `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon` ile **conformant**'a döndü: arm64'te V8'in `Math.sin(9π/8)` değeri doğru
yuvarlanmış libm değerinden 1 ULP uzaktır; bu, her elips engelinin bir köşesini kaydırıp
koridoru çeviriyordu (kabul emekli edildi). Port artık dokuz köşe değerinin hepsini ana makine libm tablosundan okur; bu yüzden sonuç artık çalışma zamanının `Math.sin` değerine bağlı değildir. sfdp `241_0` aynı görev tarafından yeniden
teşhis edildi ve artık A1'dir (bkz. aşağıdaki sfdp paragrafı).

**Etkilenenler:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi, her
birinde 1–2 kenar etiketi konum farkı — libm 1-ULP'si `poly_init`'in birim köşe
trigonometrisinde (`hypot`/`atan2`/`sin`) doğar, bir düğümün hesaplanan yüksekliğini
kâhinin tam oturduğu asgari boyut kıskacının bir ULP ötesine koyar ve xlabel R-ağacı
yüklemesindeki `floor()` üzerinden tek bir etiket adayı çevrilmesine basamaklanır.
Doğru yuvarlanmış hypot düzeltmesi denendi ve ÇÜRÜTÜLDÜ: `2343`'ü düzeltti ama
sekizgen boyutlandırması, kâhinin değerinin doğru yuvarlanmış değer OLMADIĞI aynı
çağrıdan geçen `2168_3`'ü geriletti — kâhinle ikisinde de eşleşen belirlenimci bir
hypot politikası yoktur).
`2168_1` aslında bu sınıftaydı ama port kâhinin fp-birleştirilmiş `ccw`'sine
öyününce (pathplan `triang.ts`) uyumlu oldu: koridor başarısızlığı, portun artık bit
bit yeniden ürettiği FMA'lı `pointintri` köşe-uç noktası reddiyle belirlenir; bu
yüzden CDT köşegeni ULP beraberliği orada artık yüzeye çıkmaz.
graphviz!5265'ten ([U12](#u12)) beri koridor hiçbir tarafta başarısız olmaz ve
`2168_1`, neato, circo, fdp ve sfdp üzerinde yerel sürüme eşittir.

**Neden kabul edildi (indirgenemezlik kontrollü bir deneyle kanıtlandı).** CDT'nin
kendisi aklanmıştır: portun `mkSurface`'i GTS 0.7.6'nın artımlı eklemesinin sadık bir
portudur (`cdt.c`: 1→3 bölme + özyinelemeli `swap_if_in_circle`, kısıt kenarları
önceden oluşturulmuş ve değiştirilemez, `remove_intersected_*` +
`triangulate_polygon` kısıt uygulaması) ve **gerçek GTS kitaplığına** bağlanan ve
portun bit düzeyinde tam yönlendirici girdileriyle beslenen bağımsız bir C düzeneği,
portun üçgenlemesini yüz yüze yeniden üretir (2168_1: 22/22; 241_0: 185/185). İç
çember determinantının iki girdi kümesinde tam rasyonel değerlendirmesi işaret
çevrilmesini doğrular (portun girdileriyle +1, kâhininkilerle −1). Kalan değişken —
1-ULP trigonometri farkı — `Math.sin`/`sin` bit desenlerini doğrudan karşılaştırarak
yalıtıldı.

**Motor hattı kabulü (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> twopi/circo **xdot motor hatları**
(`parity-twopi.json` / `parity-circo.json`, yerel `dot -K <engine>
-Txdot` kâhini, `test/corpus/engine-walk.ts`, ±0.01'de anlamsal çizim işlemi
karşılaştırması — bkz. `test/golden/compare-xdot.ts`) bu aynı mekanizmayı yukarıda
anılan dot motoru SVG taramasından bağımsız olarak ortaya çıkarır: twopi `2239`
(1 çizim işlemi farkı — `_ldraw_` kenar etiketi metin konumu çevrilmesi; `floor()`
xlabel R-ağacı zinciri üzerinden basamaklanan aynı `poly_init` birim köşe trigonometri
ULP'si; bu girdi altında başlangıçta kabul edilen `2343`, `share-b29` ve `windows-b29`,
2026-07-11'de `polylineMidpoint` içindeki sadık fmadd birleştirmesiyle *düzeltildi* —
aşağıdaki b29 ailesi paragrafına bakın) ve circo `241_0` (41 çizim işlemi farkı,
`1->2` kenarının yönlendirilmiş bezier'inde Δ≈0.2pt — aynı CDT köşegeni koridor
çevrilmesi; karar günlüğü, 2026-07-10 “CDT rewritten as faithful GTS port; 2168_3
outline-ring obstacle; 56/osage bb clobber; A9 filed” kaydı; **2026-10-23'te emekli edildi** — port, engelin 8 genine ana makine
libm'inin `cos`/`sin` değerini aldığından beri conformant, bkz. yukarıdaki 16.1
yeniden tabanlaması). Motor hattı düzeyinde
`test/corpus/accepted-divergences-engines.json` aracılığıyla kabul edilir;
`parity-report.ts` bunu `PARITY-twopi.md`/`PARITY-circo.md` ile birleştirir —
`accepted.ts`'in dot hattı `PARITY-dot.md` için yaptığı birleştirmenin aynısı.

**circo `2475_2` ve `2095_1` — eşdairesel closestNode hypot beraberliği
(düzeltildi).** Bu 10762 düğümlü grafın 28 düğümlü bir bileşeninde circo'nun
`getRotation`'ı (`circpos.c:73-92`), alt bloğun dönüşünü belirlemek için `hypot`
ile yerleşim başlangıcına en yakın blok düğümünü seçer. İki eşdairesel düğüm
fiilen eşit uzaklıktadır; V8'in doğru yuvarlanmış `Math.hypot`'u ve Apple
libm'in `hypot`'u bu uzaklığı 2 ULP farkla yuvarlar; bu da katı `<` işaretini
çevirir, farklı bir düğüm seçer ve alt bloğu ~20° döndürür/yansıtır (18 düğüm
kayar, azami 296.7pt; diğer 10744 düğüm, blok ağacı, daire sırası ve her
`centerAngle` bit düzeyinde özdeştir). `2095_1` aynı beraberliğe takılıyordu
(2197 çizim işlemi farkı, üç rijit blok dönmesi). İkisi de 2026-10-16'ya kadar
kabul edilmişti; o tarihte en yakın düğüm araması, porttaki Apple `hypot`
işlevinin bit düzeyinde birebir modeline (`src/common/libm-hypot.ts`) geçti ve
artık ikisi de uyumlu. Bağımsız yeniden üretim:
`.agent-notes/circo-2475-590-repro.dot`; tam kök neden analizi:
`.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — xlabel R-ağacı tarafından yükseltilen radyal koordinat ULP'si.**
(graphviz 16.1.2'den beri geçmiş: `2470`, [işleme atlama](#render-skip-16-1-2) ile
her motor taramasından çıktı ve kayıt girdileri kaldırıldı.
Yerel `twopi` onu hâlâ işler.)
2470, HTML `<table>` kenar etiketleri neredeyse çakışık radyal çapalarda toplanan
140 kenarlı bir graftır. neato ailesinde kenar etiketleri, Hilbert sıralı bir R-ağacı
üzerinden en az çakışan aday köşeyi seçen açgözlü xlabel yerleştiricisi
(`label/xlabels.c`) tarafından dış etiketler olarak yerleştirilir. Portun
spline'ları ve düğüm koordinatları kâhinle yayım hassasiyetinde eşleşir (1e-7'de
bile sıfır spline/düğüm/bbox farkı), ancak bir düğümün radyal `ND_coord.y` değeri
~2 ULP farklıdır (Apple libm `sin`/`cos` ile V8 `Math`) — uygunluk çıtasının çok
altında, yine de `objplpmks` içinde `floor(pos.y − sz.y/2)` sınırını tam 0'da
aşar ve o nesnenin R-ağacı dikdörtgenini bir birim çevirir. Hilbert sırası/ağaç
gruplama değişimi `RTreeSearch`'ün farklı bir dalı budamasına yol açar; bu yüzden
~140 etiketin her biri komşu aday köşeye oturur (her fark sabit bir (+genişlik,
−satır-yüksekliği) adımı). Yerleştirici, nesne sırası, dikdörtgen yuvarlama,
`CombineRect` (C'nin min-min tuhaflığını sadakatle yansıtır) ve int32 Hilbert
anahtarının her biri sadık olarak doğrulandı; fark, twopi `1855` ile aynı nedenle
indirgenemez olan yukarı akıştaki radyal trigonometri ULP'sidir. 2026-07-11'de kabul
edildi; tam kök neden analizi: `.agent-notes/twopi-2470-rca.md` (kimliğin sabahki
“geçmesinin” bir port gerilemesi değil, bayat bir kâhin ikilisinin artefaktı olduğunu
da belgeler).

**osage `1855` — engel köşesi fp-contract bulaşması (osage, düzeltildi).** Yukarıdaki twopi `1855` radyal
ayna kaydından farklı olarak osage altında düğüm merkezleri kâhinle bit düzeyinde
tamdır ve 110 çizim işlemi farkı, bir düğüm satırının ayna tarafına yerleştirilmiş
üç engel yönlendirmeli kenardır (X bit düzeyinde tam, Y yansıtılmış).
`circumscribed_polygon_corner_about_ellipse`'ten (`neatosplines.c:301`) gelen sekizgen
engel köşeleri C'den 3–4 ULP farklıdır; çünkü clang'ın `-ffp-contract=on`'u
`ellipse_tangent_slope`/`line_intersection` içindeki `a·b±c` zincirlerini tek
yuvarlamalı FMA'larda birleştirirken V8 her işlemi yuvarlar: C'nin birleşik yuvarlaması
bir oluk sütunundaki köşe-x değerlerini bit düzeyinde özdeş tek bir double'a çökertir
(tam doğrusal), portunki onu 1 ULP arayla iki değere böler. Bu, görünürlük `clear()`
teğetlik sınamasını çevirir — oluk artık engellenmez —, ~20 görünürlük kenarı ekler
ve Dijkstra yukarı/aşağı homotopi beraberliğini ayna tarafına çözer. Kontrollü
deney: C'nin tam engel koordinatlarını başka türlü dokunulmamış porta enjekte etmek
**sıfır** ayrışan kenar verir; bu, yasal-düzenleme, görünürlük, Dijkstra ve spline
zincirini tümüyle aklar; yalnızca C'nin libm `cos`/`sin`'ini enjekte etmek etkisizdir.
2026-07-11'de kabul edildi; tam kök neden analizi:
`.agent-notes/osage-spline-family-rca.md`. Kâhinin birleştirilmiş çarp-topla
işlemlerini modelleyen `af7e291b` ile düzeltildi: 2026-12-16 taramasında osage
`1855` xdot, json ve plain üzerinde geçer; bu yüzden motor, json ve plain
girdileri kaldırılmıştır. Aynı tarama, artık uyumlu olan fdp `2183`, `56` ve
`graphs-viewport` için json girdilerini de kaldırır.

**b29 ailesi (twopi, düzeltildi).** Dört b29 varyantı tek bir bıçak sırtını
paylaşıyordu: `EqmtTyp` kenar etiketi (`Node14732->Node14731`), sonucu çevredeki
nesnelerdeki 1-ULP twopi yerleşim sürüklenmesine bağlı olan tam bir placeLabels taraf
seçimi beraberliği üzerinde duruyordu. `polylineMidpoint` içindeki sadık fmadd
birleştirmesiyle (states-ailesi düzeltmesi, 2026-07-11) portun etiket çapası
kâhininkiyle bit düzeyinde özdeş hale geldi; yine de beraberlik dört varyantın ikisinde
(`graphs-b29`, `linux.i386-b29`) zıt yönde çözülmeye devam ederken diğer ikisi
(`share-b29`, `windows-b29`) uyumluydu — ve `2343`'ün kabul edilmiş A9 etiket farkı
tümüyle silindi. Sınır: 1 çizim işlemi, Δ12pt etiket y. 2026-10-20'de portta her Bezier
değerlendirmesi, clang'ın graphviz'in `Bezier` fonksiyonunu birleştirmesi gibi, tek bir
birleştirilmiş `bezier()` üzerinden geçmeye başladı (`e37e72f0`). Bu, yukarı akıştaki
sürüklenmeyi ortadan kaldırdı: `graphs-b29` ve `linux.i386-b29` da artık uyumludur ve
kabulleri kaldırıldı. Tam kök neden analizi: `.agent-notes/twopi-states-rca.md`.

Aynı placeLabels bıçak sırtı **osage** hattında da ortaya çıktı (2026-07-11'de kabul
edildi, tam kök neden analizi: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29`
ve `share-b29` (her birinde 2 çizim işlemi farkı — bir kenar etiketinin x çapası 841.06
yerine 878.28'e oturur; bit düzeyinde özdeş spline orta noktası 859.67 etrafında
simetrik yerleştirilmiştir, yani ±etiket genişliğinin yarısı; iki varyant birbirinin
aynasıdır) ve `1652` (2 çizim işlemi farkı — iki kenar, özdeş bir orta nokta etrafında
birer etiket çapasını çevirir, biri x'te biri y'de; spline'lar ve ok uçları bit
düzeyinde özdeştir; kâhin eksiksiz işler, yani bu bilinen yerel zaman aşımı kararsızlığı
değildir). Her durumda kenar geometrisi bit düzeyinde tamdı ve yalnızca etiket tarafı
seçimi beraberliği, 1-ULP sürüklenmiş çevrede zıt yönde çözülüyordu. 2026-10-20'deki
birleştirilmiş `bezier()` (`e37e72f0`) bu sürüklenmeyi de ortadan kaldırdı: üçü de artık
uyumludur, kabul edilmemiş osage `2371` de öyle, ve kabulleri kaldırıldı.

Osage hattı `polypoly` üçlüsünü taşır (`graphs-polypoly`, `share-polypoly`,
`windows-polypoly`; 2026-07-11'de kabul edildi, tam kök neden analizi
`.agent-notes/patchwork-tail-rca.md` içinde): ayrışan tek işlem, bozulmuş bir
dörtgenin 180 yönelimli köşesindeki yalın aşkın `cos(π+θ)` işlemidir — V8'in
`Math.cos`'u doğru yuvarlanmıştır, Apple libm'in `cos`'u ise bağımsız değişkene
bağlı ±1-ULP hata taşır (bu yüzden yalnızca libm altında `|cos(π+θ)| ≠
|cos(θ)|`); 1-ULP düğüm boyutu farkı pack'in `GRID`/`ceil` işlemini besler, bir
çevre beraberliğini devirir ve qsort iki bileşeni birbirinin paketleme hücrelerine
yerleştirir — şekil ya da yönlendirme hatası olmayan, katı bir bütün-düğüm değişimi.
Doğru yuvarlanmamış bir libm aşkın fonksiyonunu yeniden üretebilecek belirlenimci bir
yeniden yazım yoktur; ders kitabı niteliğinde bir A9 biçimi.

Aynı mekanizma 2026-07-28'de daha büyük kardeş `tree-graphs-directed-polypoly`
üzerinde doğrulandı (`graphs/directed/polypoly.gv`, 905 öğelik evrene yeni; 112
çizim işlemi farkı, yalnızca osage). Ayrışan işlem, özdeş düğüm-`9004`
`cos(π+θ)` 1-ULP noktasıdır — C ve port `bb.x` değerleri özgün kök neden analiziyle
bayt bayt eşleşir — ancak bu 76 düğümlü girdide yayılım osage'in `arrayRects`
işlevinden geçer: `acmpf` paketleme hücrelerini ham `width+height` toplamına göre
sıralar ve libm'in 1-ULP yüksek genişliği `9004`'ün döndürülmüş kardeşleri
`9000/9002/9006`'dan kesin olarak önce sıralanmasına yol açar; V8'in doğru
yuvarlanmış değeri ise kararsız qsort'un farklı sıralaması için tam bir 4'lü
beraberlik bırakır — farklı satır-öncelikli hücreler, bir `9002`/`9006` değişimi ve
8 komşuyu x'te kaydıran bir sütun genişliği `fmax` basamaklanması. Portun kendi
`arrayRects` işlevine C düğüm boyutlarını ve port düğüm boyutlarını beslemek,
taramanın 10 kayan düğümünü bayt bayt eşleşen x farklarıyla yeniden üretir ve
nedensel zinciri kapatır.

Motor hattında iki ek örnek daha 2026-07-11'de kök nedenine indirildi ve kabul edildi
(tam kök neden analizi: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 çizim
işlemi farkı, o zaman yukarıdaki circo kaydıyla aynı CDT eşdairesel iç çember
beraberliğine atfedilmişti; **graphviz 16.1'de emekli edildi** — `f66ac638`'ten beri
conformant'tır, yani 14 noktalı ile 8 noktalı koridor çevrilmesi yansıtılmamış FMA
birleştirmesiydi, bir beraberlik değildi) ve circo `windows-tree` (tek bir
yelpaze kenarında 10 çizim işlemi farkı — circo'nun yerleştirme trigonometrisi,
tam simetrik 18.0 değeri etrafında `node2.y`'yi `node8.y`'nin bir ULP üstüne koyar ve
`closestSide`'ın dyna baş portu seçimi tam o beraberlikte TOP/BOTTOM'u çevirir; düğüm
konumları ve kutular aksi halde kâhinle bit düzeyinde özdeştir; **2026-10-18'de kaldırıldı** — portun DIST2'si clang'ın birleştirilmiş (fused) biçimini kullandığından beri uyumludur; bu biçim bu tam eşitliği C gibi çözer).

**sfdp motor hattı — `241_0` (A9'dan A1'e yeniden sınıflandırıldı, 2026-10-23;
2026-12-24'te emekli edildi).** graphviz!5265'ten ([U12](#u12),
[#450](https://github.com/knowvah/dot-engine/issues/450)) beri 0.01 pt üzerinde
hiçbir farkı yoktur: aşağıdaki sürüklenme hâlâ oradadır ve yalnızca son
basamakları oynatır, çünkü artık iki taraf da grafın her koridorunu yönlendirir
(yerel sürüm dört uç noktayı yeni daldan geçirir). Bu paragrafın geri kalanı
geçmiş kaydıdır.
<a id="a9-sfdp-fp-ties"></a> sfdp xdot motor hattı (`parity-sfdp.json`,
yerel `dot -Ksfdp -Txdot`, ±0.5), burada `241_0`'ı CDT eşdairesel iç çember beraberliği
olarak listelemişti. `fix(T28)` bunu araçlandırılmış bir yerel sfdp ile yeniden teşhis etti:

- `241_0` — 1->2 kenarında 7 çizim işlemi farkı (`ptCount 8 vs 20`). Yerleşim, macOS libm'inin
  `pow(dist, 2)` değerinin doğru yuvarlamanın 1 ULP altını döndürdüğü ilk itici kuvvet
  teriminden itibaren sürüklenir (en kaba düzey, yineleme 22; yerleşim sadakati
  boşlukları altındaki ana makine libm `pow` girdisine bakın) ve uyarlanır soğutma bunu,
  1->2 kenarının farklı yönlendirildiği bıçak sırtı konumlara büyütür. Yerel `pow`
  değerlerini enjekte etmek her iz satırını ve nihai xdot'u özdeş yapar. Enjekte edilmiş
  konumlarla görülen yönlendirme artığı kısmen bir enjeksiyon artefaktıydı, kısmen de engelin
  8 genindeki V8 `Math.sin(9π/8)` (arm64'te 1 ULP kayık) değeriydi; port bunu artık ana makine libm'inden alır
  (circo `241_0`'ı da conformant yapan düzeltme). Geriye kalan A1 sürüklenmesidir.

> **sfdp `42`, A9'dan A1-drift'e yeniden sınıflandırıldı (graphviz 16.1 senkronu).** Burada
> bir CDT/libm iç çember beraberliği olarak listelenmişti. Görev farklı bir şey
> buldu ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): eski koridor
> çevrilmesi, çoklu spline koridor geometrisinde port tarafında bir FMA hatalı
> taşımasıydı ve `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`) ile düzeltildi; yerel konumlar enjekte edildiğinde port artık
> yerel xdot'u tam olarak yeniden üretir. Kalan artık (düğüm kaymaları 0.06-0.65 pt),
> en kaba düzeyde Apple libm `pow(dist, 2)` ile portun ARM `pow`'u arasındaki tek bir
> 1-ULP uyuşmazlığının tohumladığı ve daha ince düzeylerin büyüttüğü yinelemeli
> sürüklenmedir — A1 (bkz. [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095`, A9'dan A1-drift'e yeniden sınıflandırıldı (2026-07-22).** Daha önce
> burada “hypot kardeşi” olarak listelenmişti (boş adlı bir düğüm `""->"4"`'ün
> kenarlarında 0.7pt altı sürüklenme). Bu artık bir **düzenek artefaktıydı**:
> nedenlendirme enjektörünün `GVTS_POS` regex'i ≥1 ad karakteri gerektiriyordu; bu
> yüzden `""` adlı düğüm hiç enjekte edilmedi ve iki bağlı kenarını sürükledi.
> Enjektör boş adlarla eşleşecek şekilde düzeltilince (`(.+)`→`(.*)`,
> `src/layout/neato/splines.ts`), sfdp `2095` **0 artığa** enjekte edilir — saf kuvvet
> sürüklenmesi; hesaplanan A1-drift sınıfı kapsar, bir yönlendirme FP beraberliği
> değildir. Kimlik başına kabulü `accepted-divergences-engines.json` içinden
> kaldırıldı. (Aşağıdaki fdp `2095` ile aynı bulgu.)

**Yeni kontrollü deney (2026-07-21).** Yerel-ile-V8 `hypot` sondası
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): sistem C `hypot`'unu
derleyip temsili düz kenar sapma girdilerinde Node `Math.hypot` ile karşılaştırmak, 6
girdiden 2'sinde 1-ULP uyuşmazlık gösterir (Δ 7.1e-15 ve 5.7e-14) — alt bölüm
sayısını çeviren bölme eşiği bıçak sırtı. İndirgenemez: hiçbir taşınabilir hypot
Apple libm'i yeniden üretmez (aynı sınır için `arm-pow.ts` emsali). `sfdp.241_0`, bir zamanlar bu sınıf altında kabul edilmişti,
T28'den beri A1 sürüklenmesidir (bkz. yukarısı).
`sfdp.42` bu sınıfın parçası **değildir**: kayıt girdisi A1'dir
(`comparisons/sfdp-42.md`) ve yukarıdaki sonda onu açıklamadı.

**fdp** xdot motor hattı (`parity-fdp.json`, yerel `dot -Kfdp -Txdot`, ±0.5)
eskiden aynı grafı, `241_0`'ı, bu sınıftan gösteriyordu: kâhinin tam
yönlendirme öncesi konumları enjekte edildiğinde tek bir kenarda (`0->1#0`,
maxΔ 3.39pt) 11 sayısal `unfilled_bezier` farkı kalıyordu ve bunlar eşdairesel
iç çember beraberliğine atfediliyordu. Bu atıf yanlıştı. `fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22), port tarafında hatalı bir
aktarım buldu: GTS `swap_if_in_circle` iki yeni yüzünü
`gts_face_new(en, e5, e2)` ve `gts_face_new(en, e3, e4)` olarak kurar (`cdt.c:509-511`)
ve `gts_triangle_vertices` bir yüzü kenar sırasından okur; yerel sürüm bu yüzleri
(v3, v4, v2) ve (v4, v3, v1) olarak listeler; port ikisini de bir kaydırılmış
saklıyordu ve çoklu spline yönlendiricisinin `triCenter`'ı köşeleri bu sırayla topluyordu.
Sıra düzeltilince fdp `241_0` her hatta yerel sürümle eşleşir (xdot geçer, json
conformant, plain ve stderr eşit) ve `accepted-divergences-engines.json` ile
`accepted-divergences-json.json` içindeki kayıtları emekli edilmiştir. fdp'nin `2095`'i ise **A9 değil, A1-drift'tir**: tek boş adlı düğümü
enjekte etmek (nedenlendirme enjektörü `""` adlı düğümlerle eşleşecek şekilde
düzeltildikten sonra) artığını sıfıra indirir — önceki “A9 kuyruğu”, bağlı kenarlarını
sürükleyen, enjekte edilmemiş boş düğümdü. sfdp `2095` kabulü aynı kör noktaydı —
düzeltilmiş enjektörle yapılan yeni bir sfdp nedenlendirme yenilemesi (2026-07-22)
onun da 0'a enjekte edildiğini doğruladı ve kabulü kaldırıldı (yukarıdaki
`2095 reclassified` notuna bakın).

**sfdp `2168_3` — `poly_init` içinde Apple libm `sin` 1 ULP farkı (2026-12-24'te çözüldü).** graphviz!5265'ten ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) beri iki taraf da kenarı yönlendirir ve hiçbir şey yazdırmaz; xdot bayt bayt eşittir; `sin` farkı hâlâ oradadır ve hiçbir çıktıyı değiştirmez. Bu paragrafın geri kalanı geçmiş kaydıdır. **Etkilenen:** sfdp `2168_3` (yalnızca stderr: port bir fazladan `Pshortestpath` uyarısı verir; xdot motor hattı taraması geçer, çünkü iki taraf da düz çizgilere döner). **Ne farklı:** `shapes.c:2329` `temp = GAP / sin(gamma)` hesaplar (port `src/common/poly-sizing.ts:379`); gamma = 1.0092081171617377 için macOS libm 0.8464104077694533, V8 doğru yuvarlanmış 0.8464104077694532 değerini döndürür (1 ULP). Fark, multispline yönlendiricisine (`neatosplines.c:428,444` → `multispline.c:598`) yönlendirici noktası 10/18, y 28.391789367446776 ile …78 olarak ulaşır; eşçemberli yamuk (9, 10, 15, 16. noktalar) bu kez farklı bir Delaunay köşegeniyle üçgenlenir, böylece kenar 1'in koridor çokgeni farklılaşır ve `Pshortestpath` portun çokgeninde başarısız olur. **Neden kabul edildi:** yalnızca bu `sin` değerini enjekte eden kontrollü bir deney stderr'i, üçgenleri, çokgenleri ve xdot'u yerelle özdeş yapar (tek başına `atan2` yapmaz); sfdp konumları bit düzeyinde eşittir ve incircle yüklemi, pathplan, `makeObstacle` hypot'u ve ana hat halkası aritmetik sırası elenmiştir. Eşleşme, kaynağı herkese açık olmayan Apple `sin`'in bit-tam bir modelini gerektirir; hiçbir taşınabilir kod bunu yeniden üretemez (`arm-pow.ts` emsaliyle aynı sınır). **Kanıt:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), 2026-10-20 T13 satırı.

---

### A10. Poliomino paketlemede V8 `Map` boyut sınırı (`2784`, paketleme tabanlı beş motor) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**graphviz 16.1.3'teki durum: sınır geçerli, ancak 2026-12-25'ten beri
taramaların dışında ve girdisiz** (bu bölümün son paragrafı). 16.1.3 sayfa
boyutunu doyurur ([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), port da öyle yapar; bu yüzden `2783` ve
`2784`, `dot` taramasında conformant'tır. Sınırın kendisi değişmedi. Port her iki
kimlikte, beş motorun tümünde, xdot, `json` ve imagemap'te
`Map maximum size exceeded` fırlatır (30 çalıştırmanın 30'unda, 2026-12-14). Yamalı
16.1.3 kâhini tamamlar: `2783` üzerinde `circo` ile 2147483647 adımını ve
2 011 656 764 hücreyi, yani portun ulaştığı aynı sayıları, 68.4 GB rezident
bellekle yazdırır (2026-12-15).

Bu bölümün geri kalanı graphviz 16.1.2'yi anlatır.

**Etkilenenler:** `2784` ve `2783`, `circo`, `twopi`, `neato`, `fdp` ve `sfdp` üzerinde.
Port, beş motorun tümünün xdot, `json` ve imagemap taramalarında hata fırlatır.
`plain` taramalarında yerel kâhinin kendisi taramanın 300 sn'lik bütçesi içinde
tamamlanmaz; bu yüzden o satırlar kâhin hatasıdır (`sfdp` `plain-ext` üzerindeki `2783`
istisnadır: yerel tamamlanır ve port hata fırlatır). Yerel, bu girdilerde 180 ila 410 sn
sürer; bu yüzden makine yüklüyken bir `json` veya imagemap satırı da kâhin hatası olarak
okunabilir. `dot`, `osage` ve `patchwork` üzerinde ikisi de geçer.

`2783`, `2784` ile aynı biçimdedir ve taramalara graphviz 16.1.2'de girdi.
16.1.2'de onun 15 port hatası satırının kayıt girdisi yoktu; bu yüzden panolar
bunları kabul edilmemiş port hataları olarak gösteriyordu; `2784`'ün `twopi`,
`neato`, `fdp` ve `sfdp` üzerindeki `json` satırları da öyle. `1ac8efd5`'ten
yukarıdaki 16.1.3 girdilerine kadar 30 satırın hiçbirinin girdisi yoktu.

**Ne olur.** `lib/pack/pack.c`, bir bileşenin kapladığı hücreleri bir `PointSet`
içinde tutar. `2784` için (3e16 pt yüksekliğinde tek bir düğüm, `splines="ortho"`)
sadık tamsayı `step`/yerleştirme aritmetiği 2 011 656 764 hücre gerektirir; yerel
16.1.0 bunu 67.3 GB rezident bellekle (101 GB tepe) 482 sn'de tamamlar. Portun
`PointSet`'i bir JavaScript `Map`'idir ve V8 onu 2^24 girdiyle sınırlar; bu yüzden
`Map maximum size exceeded` fırlatır.

**Neden kabul edildi.** Kodun altında bir çalışma zamanı sınırı, mantık boşluğu
değil; neden `97fcccd8`'nin sadık aritmetiğidir (ondan önce port küçük, yanlış bir
yerleşim hesaplıyor ve sınıra hiç ulaşmıyordu). Kabul edilen sonuç bir `diverged`
hükmü değil, fırlatılan bir hatadır; bu yüzden 2026-12-26'ya kadar
`accepted-divergences-engines.json`, `accepted-divergences-json.json` ve
`accepted-divergences-map.json` içindeki girdiler
`errIncludes: "Map maximum size exceeded"` ile birlikte `verdict: "port-error"`
bildiriyordu. Kanıt:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**2026-12-25'ten beri taramalardan hariç.** Her iki kimlik de bu beş motor için
`test/corpus/engine-exclusions.json` içindedir: yerel sürümün bu sınırı
doğrulaması her seferinde dakikalar ve yaklaşık 65 GB gerektirir. Kayıt girdileri
kaldırılmıştır. Bu kimliklerde farklı bir başarısızlık artık taramalarda
görünmez.

### A11. Dejenere girdide GTS Delaunay yüz sırası — KAPATILDI {#a11-gts-delaunay-face-order-on-degenerate-input}

[U13](#u13) ile kapatıldı: kâhin GTS olmadan üçgenler ve yüzlerini, portun izlediği
tek bir sabit sırayla verir
([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS yüzleri işaretçi
anahtarlı bir tablonun sırasıyla numaralandırıyordu; bu yüzden yerel sürümün kendi
sırası çalıştırmalar arasında değişiyordu: tek bir dejenere girdide 60 çalıştırma
22 çıktı verdi. `test/triangulation/oracle.test.ts` yüzleri C'ninkilerle sırayla
karşılaştırır.


### A12. Sözcük çözümleyici hatalarında `<stdin>: ` öneki yok {#a12-no-stdin-prefix-on-lexer-errors}

**Etkilenenler:** Sözcük çözümleyicinin (`aagerror`) stderr'e bildirdiği DOT sözdizimi hataları.

**Ne farklı.** Standart girdiyi okuyan yerel `dot` CLI'ı `<stdin>: syntax error in line N …` yazdırır; port aynı iletiyi `<stdin>: ` öneki olmadan yazdırır.

**Neden kabul edildi.** `aagerror` (`lib/cgraph/scan.l:157`) `InputFile: ` önekini yalnızca `InputFile` ayarlıysa ekler. CLI, standart girdiyi okurken bunu `<stdin>` olarak ayarlar; portun yansıttığı kütüphane girişi `agmemread` ise onu ayarsız bırakır ve önek yazdırmaz. Portta CLI yoktur, dolayısıyla bildirilecek bir `InputFile` yoktur. stderr sondası karşılaştırmada öneki normalleştirir.

### A13. `_background` yeniden oynatımında serbest bırakılmış dolgu rengi (svg) — KAPATILDI {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3, gradyan bir `bgcolor`'ın durak renklerini `emit_xdot` grafın çizim
işlemlerini yeniden oynattıktan önce değil, sonra serbest bırakır (upstream issue
[2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Kendi dolgu rengi
olmayan bir işlem artık yerel çıktıda da, portun hep yaptığı gibi, gradyanın ilk
durağını yazdırır. `src/gvc/emit-xdot.test.ts` ve `draw-replay-a13` ikisini birebir
karşılaştırır.


### A14. Her kardeş küme çifti için bir yardımcı kenar (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Etkilenenler:** `dot` üzerinde `2475_1`, 5 711 kardeş kümeden oluşan bir graf. V8'in varsayılan yığınıyla (referans makinede 4 192 MB) portun çizimi `JavaScript heap out of memory` ile sonlanır; bu yüzden dot taraması yalnızca bu kimliğe daha büyük bir yığın verir (`test/corpus/survey.ts` içindeki `PORT_HEAP_MB`).

**Ne olur.** `separate_subclust` (`lib/dotgen/position.c:454`), `rank` aralıkları örtüşen her kardeş küme çifti için x koordinatının kısıt grafına bir yardımcı kenar ekler ve bunların hepsi `remove_aux_edges` çağrısına kadar ayrılmış kalır. `2475_1` içinde her çift örtüşür: 16 304 905 kenar. Yerel 16.1.0 her biri için yaklaşık 423 B harcar ve 8,41 GB rezident bellekle tepe yapar. Port aynı kenarları aynı sırayla kurar (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Neden kabul edildi.** Büyüme C algoritmasının kendisine aittir, kardeş küme sayısına göre kareseldir ve yalnızca yerel sürümün tepe değeri bile V8'in varsayılan yığınının iki katıdır. Portun kendi payı giderildi: bir yardımcı kenar önceden 995 B tutuyordu, çünkü her biri ayrıca iki `Port` nesnesi ve boş bir öznitelik `Map`'i taşıyordu; şimdi 458 B tutuyor. Tabloda `cN`, `2475_1`'in ilk N kümesidir ve her hücre rezident bellek tepe değerini ve çalışma süresini verir.

| Girdi | Küme çiftleri | Yerel 16.1.0 | Düzeltmeden önce port | Port |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319 600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8,41 GB, 1 412 s | `JavaScript heap out of memory` | 10,15 GB, 4 197 s, `conformant` |

Kanıt: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. svg `fill=` ve `stroke=` içinde kaçışlanan renk dizgeleri {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Etkilenenler:** İlk öğesi bilinen bir renk adı olan ve sonraki öğeleri `"`, `&`, `<` veya `>` içeren bir renk listesi için, bir nokta düğümünün dolgusunda veya bir ok ucunun dolgusunda svg çıktısı, örneğin `fillcolor="red:\" onclick=\"x"`.

**Ne farklı.** svg için bilinen bir renk adı listenin tüm dizgesini korur ve yerel, onu ham olarak özniteliğe yazar (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`); böylece `"` özniteliği sonlandırır ve `onclick="x"` ayrı bir öznitelik olur: `<ellipse fill="red:" onclick="x" …>`. Port dizgeyi XML olarak kaçışlar: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Metin dolgusu (`svg_textspan`) da aynı şekilde kaçışlanır. Bu dört karakteri içermeyen bir renk dizgesi, yerelin yazdığı gibi bayt bayt yazılır.

**Neden kabul edildi.** Bu bir güvenlik düzeltmesidir; yalnızca taşınan bir upstream düzeltmesinin portun davranışını değiştirebileceğini söyleyen ADR-0003 kuralı yerine bakımcı kararıyla (#319, 2026-12-11) yapılmıştır: yerelin çıktısı güvenilmeyen DOT'un SVG'ye olay işleyicileri gibi öznitelikler eklemesine izin verir. Upstream issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts`, `plans/issue-319-render-audit/harness/probes/review/color-sink.gv` probu için kaçışlanmış çıktıyı sabitler.


### A16. Bir xdot dizesinin sonundaki yarım karakter atılır {#a16-partial-character-in-an-xdot-string}

**Etkilenenler:** bir dizenin bayt sayısı çok baytlı bir karakterin içinde
bittiğinde, elle veya başka bir araçla yazılmış xdot metni. Böyle bir metin üç
yerden gelir: `_background`, `-Tjson`'ın geri okuduğu saklı bir çizim özniteliği
(örneğin `_tldraw_`) ve işleyici onun yerine yenisini koymadığı için `getDrawOps`'ın
okuduğu bir öznitelik (örneğin görünmez bir düğümdeki `_draw_`). Graphviz hiçbir
zaman böyle bir sayı yazmaz. Bunu içerdiği bilinen bir derlem girdisi yoktur.

**Ne farklı.** Dize, son tam karakterinde biter. Yerel sürüm
(`lib/xdot/xdot.c:parseString`) bir sonrakinin ilk baytlarını da tutar ve bunlar
geçerli UTF-8 değildir: `T 1 2 0 5 1 -ÿ` portta `""` metnine, yerel sürümde ise
tek bir `C3` baytına sahiptir. Dizeyi adlandıran bir ileti de buna göre değişir:
`S 5 -bold中` için yerel sürüm `bold` + `E4` stilinin desteklenmediği uyarısını
verir; port ise desteklenen `bold` stilini okur ve hiçbir şey yazdırmaz. İşlem
sayısı ve ayrıştırma hata bayrağı aynıdır: ikisi de sayıda durur ve sonrasındaki
işlemleri uyarı vermeden atar.

**Neden kabul edildi.** [#330](https://github.com/knowvah/dot-engine/issues/330)
üzerindeki bakımcı kararı: işlem akışı C'yi izler ve yarım karakter atılır.
`src/xdot/parse-string-bytes.test.ts` bunu libxdot'un çıktısına karşı sabitler.


### A17. Topolojik balıkgözü: C'nin sıfıra böldüğü yerde sonlu konumlar {#a17-topological-fisheye}

**Etkilenenler:** yalnızca `@knowvah/dot-engine/topfish`; tek düğümlü bir graf,
tüm düğümleri tek bir yerde veya tek bir doğru üzerinde olan bir graf ya da tek
bir yerde o kadar çok düğümü olan bir graf ki bütün bir komşuluğun (en çok 41
öğe) hiçbir kapsamı yok.

**Ne farklı.** Smyrna'nın `rescale_layout_polar`'ı
(`lib/topfish/rescale_layout.c`) yerleşimin yüksekliğine ve her öğenin
çevresindeki ortalama kenar uzunluğuna böler; biri 0 olduğunda NaN veya sonsuz
verir. Port her zaman alanın içinde sonlu konumlar verir. Ayrıca `fineNodes`'tan
fazla düğüm odağın üzerinde olduğunda, C'nin onu birleştirebildiği yerde, odağı
kendi başına bir öğe olarak gösterir. Dört şeyin hangi resimlerin doğru olduğuna
etkisi yoktur, ancak portunkileri Smyrna'nın belirli bir çalıştırmasından farklı
kılar: komşuların sırası (C'ninki bellek adreslerini izler), bir çember üzerindeki
noktaların iki köşegeni arasındaki seçim, rastgele sayılar (burada sabittir) ve
tam sayılara kesilmeyen alan.

**Neden kabul edildi.** Bir görüntüleyici NaN konumundaki bir düğümü çizemez.
[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md)
her farkı gerekçesiyle listeler. `test/topfish/oracle.test.ts` her adımı
C'ninkiyle karşılaştırır ve C'nin hangi graflar için sonlu konum vermediğini
sabitler; `src/topfish/topfish.test.ts` aynı graflarda portunkileri denetler.


### A18. Çakışma giderme: bir çember üzerindeki noktaların Delaunay kenarları — KAPATILDI {#a18-delaunay-edges}

[U13](#u13) ile kapatıldı: kâhin artık portla aynı kuralları izler
([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md))
ve kabul edilmiş 14 xdot satırının hepsi geçer; `json`, imagemap ve `plain`
satırları da öyle. Hiçbir girdi kalmamıştır. 2026-12-23'ten
([#430](https://github.com/knowvah/dot-engine/issues/430)) o zamana kadar port,
köşegeni bir çember üzerindeki dört noktanın en küçük numaralı olanından alıyor,
yerel sürüm ise GTS'nin rastgele ulaştığını alıyordu; ayrıca port, GTS'nin dışarıda
bıraktığı dışbükey zarf kenarlarını tutuyordu.
[Karşılaştırma sayfası](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md)
kaydı saklar.

---

## Taşınan upstream düzeltmeleri (U serisi) {#u-series}

Uygunluk kâhini, graphviz 16.1.3 artı `test/corpus/oracle-patches/` içindeki
yamalardır
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
U1'in düzeltmesi 16.1.3 etiketinden sonra upstream'e `e0c59b69a` (graphviz 17.0.0)
olarak birleştirildi. Taşınan yama artık 16.1.3 etiketinin üzerine cherry-pick
edilmiş, birleştirilmiş o commit'tir.
Bir satır U serisine yalnızca upstream merge request'i açıldıktan sonra girer
(ADR-0003, D2); yama o andan itibaren taşınır ve port C düzeltmesini izler.
Yalnızca bir fork dalı veya fork issue'su olarak var olan bir düzeltme olduğu
yerde kalır (örneğin A15 veya bölüm 10 altında). Bir U serisi girdisi kabul edilmiş
bir fark değildir: port ile yamalı kâhin uyuşur ve düzeltme, sabitlediğimiz bir
sürüme ulaştığında yama bırakılır.

U2'den U4'e kadar olanlar 2026-12-12'de, porttan önce taşındı
([#374](https://github.com/knowvah/dot-engine/issues/374)). Port, U2'yi
[#376](https://github.com/knowvah/dot-engine/issues/376)'dan, U3'ü
[#377](https://github.com/knowvah/dot-engine/issues/377)'den ve U4'ü
[#378](https://github.com/knowvah/dot-engine/issues/378)'den beri izler.

| U# | Düzeltme | Upstream (MR/issue) | Yama | Durum | Ne zaman bırakılır |
|---|---|---|---|---|---|
| U1 {#u1} | `-Tplain` ve `-Tplain-ext` içindeki `canon`, tırnak gerektirmeyen bir etiketi yazdırırken artık serbest bırakılmış belleği okumaz ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | upstream'e birleştirildi (17.0.0), 16.1.3 üzerine taşındı | sabitlemenin `e0c59b69a` içeren bir sürüme geçişinde |
| U2 {#u2} | Hem bir kümede hem bir rank set'te bulunan bir düğüm, girdide ikisinden hangisi önce gelirse gelsin kümeden çıkar; böylece kümeler ve rank set'ler artık birleştirilmez: `rank.c:collapse_sets`, rank set'leri kümelerden önce işler. 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 ve 2825'i değiştirir | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; port [#376](https://github.com/knowvah/dot-engine/issues/376)'dan beri izler | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U3 {#u3} | Hem ilk hem son sıraya kısıtlanan bir küme, döngü (`trouble in init_rank`) oluşturmak yerine bir uyarıyla ilk sırada kalır: `rank.c:minmax_edges`. Bir küme `min` veya `source` olarak ilk sırada, `max` veya `sink` olarak son sıradadır. 1328 ve 2745'i değiştirir | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; port [#377](https://github.com/knowvah/dot-engine/issues/377)'den beri izler | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U4 {#u4} | `concentrate=true`: birleştirilmiş kenarların baş uçları kendi düğümlerine kırpılır, kümelere giden ve kümelerden gelen yinelenen kenarlar bir kez çizilir ve bir düğümün farklı port'larına giden kenarlar artık düşürülmez. 2764, 2764_1, 2765, 2765_1 ve graphs-b15'i değiştirir | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; port [#378](https://github.com/knowvah/dot-engine/issues/378)'den beri izler | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U5 {#u5} | neato, tek bir kenarın yönlendirmesi başarısız olduğunda artık bir çokgeni iki kez serbest bırakmaz veya sızdırmaz: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9`, eklenti revizyon artışı olmadan; `842a7cf1f`, `54fcdfaab`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; yalnızca bellek, taşınacak bir şey yok | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U6 {#u6} | Düğümden fazla boyutlu `mode=hier` artık yön vektörlerinin ötesine yazmaz: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; port izler | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U7 {#u7} | `model=circuit` veya `model=mds` ile `mode=KK`, matrislerini sıra numarasıyla değil düğüm kimliğiyle indeksler. `model=circuit` artık bağlantılı bir grafta devre yerleşimi verir; önceden her zaman uyarıp en kısa yolları kullanırdı: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; port izler | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U8 {#u8} | fdp, türetilmiş grafı serbest bıraktığında türetilmiş düğüm işaretçilerini temizler ve bir küme yerleşimi başarısız olduğunda onu serbest bırakır: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; port da temizler, çıktıda değişiklik yok | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U9 {#u9} | `gvpack`, küme klonlarını girdi kayıtlarının dışında tutar ve yalnızca hatalarda durur, uyarılarda değil | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; `gvpack` taşınmadı | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U10 {#u10} | `TB_balance`, kenar ağırlıklarını 64 bitte toplar: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | upstream'e birleştirildi, 16.1.3 üzerine taşındı; taşınacak bir şey yok: port ağırlıkları double olarak toplar ve bunlar taşıp başa sarmaz | sabitlemenin birleştirilmiş düzeltmeyi içeren bir sürüme geçişinde |
| U11 {#u11} | Prism çakışma giderme, iki düğümü yalnızca gerçekten çakıştıklarında çakışıyor sayar. Graphviz 12.0.0'dan beri, ne kadar uzak olurlarsa olsunlar, benzer yükseklikteki her iki düğüm sayılıyordu; bu yüzden prism onları ayrı tutuyor ve yeri olan bir yerleşimi küçültemiyordu. NaN konum artık süpürmeyi çökertmez: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | açıldı | onu içeren bir sürüm sabitlendiğinde |
| U12 {#u12} | Bir yuvarlama hatasının yönlendirme çokgeninin hemen dışına (1e-6'dan az) koyduğu bir kenar uç noktası artık `Pshortestpath`'i başarısız kılmaz: en yakın üçgen onu alır. Önceden dot kenarı kaybediyor, diğer motorlar ise onu ve paralel kenarları tek bir geri dönüş yolu üzerine çiziyordu: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw`, `area2` olur. dot üzerinde graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record ve tree-graphs-directed-structs'ı, circo, twopi, neato, fdp ve sfdp üzerinde ise 2168_1 ile 2168_4 arası, 241_0, 241_1, 42 ve tree-graphs-undirected-ngk10_4'ün bazılarını değiştirir | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | açıldı; port [#450](https://github.com/knowvah/dot-engine/issues/450)'den beri izler | onu içeren bir sürüm sabitlendiğinde |
| U13 {#u13} | Delaunay üçgenlemesi artık GTS kullanmaz. Kesindir, köşegeni bir çember üzerindeki noktaların en küçük numaralısından alır ve her çalıştırmada aynı sonucu verir. Prism çakışma gidermeye, sfdp'nin `smoothing`'ine ve diğer üçgenlerin başka bir rota verebileceği engel çevresinde kenar yönlendirmeye hizmet eder: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; yeni `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. A11 ve A18'i sona erdirir | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` ile `0036` arası | açıldı (son üçü taslak olarak); port [#433](https://github.com/knowvah/dot-engine/issues/433)'ten beri izler | onu içeren bir sürüm sabitlendiğinde |

**U1 geçmişi.** 0001 yamasına kadar serbest bırakılan etiket kabul edilmiş bir
kâhin hatasıydı (A4 sınıfı, “canon() use-after-free”). `canon`
(`lib/common/output.c`), dizeyi döndürmeden önce `agstrdup` ile alınan başvuruyu
serbest bırakıyordu; bu yüzden yerel sürüm, `\N` ardından başka metin gelen
metinler için boş veya bozuk bir etiket yazdırıyordu. Port doğru metni
yazdırıyordu. Yamalı kâhin de o metni yazdırır. Buna dayanan 64 kabul edilmiş
`plain` girdisinin 57'si emekli edildi: `graphs-b56` dışında her motordaki her
kimlik. 7 `graphs-b56` girdisi yeni bir gerekçeyle kaldı: yerel sürüm
`charset=latin1` altında o etiketin ham Latin-1 baytını yazıyor, port ise UTF-8
yazdırıyordu. #207 bu 7'sini de emekli etti: bayt girdisiyle port aynı ham baytı
yazar ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream kusuru kaynağında düzeltti: birleştirilen `e0c59b69a`, `agstrcanon`'un
(`lib/cgraph/write.c`) her zaman çağıranın tamponunu döndürmesini sağlar ve 16.1.3'te
o commit özgün `output.c` yamasının yerini aldı.


## Bekleyen 16.1.1 portları {#pending-16-1-1-ports}

Kâhin graphviz 16.1.0'dan 16.1.1'e geçti ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Aşağıdaki her yukarı akış değişikliği, değişiklik taşınana kadar orada hâlâ 16.1.0'ı izleyen porttan bazı kimlikleri uzaklaştırır. Sayılar, yeniden temel çizgisinin sınıflandırmasından (`plans/graphviz-16-1-1-rebaseline/classification/`) gelir; bu sınıflandırma iki kâhin arasındaki her hüküm değişikliğini bir nedene bağlamıştır. Bunlar kabul edilmiş farklar değildir: her biri kendi issue'sunda açık iştir.

| issue | yukarı akış değişikliği | 16.1.1'de kayan kimlikler | motorlar |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder`, gelen düz kenarları kısıtlı olan bir sırayı atlar | 34 tarama kimliği conformant → diverged (23) veya structural-match (11), bunların arasında `2368` ve `2592`; `2854_1` ve `2855` artık yerel sürümde takılmıyor ve şimdi conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` ve 10 `pt-issue-*` fixture (`test/golden/known-failing.json`) | `dot`; bu 34 kimlik, taramanın conformant kimliklerini alan her motor taramasından da çıkar |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | libc `rand()` kaynaklı ortho segment permütasyonu | 6: circo `1658` (artık bir kâhin hatası), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body`, kenarları bir gövdenin düğümlerinden sonra, oluşturulma sırasıyla yazar | 2: `1514`, `1581` | `-Tdot`, `-Txdot` çıktı |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | yardımcı kenar çok uzun olduğunda yerleşimi başarısız kıl | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges`, abomination sırası için etiketli bitişik olmayan `other` kenarlarını sayar | 1: `2723` (yerel sürüm 16.1.0'da çöküyordu; artık 1 koduyla bir SVG üreterek çıkıyor, port henüz üretmiyor) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | tüm kutuları dejenere olan bir yolu reddet | 1: `2778` (`2723` ile aynı örüntü) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | belgelenmemiş `compact` özniteliği kaldırıldı | korpus kimliği yok; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | 16.1.1'in davranışsal değişikliklerinin geri kalanı | korpusta veya goldens içinde yok | — |

Her değişikliğe ulaşan girdiler [#148](https://github.com/knowvah/dot-engine/issues/148) içinde izlenir.

**graphviz 16.1.2'deki durum:** bu tablodaki her issue kapalıdır ve değişikliği
taşınmıştır. Tablo geçmiş olarak tutulur. #158'in 34 kimliği, #160'ın 4'ü, `2783` (#164) ve
16.1.1'in eklediği 14 girdi `dot` üzerinde yine conformant'tır ve her taramaya geri döndü.

## 16.1.2 portları {#pending-16-1-2-ports}

Kâhin graphviz 16.1.1'den 16.1.2'ye geçti
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Yeniden temel çizgisinin sınıflandırması
(`plans/graphviz-16-1-2-rebaseline/classification/`) değişen her sonucu bir nedene
bağladı. Bir korpus sonucunu yalnızca iki yukarı akış değişikliği oynatır: bir
sonraki bölümde anlatılan işleme atlama ve `mapc` değişikliği. İkisi de kabul
edilmiş bir fark değildir. `mapc` değişikliği taşınmıştır
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` artık bir kenar
uç noktasının adını küme eşlemesinde arar ve `is_a_cluster` geçerli olduğunda
kümeyi tutar; böylece `cluster=true` veya büyük-küçük harf farklı bir kümeyi
adlandıran bir uç nokta, yerel sürümdeki gibi bir küme kenarı olur. Tek korpus
kimliği olan fdp `2717`'de (yerel sürüm 16.1.1'de çöktü, 16.1.2'de işler) fazladan
bir `domestic_cats` düğümü vardı; artık svg, xdot, `-Tdot`, `plain` ve `json`
üzerinde yerel sürümün çoğunluk yerleşimine eşittir ve imagemap zaten
conformant'tı. Yerel sürümün `2717`'si belirlenimsizdir: biçim başına 20 çekimde iki
yerleşimden birini verir; çoğunluk yerleşimi bunların 13'ünde (`plain`) ile
18'inde (`json`) çıkar (`plans/issue-303-mapc-is-a-cluster/harness/survey.md`).
İşleme atlama taşınmamıştır
([#299](https://github.com/knowvah/dot-engine/issues/299)): port libgvc'nin
davranışını korur ve bir yerleşim hatasından sonra işler. Onun 26 `dot` tarama
kimliği ve 5 motor kimliği kâhin hatasıdır, 3 golden'ı da 16.1.1 referansını
korur; bkz. [16.1.2 işleme atlama](#render-skip-16-1-2).

Graphviz 16.1.2 yedi girdi ekler.
[#298](https://github.com/knowvah/dot-engine/issues/298) bunların altısını korpusa
aldı: `2745`, `2762`, `2762_1`, `2764`, `2764_1` ve `2870_3`. `2762`, `2762_1`,
`2764` ve `2764_1` svg, xdot, `-Tdot`, `plain`, `json` ve imagemap üzerinde
conformant'tır; `2745`, yamalı kâhin graphviz!5211'i ([U3](#u3)) alana kadar bir
işleme atlamaydı. `2764` ve `2764_1`, bir düğümün gelen veya giden kenarı
olmadığında `conc_slope`'un geri çekilmesi için upstream'in girdileridir ve
[#301](https://github.com/knowvah/dot-engine/issues/301) bunu taşıdı: bu iki
girdide port o sırada bir kenarın uç eğimini 16.1.2 gibi kısıtladı ve çizim
aynıydı, çünkü bu eğimin biçimlendirdiği rota parçası baş düğümün içinde kalır.
O sırada korpusun 21 `concentrate=true` girdisinde (`dot` üzerinde 126 kimlik ve
biçim satırı), bunlarınki dahil, hiçbir çıktı kaymadı. graphviz!5212'den
([U4](#u4)) beri geri çekilmeye ulaşan yinelenen kenar yönlendirilmez; dolayısıyla
iki girdi de artık oraya ulaşmaz.
`2870_3`, [#300](https://github.com/knowvah/dot-engine/issues/300) onu yerel sürümde
düzelten değişikliği taşıyana kadar portta hata fırlatıyordu (`flat_edges`, `other`
taramasında kendi kendine döngüleri atlar; böylece etiketli bir sıra-0 döngüsü artık
boş bir sıra eklemez); şimdi aynı altı biçimde conformant'tır. Yedincisi olan
`2760`, `oracle-crash` olarak karantinaya alındı: yerel 16.1.2 onun üzerinde bir
segmentasyon hatasıyla ölür ve upstream testini beklenen başarısızlık olarak
işaretler. Yamalı 16.1.3 kâhini onu işler ([U2](#u2)) ve port
[#376](https://github.com/knowvah/dot-engine/issues/376)'dan beri aynı altı biçimde
ona eşittir; bu yüzden [#357](https://github.com/knowvah/dot-engine/issues/357) onu
kabul etti. El değmemiş 16.1.3 onun üzerinde hâlâ bir segmentasyon hatasıyla ölür.

[#298](https://github.com/knowvah/dot-engine/issues/298), `oracle-crash` olarak
karantinaya alınmış ama kâhini çökertmeyen altı girdiyi de kabul etti: `2746`,
`2761`, `2761_1` ve `tests/` dışındaki üç dosya, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` ve `tree-graphs-directed-structs`. Yerel 16.1.2 her
birinde bir yerleşim hatasıyla 1 koduyla çıkar; dolayısıyla altısı da işleme
atlamaydı; `2761` ve `2761_1` kâhin [U2](#u2)'yi taşıdığından beri, üç `tree-*`
kimliği ise [U12](#u12)'yi taşıdığından beri işlenir.

**graphviz 16.1.3'teki durum:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
ve [#314](https://github.com/knowvah/dot-engine/issues/314) kapalı ve taşınmıştır, [#299](https://github.com/knowvah/dot-engine/issues/299) ise taşınmadan
kapatılmıştır (işleme atlama, sonraki bölüm).

## 16.1.3 portları {#pending-16-1-3-ports}

Kâhin graphviz 16.1.2'den 16.1.3'e geçti
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Yeniden temel çizgisinin sınıflandırması
(`plans/graphviz-16-1-3-rebaseline/classification/`) değişen her sonucu bir nedene
bağladı: bir 16.1.3 değişikliği, main'deki bir port işlemesi, eskimiş bir kayıt
veya yerel sürümün değişkenliği. İki yukarı akış değişikliği bir korpus sonucunu oynatır. Hiçbiri
kabul edilmiş fark değildir; her biri kendi issue'sunda açık iştir ve
[#363](https://github.com/knowvah/dot-engine/issues/363) üzerinden izlenir; satırı
taşındığını söyleyenler bunun dışındadır.

| issue | yukarı akış değişikliği | 16.1.3'te kayan kimlikler | motorlar |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` ve `init_job_pagination` doygunluğa ulaşır (`f9c0849b3`, `9602a6669`) | 2: `2783` ve `2784`, `dot` taramasında conformant → structural-match. İkisi de her taramadan çıktı (56 satır). Taşındı: ikisi de `dot` üzerinde yine yerel sürüme eşittir ve tablolar bir sonraki taramada değişir | `dot`; her motor taraması onları kaybeder |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp'nin `deriveGraph` ve `genPorts` işlevleri düğümleri `ND_id` ile sıralar (`eb0eda57c`, upstream 2879) | 7 kimlikte 10 satır; hepsi 16.1.2'de oracle-nondeterministic, şimdi belirlenimli. `1652`, `2108`, `2371` ve `2475_2` geçer; `2475_1` çözücü kayması nedeniyle ayrışır; `json`'da `share-b124` conformant, `tree-doc-infosrc-plugins` kabul edilmiştir. Port, 16.1.3 gibi zaten oluşturulma sırasına göre sıralar | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | `basic_merge` ağırlık doygunluğu (#359: `basic_merge` ve `merge_oneway`'in geri kalanıyla birlikte taşındı. Birleştirilmiş ağırlıkları INT_MAX'i aşan bir graf hata fırlatıyordu, artık çizer. Diğer ağırlık toplamları [#403](https://github.com/knowvah/dot-engine/issues/403)'ten beri yerel sürümdeki gibi başa sarar: `merge_chain`, `group` çarpanı ve newrank'ın `merge`'i. Negatif bir ağırlığa sarılan bir toplam, yerel sürümün çöktüğü veya 1 koduyla çıktığı yerde 32 bit sınır hatasını fırlatır; bkz. [#397](https://github.com/knowvah/dot-engine/issues/397)); `_background` metin işlemleri; `parseString` kaçışlı ters eğik çizgiler (#361: ayrıştırma [#330](https://github.com/knowvah/dot-engine/issues/330) ile birlikte taşındı; `_background` içinde beslediği metin işlemleri #360'a kadar çizilmez); `pack`, `sortv`'yi işaretsiz okur (#365: taşındı. Negatif bir `sortv` artık başa sarar ve bileşenini yerel sürümdeki gibi en sona sıralar; port eskiden onu 0 okuyup en başa sıralardı. Okuma macOS libc'yi izler; macOS libc sayının en çok 512 karakterini okur, glibc öyle yapmaz; dolayısıyla Linux'ta derlenen bir kâhin daha uzun bir `sortv`'yi farklı okur. dot bileşenleri `sortv`'yi yalnızca bir kullanıcı `_cc_<n>` alt grafından alır ve port bunu henüz yeniden kullanmaz, [#349](https://github.com/knowvah/dot-engine/issues/349)) | korpus taramalarında veya golden'larda yok | `dot`; xdot; xdot; `pack` |

### 16.1.3 girdileri {#inputs-16-1-3}

Graphviz 16.1.3 yedi girdi ekler: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` ve `xdot_slash_span`.
[#357](https://github.com/knowvah/dot-engine/issues/357) bunları `2760` ile
birlikte (önceki bölüm) kabul edene kadar `pending-input` olarak karantinadaydılar.

- **`dot` üzerinde conformant:** bunların altısı ve `2760`, svg, xdot, `-Tdot`,
  `plain`, `json` ve imagemap üzerinde yerel yamalı 16.1.3'e eşittir.
  - `2753` ve `2754` iki kez verilmiş tek bir girdidir: `nslimit1=0` ile
    `flat_edges`.
  - `2880`, `splines=ortho` kullanır.
  - `xdot_span` ve `xdot_slash_span` iki tarafta da hiçbir `T` işlemi çizmez.
    Upstream'in `xdot_slash_span` için ikinci adımı (`neato -n1`),
    [#399](https://github.com/knowvah/dot-engine/issues/399)'u bekliyor.
- **`dot` üzerinde `2750`:** yerel sürüm çıktı vermeden 1 koduyla çıkar. Çıkış,
  `dot` komutunun işleme atlamasından (sonraki bölüm) değil, kitaplıktan gelir:
  `lib/common/ns.c:x_cutval`, `Error: overflow when computing edge weight sum`
  bildirir ve çıkar. Port aynı satırı yazdırır ve bir `RenderError` fırlatır
  (`src/layout/dot/ns-range.ts:cutvalOverflow`). Bu yüzden tarama satırı
  `oracle-error` olarak okunur.
- **Diğer motorlar:** diğer yedi motorda, aşağıdakiler dışında sekiz kimliğin
  tümü aynı altı biçimde yerel sürüme eşittir:

| kimlikler | motor | fark | neden | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | üçgen başka bir yönelimde çizilir | [A1](#a1-floating-point-determinism-force-directed-engines): `spring_electrical_embedding` içindeki `pow(dist, 2)`, neredeyse eşit bir durumu macOS libm'de ve portun `pow`'unda farklı yuvarlar; `pcp_rotate` kaymayı bir dönmeye çevirir | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | konumlar en çok 0.037 pt kayar | A1, aynı `pow` neredeyse eşitliği | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Sekiz kimliğin henüz tarama veya yürüyüş satırı yoktur. Bakımcının bir sonraki tam
çalıştırmasında taramaya ve yürüyüşlere girerler. Sınıflandırma
`plans/issue-357-corpus-1613-inputs/classification.md` dosyasındadır.

## 16.1.2 işleme atlama (taşınmadı, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 atlamayı korur; bu bölümdeki sayılar 16.1.3'e aittir.

graphviz 16.1.2'den beri `dot` komutu, yerleşim bir hata bildirdiğinde işlemez
(yukarı akış commit'i `19b33b581`, `cmd/dot/dot.c:main`): 1 koduyla çıkar ve hiçbir
şey yazmaz. graphviz 16.1.1 de 1 koduyla çıkıyordu, ancak yarım yerleşmiş belgeyi
yazıyordu. Port bu girdileri 16.1.1'in yaptığı gibi hâlâ işler.

Bakımcı [#299](https://github.com/knowvah/dot-engine/issues/299) hakkında karar
verdi: taşınmayacak. Bir yerleşim hatasında (hata düzeyinde `agerr`) yerel `dot`
16.1.2 hiçbir şey yazmaz ve 1 koduyla çıkar. Port ise libgvc'nin `gvLayout`'un
ardından `gvRender` ile yaptığı gibi çizimi işler ve hatayı `console.error`
üzerinden ya da `agseterrf` ile ayarlanmış bir işleyiciye bildirir. Bildirilen bir
hatadan sonra işlenen çizim, yarıda başarısız olmuş bir yerleşimden gelir; bu yüzden
eksik olabilir.

`dot`'un atlamasını isteyen bir program bunu hata bildiriminden kurabilir:
`agseterrf` ile bir işleyici kurun, işleyin, önceki işleyiciyi geri yükleyin (çağrı
onu döndürür) ve işleyici `"Error"` parçasını aldıysa çizimi atın. Her ileti
işleyiciye parçalar halinde ulaşır: düzey (`"Error"` veya `"Warning"`), sonra
`": "`, sonra metin. İşleyici işlem başına değil, süreç genelinde geçerlidir ve
konsolun yerini alır: işleyici yoksa hatalar `console.error`'a, uyarılar
`console.warn`'a gider.

- Yukarı akış değişikliği kitaplıkta değil, komuttadır. `cmd/dot/dot.c:main`
  içinde (16.1.2'de 70-77. satırlar) girdi grafları üzerindeki döngü,
  `gvLayoutJobs`'tan sonra `agreseterrors()` çağırır ve yalnızca 0 döndürdüğünde
  `gvRenderJobs` çağırır. `-P` dalı (`gvPluginsGraph`, 61-63. satırlar) bu denetim
  olmadan hâlâ yerleştirir ve işler.
  `agreseterrors` (`lib/cgraph/agerror.c:185`), son sıfırlamadan beri `agerr`'in
  gördüğü en yüksek hata düzeyini döndürür ve temizler; bu yüzden bir uyarı
  işlemeyi atlatmaz, bir hata atlatır.
- Hiçbir kitaplık işlevi `agreseterrors` çağırmaz. 16.1.2'de çağıranları `dot`
  (`cmd/dot/dot.c:71` ve `:75`) ile Qt arayüzü `gvedit`'tir
  (`cmd/gvedit/csettings.cpp:405`); iki program.
- Dolayısıyla libgvc'yi bağlayan ve `gvLayout`'tan sonra `gvRender` çağıran bir
  program, bir yerleşim hatasından sonra çizimi yine alır. Port bir kitaplıktır ve
  libgvc ne yapıyorsa onu yapar.

Sınama `digraph { ordering=bogus; a -> b }` girdisidir
(`plans/issue-299-render-skip-docs/harness/`):

| derleme | çıkış | çıktı | hata bildirimi |
|---|---|---|---|
| yamalı yerel `dot` 16.1.2, `-Tsvg` | 1 | 0 bayt | stderr `Error: ordering 'bogus' not recognized.` |
| yamalı yerel `dot` 16.1.1, `-Tsvg` | 1 | 1306 bayt | aynı satır |
| port, `renderSvg(src, 'dot')` | yok | 1294 bayt, 2 düğüm | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port, `agseterrf` ile ayarlanmış bir işleyiciyle | yok | çizim | işleyici `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` alır |

Yerel belge olmadığı için karşılaştırılacak bir şey yoktur; bu yüzden aşağıdaki her
satır bir kâhin hatasıdır, ayrışma değildir ve kabul edilmiş fark değildir. Her
`oracle-error` satırı bir işleme atlama değildir: `2750`'nin yerel çıkışı
kitaplıktan gelir ([16.1.3 girdileri](#inputs-16-1-3)), bu yüzden bu tabloda
değildir.

**`dot` taraması, 26 kimlik**, yerleşimin bildirdiği ilk hataya göre. 25'i 16.1.1'de
taramadaydı (`2781` ve `2781_1` dışında hepsi conformant'tı; bu ikisi
structural-match'ti). Diğer 1'i [#298](https://github.com/knowvah/dot-engine/issues/298)
tarafından kabul edildi: `2746`. 16.1.3'te yeniden çalıştırılan tarama onu kâhin
hatası olarak kaydeder.

| ilk hata | kimlikler |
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

Dört kimlik daha, `1581`, `2761`, `2761_1` ve `2825`, yamalı kâhin graphviz!5195'i
([U2](#u2)) alana kadar tablodaydı (`install_in_rank` ve
`rebuild_vlists: lead is null for rank 1`). Yerel sürüm artık dördünü de işler ve
port [#376](https://github.com/knowvah/dot-engine/issues/376)'dan beri ona eşittir.
Tarama satırları bir sonraki tam taramaya kadar kâhin hatası olarak kalır. `2761` ve
`2761_1` üzerinde port eskiden hata fırlatırdı, çünkü paketlenmiş bir bileşenin
yerleşimi başarısız bir kesişim azaltma adımını yok sayar
([#235](https://github.com/knowvah/dot-engine/issues/235)). Bu boşluk kodda hâlâ
açıktır, ancak artık bilinen hiçbir girdi ona ulaşmaz.

İki kimlik daha, `1328` ve `2745`, yamalı kâhin graphviz!5211'i ([U3](#u3)) alana
kadar `trouble in init_rank` satırındaydı. Yerel sürüm artık ikisini de bir uyarıyla
işler ve port [#377](https://github.com/knowvah/dot-engine/issues/377)'den beri ona
eşittir. Tarama satırları bir sonraki tam taramaya kadar kâhin hatası olarak kalır.

Dört kimlik daha, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` ve `tree-graphs-directed-structs`, yamalı kâhin
graphviz!5265'i ([U12](#u12)) alana kadar `Pshortestpath failed` satırındaydı. Yerel
sürüm artık kayıt portlu kenarlarını yönlendirir ve port
[#450](https://github.com/knowvah/dot-engine/issues/450)'den beri ona eşittir.
Tarama satırları bir sonraki tam taramaya kadar kâhin hatası olarak kalır. `1332` ve
`2470` iki tarafta da hâlâ başarısız olur: önce `triangulation failed` gelir ve o
ana kadar yapılan üçgenler uç noktadan 9.8 ve 450 pt uzaktadır.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

[#302](https://github.com/knowvah/dot-engine/issues/302)'den beri port, `2746`'nın
`in routesplines, Proutespline failed` ve `lost 00 1 edge` iletilerini yerel sürüm
gibi bildirir ve yerel sürümün hiçbir şey yazmadığı yerde hâlâ bir belge yazar
(işleme atlama, taşınmadı,
[#299](https://github.com/knowvah/dot-engine/issues/299)); testi
`src/layout/dot/proutespline-fail-2746.test.ts` dosyasıdır.

Beş kimlik daha, `1879`, `2619`, `2821_0`, `2821_1` ve `2821_2`,
[#314](https://github.com/knowvah/dot-engine/issues/314)'e kadar görsel satırında
listeleniyordu: düzenek yerel sürümü depo kökünden çalıştırıyordu ve girdilerinin
adlandırdığı görseller orada bulunmuyordu. Yerel sürüm artık, upstream'in test
takımı gibi korpus kökünden çalışır ve port işçileri görselleri yerel sürüm gibi
boyutlandırır (`test/corpus/corpus-image-sizer.ts`). 16.1.3'te yeniden çalıştırılan
tarama beşini de conformant buldu ve her taramaya geri döndüler.

**Diğer her tarama.** `-Tdot`, xdot, `json`, imagemap ve `plain` taramaları ile
yedi motor taramasının tümü kimliklerini taramanın conformant kümesinden alır.
16.1.2'de işlenmeyi bırakan 29 taranmış kimliğin (yukarıdaki 25'i ve yeniden
işlenen `1328`, `1581`, `2825` ve `graphs-structs`) 16'sı o kümedeydi; dolayısıyla bu
16'sı artık hiçbir motorda veya biçimde taranmaz: `1213-1`, `1213-2`, `1323`,
`1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`, `2516`, `2619_1`,
`2619_2`, `2796`, `2825` ve `graphs-structs`. Bunların motor başına kayıtlardaki
kabul girdileri kaldırıldı. Çoğu diğer motorlarda hâlâ yerelde işlenir (112 kimlik
ve motor çiftinin 89'u); bu yüzden motorlar, koruyabilecekleri kapsamı yitirir.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` ve `2619` da #314'e kadar taramaların dışındaydı ve 16.1.3 yeniden
çalıştırmasında geri döndü; `1328`, `1581`, `2825` ve `graphs-structs` bir sonraki
tam taramada geri döner.

**Motorun kendisinde, 5 kimlik** (xdot, `json`, imagemap ve `plain` satırları, hepsi
16.1.1'de geçiyordu):

| motor | kimlikler | hata |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (port bunu henüz yazdırmaz, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Kâhin hatası kayıtları bu beşini `native-crash` diye etiketler, çünkü
sınıflandırıcıda “her deneme başarısız oldu” için başka sınıf yoktur; yerel sürüm,
çıktı vermeden 1 koduyla çıkar ve çökmez.

**Golden'lar, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` ve
`pt-issue-31-zuduxu` graphviz 16.1.1 referanslarını korur, çünkü 16.1.2 ve 16.1.3
hiçbirini yazmaz (`test/golden/inputs/PROVENANCE.md`).

## Takip edilen uzun kuyruk (`dot` öznitelikleri ve uç durumlar) {#tracked-long-tail-dot-attribute-edge-case}

**Varsayılanlarda**, `dot` motoru golden derleminde C ikilisiyle sıkı bir
belirlenimci toleransa kadar eşleşir (`conformant` kararı; üstteki nota bakın).
Kalan farklar, herhangi bir Graphviz portunun tarihsel olarak zor kısmı olan
**öznitelikler ve uç durumların uzun kuyruğudur**. Yukarıdaki kabul edilen farkların
aksine bunlar kapatılacaktır; sayılarla birlikte canlı olarak
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
içinde izlenirler:

| Kategori | Ne farklı |
|---|---|
| **path-structure** | Belirli yapılandırmalarda kenar spline yönlendirmesi (örn. bazı düz kenar ve yoğun koridor durumları). |
| **element-count** | Belirli graflarda C'den fazla/az SVG öğesi yayan bir özellik. |
| **color-stroke** | Belirli stil öznitelikleri için çizgi/dolgu yayımı farkları. |
| **parser-gap** | Ayrıştırıcının henüz tam olarak kabul etmediği az sayıda DOT girdisi. |

Grafınız yalnızca yaygın öznitelikleri ve `dot` motorunu kullanıyorsa, neredeyse
kesinlikle belirlenimci tolerans eşleşme yolundasınız. Bir yerleşim yanlış
görünüyorsa, o girdi sınıfı için `PARITY-dot.md` dosyasına bakın — büyük olasılıkla
bilinmeyen bir şey değil, kâhine sabitlenmiş bir düzeltme görevi olan takip edilen
bir kalemdir.

> **Etiketle yürüyen durumlar üzerine not.** Metin ölçümü sınıfı (A2) kapatılmıştır —
> artık hiçbir `dot` grafı bunun altında kabul edilmez. Bugün structural-match
> düzeyinde duran bir graf, yazı tipi metriği farkı değil, takip edilen bir
> boşluktur.

### `concentrate=true` karşıt kenar ok uçları {#concentrate-true-opposing-edge-arrowheads}

`concentrate=true` anti-paralel bir çifti (`A->B; B->A`) hayatta kalan tek bir kenara
birleştirdiğinde, o kenar **her iki** uçta da bir ok ucu çizmelidir. Bu artık
taşınmıştır (`arrow_flags`'ın `conc_opp_flag` dalı; bkz.
`src/common/splines-clip.ts:arrowFlags`), dolayısıyla `graphs-b135`, `167` ve `2087`
eşleşir (eksik ok ucu `element-count` farkı ve kırpılmamış spline `@d` yan etkisi
ikisi de ortadan kalktı).

Bazı concentrate grafları, ok ucu düzeltmesinin **ele almadığı** **ayrı, önceden var
olan bir artık** taşır — bu bir ok ucu kusuru değil, bir düğüm **x koordinatı** konum
farkıdır (x-ağ simpleksi / pusula-portu):

- **`graphs-b15`, `graphs-b69`** — büyük kayıt/küme “asansör” grafları. Concentrate
  doğru biçimde etkinleşir ve birleştirir; artık, bir `element-count`/spline `@d`
  farkına yükselen ~1pt'lik düğüm-x farkıdır. Ok ucu yayımının kendisi artık
  doğrudur (b69 eksik ok ucu çokgenlerini kazanır). x koordinatı kök nedeni için
  `b69-concentrate-undermerge` ajan notuna bakın.
- **`1453`** — conc_opp_flag ok ucuyla ilgisiz, üst düzey bir `element-count`
  nedeniyle hâlâ ayrışır.
- **`2825`** — bu ok ucu düzeltmesi sırasında, conc_opp_flag ile ilgisiz üst düzey bir
  `element-count` nedeniyle ayrışıyordu (orada karşıt çift birleştirmesi
  tetiklenmez); o zamandan beri fix-2825-rebuild-vlists görevi tarafından kapatıldı,
  yukarıdaki A4'e bakın. #376'dan beri hatasız yerleşir.

Bunlar takip edilen x koordinatı / yapısal kalemlerdir, ok ucu hataları **değildir**.

### 2.0 doğruluk görevinden kalan yerleşim sadakati boşlukları (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

2.0 doğruluk görevi, taşınmamış öznitelik değerlerinin yüksek sesle başarısız olmasını
sağladı (bkz. [Hatalar ve istisnalar](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)
içindeki `UNSUPPORTED_FEATURE` tablosu). Aşağıdakileri geride bıraktı;
`plans/v2-fidelity/decision-journal.md` içinde kayıtlıdır.

**Yüksek sesli.** Yalnızca sfdp'nin `overlap=prism` veya `false` ile
`label_scheme=1` ve `3` değerleri; yerel sürüm bunlarda çöker
([aşağıda](#native-crashes-port-gaps)).

**Bilinen boşluklar, hâlâ sessiz.** Port bunları hatasız işler ve yerel Graphviz'den
farklıdır. `v2-silent-gaps` görevi tarafından bulundu
(`plans/v2-silent-gaps/decision-journal.md`); kabul edilmiş farklar değildir.

- **`getAdjustMode`'un “Unrecognized overlap value” uyarısı yayılmaz.**
- **Döndürülmüş çokgen köşeleri yerelden son bitlerde farklı olabilir
  (indirgenemez: ana makine matematik kitaplığı).** `poly_init` her köşeyi
  `atan2`, `hypot`, `sin` ve `cos` ile yönlendirir. Bit düzeyinde özdeş girdilerle
  macOS libm ve V8 farklı son bitler döndürür (örn. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; sonraki köşede `hypot`: libm
  `…fffd`, V8 `…fffe`), bu yüzden `orientation=20` olan bir kutu portta köşe y'si
  `-18`, yerelde `-17.999999999999996` alır. Yerel Graphviz'in kendisi platformun
  libm'ine göre değişir ve bir tarayıcı onu çağıramaz. Portun kendi aritmetiği C ile
  eşleşir (`RADIANS` sırası sabit; örneklenen 1664 köşe koordinatından 776'sı bit
  düzeyinde özdeştir, geri kalanı yalnızca libm yüzünden farklıdır). Etki: tam
  temaslı `polyOverlap` kararları çevrilebilir; yerel köşelerle her karar eşleşir.
- **sfdp macOS'ta yerelden farklı olabilir (indirgenemez: ana makine libm `pow`).**
  Enstrümante edilmiş bir yerel sfdp ile teşhis edildi: konumlar, bir itici kuvvet
  terimi olan `pow(dist, 1 - p)` (`spring_electrical.c`, `p = -1` olduğundan
  `pow(x, 2)`) macOS libm'den `x*x`'ten 1 ulp az döndürene kadar bit düzeyinde özdeş
  kalır (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, doğru yuvarlanmış
  `…396`; örneklenen 16201 `v` değerinden 20'si için macOS `pow(v, 2) != v*v`). Bu,
  yinelemenin `Fnorm` değerini son bitte değiştirir; sfdp'nin uyarlamalı soğutması bunu
  farklı (çoğunlukla aynalanmış) bir yerleşime yükseltir. Portun `armPow`'u ARM'ın
  optimized-routines `pow`'udur (glibc ≥ 2.28), yani Linux Graphviz'in hesapladığı
  şey; macOS kâhini istisnadır. Elendi: tohumlama (açık `start=` değerleri
  eşleşir), `pcp_rotate` (aynı girdi aynı çıktıyı verir), konumlar ve çekici terim
  (bit düzeyinde özdeş). Örnek: varsayılan tohumda tek bir üçgen `a--b; a--c; b--c`.
- **fdp ana makine libm `cos`/`sin` üzerinden yerelden farklı olabilir.** fdp,
  15.0.0 sonrası Graphviz'i izler (hypot uzaklığına göre itme, `Mlimit`); ana
  makine libm'inin `hypot`'u bit bit yeniden üretilir
  (`src/common/libm-hypot.ts`, 400k örnekte 0 uyumsuzluk). Küme port
  noktalarındaki `atan2` (`layout.c:getEdgeList`, `tlayout.c:initPositions`)
  doğru yuvarlanmış olarak hesaplanır (`src/common/libm-atan2.ts`, 100k örnekte
  0 ıska); bu, macOS'un doğru yuvarlamadığı nadir girdiler dışında macOS libm'i
  ile eşleşir (rastgele girdilerin yaklaşık %0,4'ü; `windows-KW91` ve
  `share-b106` birine denk gelir). dot'un `conc_slope` işlevi (`splines.c`,
  `concentrate=true` altında; portta `concSlope`)
  [#370](https://github.com/knowvah/dot-engine/issues/370) sonrasında dört
  `atan2` çağrısı için aynı modeli çağırır; diğer tüm `atan2` çağrıları
  `Math.atan2` kullanır. Port yerleşimindeki `cos`/`sin`
  (`T_Wd * cos(alpha)`) modellenmez (#209 kararı) ve orada macOS libm'i ile
  V8'in `Math.cos`/`Math.sin` arasındaki 1 ulp'lik fark yerleşimi hâlâ kaydırır:
  macOS'ta `cos(-2.3840764867756761)`, V8'in değerinden 1 ulp uzaktadır ve
  fdp'nin kuvvet döngüsü bunu yaklaşık 3 inçe büyütür. Golden girdi
  `parallel-cluster-ldbxtried` ile derlem satırları `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` ve
  `tree-doc-dotguide-compound` (bir küme `bb` değeri 1.6e-14 kaymış) yalnızca bu
  nedenle farklıdır: macOS değerleri enjekte edildiğinde yerelle eşit olurlar
  (graphviz 16.1.3).
- **VPSC eşitlik sırası, yığın adresini değil oluşturulma sırasını izler.** Yerel `IncVPSC::splitBlocks`, yığın adresine göre sıralı bir `std::set<Block*>` içine eleman eklerken onu dolaşır ve `CmpNodePos` konum eşitliklerini adresle bozar; bu yüzden `overlap=vpsc|ipsep` ve kısıtlı `mode=ipsep` için yerel çıktı, konumlar eşit olduğunda çalıştırmadan çalıştırmaya değişir (bir durumda 300 çalıştırmada 21 farklı sonuç çıktı). Port eşitlikleri oluşturulma sırasına göre sıralar ve yeni blokları her zaman ziyaret eder; bu yüzden çıktısı belirlenimcidir. Süpürme olaylarındaki eşitlikler libc++'ı izler: port, onun `std::sort` işlevinin bir portunu içerir; bu yüzden eşitlik sırası yerelle aynıdır. Denetlenen eşitlik durumlarında örneklenmiş bir yerel çalıştırmaya eşittir. Daha önce örneklenen 29 yerel sonucun hiçbiriyle eşleşmeyen 40 düğümlü durum (`dir1 n40`) açıklanmıştır: 332 yerel çalıştırmada kahinin `libvpsc.a` kütüphanesi 17 farklı çıktı verdi; yalnızca `Blocks` kümesini oluşturulma dizinine göre sıralayan yerel bir kopya ise 332 çalıştırmada 1 çıktı verdi ve port bununla bit düzeyinde aynıdır. Bu durumda farkın tamamı blokların adres sırasıdır; iddia yalnızca `dir1 n40` üzerinde ölçülmüştür (takip maddesi 110).

### `dim`, `dimen` ve `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato ve sfdp, her kipte C'nin `MAXDIM` (10) değeriyle sınırlı `dim` boyutta yerleşim yapar. Tek başına `dim=3` 3-B yerleşim yapar ama 2 koordinat yazar; tek başına `dimen=3`, `dim`'i 3 yapar ve 3 yazar; `dim=11 dimen=11` 10 yazar. z koordinatı yalnızca `pos` ve `z` öznitelikleriyle erişilebilir; `getLayout` değişmedi. fdp, circo, twopi, osage ve patchwork, C'nin zorladığı gibi 2-B kalır. 2-B üzerindeki `mode=hier`, taşınmış olan `opt_smart_init` ile (`constrained_majorization.c:95`, `stress.c:874`) (`dim`-1) boyutlu bir yerleşimden başlar; yönlü kenarı veya hiyerarşisi olmayan bir `mode=hier` grafı artık hata fırlatmak yerine çizilir. `mode=major start=self` hâlâ hata fırlatır. Oluşturucunun `GVRENDER_DOES_Z` dalı (`lib/common/emit.c:1660,2734`) taşınmadı: z çizen bir aygıt gerektirir ve buradaki hiçbir aygıt çizmez.

### Yerel çökmeler ve yığın adresine bağlı değişim (bölüm 10) {#native-crashes-and-heap-address-variation-part-10}

Her madde, yerelin ne yaptığını ve portun ne yaptığını belirtir.

- **`len=0.001` ile `mode=hier dim=3`.** Yerel bir sinyalle ölür: 19 düğümde 8 çalıştırmanın 3'ü (SIGBUS) ve 27 düğümde 8'in 8'i (SIGBUS, SIGSEGV, SIGTRAP). Yığın, `stress_majorization_kD_mkernel` altında `mfm_alloc`'tur; bu, yığın bozulmasını gösterir; tam yer kanıtlanmadı. Port çizer ve yerelin hayatta kaldığı yerde (19 düğüm, 8 çalıştırmanın 5'i) bayt bayt aynıdır.
- **fdp'nin aynı grafikteki ikinci yerleşimleri yerelde yığın adresleriyle değişir.** `deriveGraph` ve `genPorts` düğüm işaretçilerini karşılaştırır (`lib/fdpgen/layout.c:466,501,637`). Her biri 12 yerel çalıştırmada, `graphs-fdp`'nin `plain` olarak 2. çıktısı 2 sınıfa (1 ve 11 çalıştırma), `1581`'in `dot` olarak 2. çıktısı 2 sınıfa (8 ve 4 çalıştırma) düşer; port, `plain`'in 1 çalıştırmalık sınıfıyla bayt bayt aynıdır ve `dot`'un 4 çalıştırmalık sınıfına 5e-13 içindedir. Bu üç karşılaştırması `ND_id` üzerinde olacak şekilde yeniden derlenen yerel 8'de 8 tekrarlanır ve `plain`'de portla bayt bayt aynıdır. Yalnızca porta ait bir seçim: yerel `attach_attrs`, `undoClusterEdges` ile biter (`lib/common/output.c:403-404`). Portun `json` ve `json0` yazıcıları, C'nin yaptığı gibi yazmadan önce vekil düğümleri geri alır; `dot` ve `xdot` yazıcıları `__0:` vekil düğümlerini okur, bu yüzden onlarda geri alma işleme sırasında değil, bir sonraki yerleşimde çalışır.
  Fork issue'su: https://gitlab.com/knowvah/graphviz/-/work_items/4 (dal `fix/fdp-pointer-compare`).
- **Bir alt grafikte neato.** Yerel, test edilen tek grafiğin her iki alt grafiğini, yani sıradan bir alt grafiği ve bir kümeyi yerleştirirken 139 ile çıktı. Port çıktı döndürür.
- **Sayısız `sep` veya `esep`.** Boş bir değer, boşluklar ya da tek başına `+` için
  `sscanf` EOF döndürür ve `parseFactor` (`lib/neatogen/adjust.c:1019`) bunu başarı
  sayar: yerel program başlatılmamış iki sayıyla devam eder. Port öznitelikten kenar
  boşluğu okumaz, bu yüzden varsayılan kenar boşluğu geçerli olur.

### 2026-12 portlarında yerel çökmeler ve takılmalar {#native-crashes-port-gaps}

- **`overlap=prism` veya `false` ile `label_scheme=1` veya `3` (sfdp).** Yerel
  sürüm her çalıştırmada çöker: `get_edge_label_matrix`
  (`lib/sfdpgen/post_process.c`) bu şemalar için `x00`'ı boş bırakır ve
  `StressMajorizationSmoother_smooth` onu okur. Port `UNSUPPORTED_FEATURE` fırlatır.
  `2` ve `4` şemaları işlenir, ancak son ölçüldüğünde, GTS ile ([U13](#u13)), yerel
  sürümün kendisi bazı graflarda çalıştırmalar arasında değişiyordu.
- **Başka bir düğümün içinde başlayan bir kenarla `splines=compound` (fdp).** Yerel
  sürüm hiç bitmez: `Pobspath` (`lib/pathplan/cvt.c`) öncülü olmayan bir düğümden
  geriye doğru yürür ve `dad[-1]`'i okur. Port bu yürüyüşü bitirir ve kenarı çizer.
- **Kesme değerleri 2147483647'yi aşan kenar ağırlıkları (dot).** Yerel sürüm kesme
  değerlerini bir `int` içinde toplar (`treeupdate`, `lib/common/ns.c`). Böyle bir
  toplam başa sardığında yerel sürüm çoğu kez sonsuz döngüye girer veya çöker. Port
  tam toplamı tutar ve grafı çizer. Yerel sürümün de çizdiği yerlerde ikisi eşitti
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`neato -n2` veya `-n3` altında kenar etiketleriyle `ratio`.** Yerel sürüm zaten
  serbest bırakmış olduğu etiket metnini okur ve çöker. Port etiketleri korur.


### 11. bölümün sonuçları

- **`xdot` ve `dot` çıktısında uzun dizgiler (kapandı).** Yerel sürüm, tırnaklı bir değeri 128 sütundan sonra, ya da kök grafın `linelength` değeri 0 veya en az 60 ise ondan sonra, sondaki ters eğik çizgiyle böler (`lib/cgraph/write.c:160-195,670-677`). Port artık `_draw_` ailesinin dizgilerini aynı şekilde bölüyor ve yerel sürümle bayt bayt aynı.
- **Kümelere kenarı olan fdp `json` ve `json0` (kapandı).** Yerel sürüm, json yazmadan önce küme kenarı vekil düğümlerini geri alır (`lib/common/output.c:403`); port `__0:` vekil düğümlerini yazdırıyordu, artık önce geri alıyor. Yerel fdp 16.1.1, `2717` üzerinde her biçimde 139 ile çıkıyordu; 16.1.2 onu işler ve [#303](https://github.com/knowvah/dot-engine/issues/303)'ten beri portun `json` çıktısı yerelin çoğunluk yerleşimine eşittir (yerelin `2717`'si 16.1.2'de ikisi arasında değişiyordu; 16.1.3 yalnızca bunu verir).
- **2-D `mode=sgd` (kabul edildi, A1).** Port, `lib/neatogen/sgd.c:223` konumundaki macOS libm `hypot`'unu `src/common/libm-hypot.ts` ile modeller. Yerleşim, `exp`'in (`sgd.c:216`) son bitinde yerel sürümden hâlâ ayrılır; denenen grafta en fazla 0,01 nokta. Bir macOS `exp` modeli planlanmıyor (#133, PR 119). Bir terimin iki düğümü çakıştığında yerleşim, yereldeki gibi NaN olur ([#208](https://github.com/knowvah/dot-engine/issues/208); bkz. [A6b](#a6b-degenerate-nan-layout)).
- **Kökünden önce işlenen alt graf, fdp ve osage (kapandı).** Yerel sürüm saklanan öznitelik değerlerini yazdırır (sonraki bir işleme, öncekinin `_draw_`, `_ldraw_` ve `xdotversion` değerlerini korur), `inf` ve `nan` değerlerini C'nin printf'i gibi yazdırır ve her kenarın spline kutusunu sayfa kırpmasına karşı sınar (`edge_in_box`, `lib/common/emit.c:2692`). Port artık üçünü de yapıyor ve fdp'nin kendi kayması dışında (bir küme sınırlayıcı kutusu değeri, 1.6e-11 ve -3.3e-11) yerel sürüme eşit. Yerel fdp'nin kendisi yığın adreslerine göre değişir (`lib/fdpgen/layout.c:466,501,637`), `graphs-fdp`'nin ilk işlemesi de dahil; bu yüzden karşılaştırma bu karşılaştırmaları çıkarılmış yerel sürümü kullanır. Yan etki olarak `1581` svg olarak, etiketli kendi kendine döngüler için yerel sürümdeki gibi iki boş `<g id="edgeN">` grubu kazanır.

---

## Bilerek taşınmayanlar (hedef dışı) {#intentionally-not-ported-non-goals}

Bunlar hata değil, bilinçli kapsam sınırlarıdır. Kitaplık **SVG**'yi hedefler
(artı `json` / `xdot` / `dot` / `plain` / imagemap ara metin biçimleri).

- **Diğer çıktı biçimleri.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS ve
  GUI/etkileşimli arka uçlar kapsam dışıdır. Raster gerekiyorsa SVG çıktısını
  kullanın ve aşağı akışta dönüştürün.
- **SVG için `page=` sayfalama.** Yerel `dot` da SVG'yi sayfalamaz (SVG aygıtı hiçbir
  sayfalama bayrağı ayarlamaz), bu yüzden `page=` her iki uygulamada da bu yolda
  işlemsizdir — burada yalnızca yaygın bir kafa karışıklığı noktası olduğu için
  belgelenmiştir.
- **`gvpr`** (graf işleme betik dili) — kapsam dışı.
- **C++ kolaylık sarmalayıcıları** (`cgraph++`, `gvc++`) — önce C API'si taşınır;
  istenirse deyimsel TypeScript kolaylık katmanı ayrı bir paket olurdu.
- **Tarayıcı metin ölçümünde `fontnames=svg|ps`.** Bir tarayıcıda canvas ölçücü,
  yazı tipini PostScript takma adının `fontnames=native` aile listesinden kurar
  (`Times-Roman` → `Times, serif`); SVG yayıcısının varsayılan olarak işlediği aynı
  yüz. `TextMeasurer` graf bağlamı taşımaz; bu yüzden `fontnames=svg` veya
  `fontnames=ps` ayarlayan graflar yerel listeye göre ölçülürken SVG svg/ps ailesini
  adlandırır. CSS'in tanımlamadığı takma ad ağırlıkları (`book`, `demi`, `light`,
  `medium`, `roman`) C'deki gibi olduğu gibi yayılır; tarayıcılar onları yok sayar ve
  normal ağırlığı işler, ölçücü de eşleşmek için normal ağırlığı ölçer. Node çıktısı
  etkilenmez (canvas ölçücüyü hiç kullanmaz).
- **Çok graflı girdi ve boş girdinin `NULL` değeri.** `parse` ve `renderSvg`, tek bir
  DOT dizgesini cgraph'ın `agmemread` işlevinin yaptığı gibi okur. İlk grafın kapanış
  süslü parantezinden sonra `endgraph` (`lib/cgraph/grammar.y`), bir dosya sonu
  belirteci geri iten `aglexeof` işlevini (`lib/cgraph/scan.l`) çağırır; böylece o
  parantezden sonra hiçbir şey sözcüksel çözümlenmez: sondaki metin, sonlandırılmamış
  dizgeler veya yorumlar ve ek graflar hata ya da uyarı verilmeden yok sayılır. `dot`
  CLI ise bunun yerine `agread` işlevini yeniden çağırır ve bir dosyadaki her grafı
  işler; bu yüzden iki graflı bir dosya orada iki SVG belgesi, burada ise bir belge
  verir (portun çıktısı, çok graflı derlem dosyaları `1845`, `2835` ve `graphs-multi`
  üzerinde CLI'ın ilk belgesiyle eşleşir; bu dosyalar karantinada kalır). Birden çok
  grafı işlemek için kaynağı bölün ve graf başına bir kez `renderSvg` çağırın. Boş veya
  yalnızca yorumdan oluşan girdide `agmemread` `NULL` döndürür ve CLI hiçbir şey
  yazdırmaz; `parse` bunun yerine boş bir yönsüz graf döndürür ve `renderSvg` onu işler,
  çünkü API her çağrıda bir `Graph` ve bir SVG döndürür.
- **Bir yerleşim hatasından sonra işlemeyi atlamak.** graphviz 16.1.2'den beri
  `dot` komutu, yerleşim bir hata bildirdiğinde hiçbir şey yazmaz ve 1 koduyla
  çıkar. Hiçbir kitaplık işlevi bunu yapmaz; bu yüzden port, libgvc'nin `gvLayout`
  ve `gvRender` ile yaptığı gibi işler ve hatayı `console.error` veya `agseterrf`
  üzerinden bildirir ([16.1.2 işleme atlama](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Tarayıcı güvenli eşdeğerlerle değiştirilen yerel mekanikler**: dinamik eklenti
  yükleme (`dlopen`) statik motor/işleyici kaydıyla değiştirilir; dosya sistemi
  okumaları (yazı tipleri, görseller, yapılandırma) çağıran tarafından sağlanan
  geri çağrılarla (örn. `setImageSizer`) değiştirilir. Davranış korunur; mekanizma
  farklıdır.

- **Görüntü türü ve `imagepath` uyarıları.** Yalnızca `setImageSizer` üzerinden bilinen bir görüntünün (resolver baytları olmadan) türü yoktur; bu nedenle `No loadimage plugin` uyarısını yazdırmaz. Yerel sürüm dosyayı her zaman okur ve bu yüzden türü her zaman bilir. `GV_FILE_PATH` ve `SERVER_NAME` dikkate alınmaz ve ana bilgisayara `imagepath` `<dir>/<name>` adı hiçbir zaman sorulmaz.

---

## Bir farklılığı bildirme {#reporting-a-divergence}

C'den farklı olan ve yukarıdaki kabul edilen bir fark **olmayan**, `PARITY-dot.md`
içinde bulunmayan ve hedef dışı olmayan bir çıktı bulursanız, bu bildirmeye değer bir
hatadır — C kaynağı belirtimdir ve listelenmemiş farklar kabul edilmiş davranış değil,
kusur olarak ele alınır.
