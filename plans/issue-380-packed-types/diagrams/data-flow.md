# Data flow: build, pack, consumer compile

```plantuml
@startuml
actor CI
participant "npm run build" as build
participant "packed-types-check.sh" as check
participant "npm pack" as pack
participant "scratch consumer" as cons
participant "tsc (skipLibCheck false)" as tsc

CI -> build : after typecheck
build -> build : parser:regen, esbuild, tsc, cp dot.d.ts
CI -> check : npm run check:packed-types
check -> pack : --pack-destination $WORK
pack --> check : knowvah-dot-engine-*.tgz
check -> cons : extract to node_modules/@knowvah/dot-engine
check -> cons : write package.json, tsconfig.json, consumer.ts
check -> tsc : -p tsconfig.json
tsc --> check : exit 0, or TS2307 / TS2578
check --> CI : exit status
@enduml
```
