# Components

```plantuml
@startuml
package "test/corpus" {
  [oracle-patches 0027, 0028] as P
  [accepted registries] as R
}
package "src/pathplan" {
  [triang.ts] as T
  [shortest.ts] as S
  [visibility.ts] as V
}
package "src/common" {
  [fma, dist2, fmin, fmax] as C
}
[neato multispline.ts] as M
[splines-routespl.ts] as D
P ..> S : specifies
P ..> T : specifies
S --> T : sign of area2, isdiagonal
T --> V : area2
S --> C : fused arithmetic
M --> S : multi-edges of circo, twopi, neato, fdp, sfdp
D --> S : single edges
R ..> M : sfdp 241_0 retired
@enduml
```
