<!-- SPDX-License-Identifier: EPL-2.0 -->

# How the check catches the next unexported type

```plantuml
@startuml
actor Developer
participant "npm test" as Test
participant typedoc
participant "typedoc.json" as Conf
Developer -> Test : adds a public member of type Foo
Test -> typedoc : --validation.notExported\n--treatValidationWarningsAsErrors
typedoc -> Conf : intentionallyNotExported
alt Foo is exported by an entry
  typedoc --> Test : no warning, exit 0
else Foo is in the list
  typedoc --> Test : no warning, exit 0
else neither
  typedoc --> Test : "Foo ... is referenced by ..."
  Test --> Developer : fails: export Foo, or list it
end
alt a listed type is no longer referenced or is now exported
  typedoc --> Test : "marked as intentionally not exported, but ..."
  Test --> Developer : fails: remove it from the list
end
@enduml
```
