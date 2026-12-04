# Component map: files touched by #314

```plantuml
@startuml
package "test/corpus (harness)" {
  [walkers: survey, dot/json/map/plain/xdot/format/engine walks] as WK
  [tools: attribute-divergence, carried-selfcheck,\noracle-error-classifier, probe-fixture,\nzz-rebucket-tmp, capture-native, bench] as TL
  [oracle-env.ts\n(oracleCacheRoot + NATIVE_INVOCATION)] as OE
  [render-one*.ts workers] as RW
  [corpus-image-sizer.ts (new)] as CIS
  [native-cwd.test.ts (new)] as NCT
  [known-divergences-examples.test.ts] as KDT
}
package "src (unchanged)" {
  [setImageSizer / safefile / image-type] as SRC
}
[docs/known-divergences.md] as DOC
[native dot (carried 16.1.2)] as DOT

WK --> DOT : spawn, cwd = corpus root
TL --> DOT : spawn, cwd = corpus root
WK --> OE : cache paths (salted)
WK --> RW : spawn port render
RW --> CIS : register before render
CIS --> SRC : setImageSizer, imagetype
NCT ..> WK : scans for cwd
NCT ..> TL : scans for cwd
KDT ..> DOC : roster and counts
@enduml
```
