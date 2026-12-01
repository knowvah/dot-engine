# Component map: modules touched

```plantuml
@startuml
package "src/render" {
  [xdot-public.ts\ngetDrawOps] as X #lightyellow
  [xdot-public.clusters.test.ts] as T #lightgreen
  [xdot-public.test.ts] as T0 #lightyellow
}
package "src" {
  [parser/index.ts\nparse] as P
  [model/graph.ts\nseededAttrs] as G
  [xdot/index.ts\nparseXDot] as XD
}
package "docs-site" {
  [guide/xdot-drawops.md\n+ 23 locales] as D #lightyellow
}
package "plans/issue-203-drawops-clusters/harness" {
  [expected-ops.mts] as E
  [compare-drawops.sh\nsurvey-drawops.sh] as C
}
T --> X : tests
T0 --> X : tests
X --> P : re-parse xdot
X --> G : reads seededAttrs
X --> XD : parse draw strings
D ..> X : documents order
C --> X : via bundle
C --> E : expected stream
E --> XD : parse native strings
@enduml
```

Yellow: modified. Green: new.
