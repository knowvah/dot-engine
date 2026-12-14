<!-- SPDX-License-Identifier: EPL-2.0 -->

# From a C expression to a ledger row to the port

```plantuml
@startuml
participant "C source\n(carried 16.1.3)" as C
participant "clang front end" as F
participant "fma-sites.py" as S
participant "ledger/T<n>.tsv" as L
participant "linked dylib" as D
participant "port function" as P
participant "compare.mjs" as X

C -> F : a * b + c in one expression
F -> S : llvm.fmuladd with line and column
S -> L : one row per operator
alt reduction in a loop
  L -> D : read the loop
  D -> L : vector or fused
else any other row
  L -> P : fused, exact, already, no-port
end
P -> X : base and head renders
C -> X : native renders
X -> L : a line lost: AD-5
@enduml
```
