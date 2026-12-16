# Component map: issue #380

```plantuml
@startuml
component "src/parser/dot.pegjs" as peg
component "peggy (parser:regen)" as peggy
artifact "src/parser/dot.d.ts" as srcdts
component "tsc -p tsconfig.build.json" as tsc
artifact "dist/errors.d.ts" as errdts
artifact "dist/parser/dot.d.ts\n(new: copied by build:types)" as distdts
component "test/tools/packed-types-check.sh\n(new)" as check
component "ci.yml job ci / publish:check" as ci

peg --> peggy : grammar
peggy --> srcdts : --dts
tsc --> errdts : emits; imports ./parser/dot.js
srcdts --> distdts : cp (AD-1)
errdts --> distdts : resolves to
ci --> check : runs after build
check --> errdts : compiles a consumer against
@enduml
```
