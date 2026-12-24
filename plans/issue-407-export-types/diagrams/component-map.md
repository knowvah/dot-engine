<!-- SPDX-License-Identifier: EPL-2.0 -->

# Components touched by #407

```plantuml
@startuml
skinparam componentStyle rectangle
package "src/ entries (type exports)" {
  [index.ts] as Root
  [api/index.ts] as Api
  [render/index.ts] as Render
}
package "src/ declarations (comments only)" {
  [errors.ts, gvc/context.ts, async/sanitize.ts] as RootSrc
  [model/* (unchanged)] as Model
  [xdot/types.ts] as Xdot
}
package "checks" {
  [typedoc.json] as Conf
  [api-typedoc.test.ts] as T1
  [api-exports.test.ts] as T2
  [api-signatures.test.ts] as T3
  [packed-types-check.sh] as T4
}
[docs-site/guide/api.md, types.md] as Docs

Root --> Api : export *
Root --> Render : export *
Root --> RootSrc : export type
Api --> Model : export type
Render --> Xdot : export type
T1 --> Conf : runs typedoc with
T1 --> Root : no unexported or undocumented type
T2 --> Docs : every export is named
T2 --> Root : the 19 are exported where AD-3 says
T3 --> Docs : fences match the source
T4 --> Root : the packed .d.ts files resolve
@enduml
```
