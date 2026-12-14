# Data flow: from a written name to a printed one

```plantuml
@startuml
title After this mission (as id.c and imap.c)
start
:name as written;
if (no name, or starts with %?) then (yes)
  if (recorded for this kind?) then (yes)
    :same id;
  else (no)
    :next odd id;
    if (has text?) then (yes)
      :record text -> id;
    endif
  endif
  if (graph came from parse?) then (yes)
    :endgraph clears the records;
    :prints %<id>, or no key for an edge;
  else (built with the API)
    :prints the text, or %<id> if it had none;
  endif
else (no)
  :the text is the identity;
  :prints the text;
endif
stop
@enduml
```

Names that print as `%<id>` share one buffer in C: two in one message print the
same text (AD-5).
