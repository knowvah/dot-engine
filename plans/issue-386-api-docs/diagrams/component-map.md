<!-- SPDX-License-Identifier: EPL-2.0 -->

# Components touched by #386

```plantuml
@startuml
skinparam componentStyle rectangle
package "src/ (comments only)" {
  [index.ts / api/index.ts / render/index.ts] as Entries
  [api/geometry, builder, read-graph] as ApiSrc
  [xdot/types, parser, async, errors, gvc, common] as RestSrc
}
package "docs-site/guide (English)" {
  [api.md] as Api
  [types.md] as Types
  [overview.md, recipes.md, samples pages] as Pages
}
package "docs-site/<23 locales>/guide" {
  [locale copies] as Locales
}
package "test/" {
  [helpers/api-docs.ts] as Helper
  [docs/api-signatures.test.ts] as Sig
  [docs/api-exports.test.ts] as Exp
  [docs/api-samples.test.ts] as Sam
  [docs/api-typedoc.test.ts] as Tdoc
  [docs/translation-lint.test.ts (unchanged)] as Lint
}
[harness/mirror-fences.mjs] as Mirror
[typedoc (devDependency)] as Typedoc

Sig --> Helper : uses
Exp --> Helper : uses
Sam --> Helper : uses
Helper --> Entries : compiler API reads exports
Sig --> Api : reads declaration fences
Exp --> Api : looks for names
Exp --> Types : looks for names
Sam --> Pages : compiles importing fences
Tdoc --> Typedoc : spawns --emit none
Typedoc --> ApiSrc : validates comments
Typedoc --> RestSrc : validates comments
Mirror --> Locales : copies changed fences
Lint --> Locales : compares fences with English
@enduml
```
