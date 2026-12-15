<!-- SPDX-License-Identifier: EPL-2.0 -->

# How a docs check runs, and how a fence edit reaches the locales

```plantuml
@startuml
participant "vitest" as V
participant "api-signatures.test" as T
participant "api-docs helper" as H
participant "TypeScript program\n(virtual host)" as P
participant "src entries" as S
V -> T : run
T -> H : docFences(api.md)
H --> T : declaration fences + lines
T -> H : compileVirtual({ check.ts })
H -> P : createProgram(paths → src)
P -> S : resolve exports
P --> H : diagnostics
H --> T : { file, line, code, message }[]
T --> V : pass, or fail naming api.md:<line>
@enduml
```

```plantuml
@startuml
actor Executor as E
participant "English page" as En
participant "mirror-fences.mjs" as M
participant "git show <base>:…" as G
participant "23 locale pages" as L
participant "translation-lint" as TL
E -> En : edit fence
E -> M : run <base>
M -> G : base English + base locale pages
M -> M : LCS-align base vs current English fences
M -> L : rewrite fences only (prose, sourceHash untouched)
M -> M : self-check prose == base prose
E -> TL : npx vitest run translation-lint
TL --> E : fences equal English: pass
@enduml
```
