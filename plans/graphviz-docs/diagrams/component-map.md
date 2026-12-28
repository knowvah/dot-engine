<!-- SPDX-License-Identifier: EPL-2.0 -->
# Components (proposed)

```plantuml
@startuml
component "catalog/*.json" as cat
component "docs/*.md" as pages
component "sample-fence.ts" as fence
component "KeywordFacts / KeywordIndex" as facts
component "DotSample.vue" as sample
component "Playground.vue" as play
component "use-dot-editor.ts" as editor
component "src/index.ts (renderSvg)" as engine
component "test/docs" as tests
pages --> fence : dot sample blocks
fence --> sample : engine, source
pages --> facts : keyword id
facts --> cat : reads
sample --> editor : uses
play --> editor : uses
editor --> engine : renders with
tests --> cat : checks coverage
tests --> pages : renders samples
@enduml
```
