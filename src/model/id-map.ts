// SPDX-License-Identifier: EPL-2.0

/**
 * The ids cgraph gives objects without a name of their own, and the map from a
 * local name to its id: `id.c`'s default allocator and `imap.c`.
 *
 * In C an object's identity is a number. A name becomes the address of its
 * interned string, which is even; an object with no name, or with one that
 * starts with LOCALNAMEPREFIX, gets the next odd number, and such a name is
 * recorded here so that a second use finds the same object. In the port the
 * name itself is the identity, so only the odd ids and the records are kept.
 *
 * The end of a parse drops the records, and a parsed local name is then
 * `%<id>` for good. One limit follows: an API call that asks such a graph for a
 * node or subgraph named `%3` finds the one whose id is 3, where C makes
 * another under the recorded name `%3`.
 *
 * @see lib/cgraph/id.c
 * @see lib/cgraph/imap.c
 */

import type { AttrKind } from './graph.js';

/**
 * The `clos` part of one root graph that names objects.
 * @see lib/cgraph/cgraph.h:Agclos_s (lookup_by_name, lookup_by_id)
 * @see lib/cgraph/id.c:idopen
 */
export class IdMap {
  /** @see lib/cgraph/id.c:state_t (`counter`) */
  private counter = 0;

  /**
   * The recorded names of each kind, html mark included: C compares interned
   * pointers, and `<%x>` and `"%x"` are two strings.
   * @see lib/cgraph/imap.c:namecmpf, idcmpf
   */
  private readonly byName: Readonly<Record<AttrKind, Map<string, number>>> = {
    graph: new Map(), node: new Map(), edge: new Map(),
  };

  /**
   * The next anonymous id. Every nameless root, subgraph, node and edge takes
   * one, in the order they are made; a named object takes none.
   * @see lib/cgraph/id.c:idmap (`*id = st->counter * 2 + 1`)
   */
  nextAnonId(): number {
    return this.counter++ * 2 + 1;
  }

  /**
   * The id of a name that starts with LOCALNAMEPREFIX: the recorded one, else
   * with `create` a new one, which is recorded. null when there is none.
   * @see lib/cgraph/id.c:agmapnametoid
   * @see lib/cgraph/imap.c:aginternalmaplookup
   */
  localId(kind: AttrKind, name: string, create: true): number;
  localId(kind: AttrKind, name: string, create: false): number | null;
  localId(kind: AttrKind, name: string, create: boolean): number | null {
    const found = this.byName[kind].get(name);
    if (found !== undefined) return found;
    if (!create) return null;
    const id = this.nextAnonId();
    this.insert(kind, name, id);
    return id;
  }

  /** Record `name` as the name of `id`. @see lib/cgraph/imap.c:aginternalmapinsert */
  insert(kind: AttrKind, name: string, id: number): void {
    this.byName[kind].set(name, id);
  }

  /**
   * Whether `name` is recorded, so that `agnameof` finds the text itself.
   * @see lib/cgraph/imap.c:aginternalmapprint, find_isym
   */
  holds(kind: AttrKind, name: string): boolean {
    return this.byName[kind].has(name);
  }

  /**
   * Drop the records. Every recorded name starts with LOCALNAMEPREFIX, so this
   * is all of them.
   * @see lib/cgraph/imap.c:aginternalmapclearlocalnames
   */
  clearLocalNames(): void {
    for (const names of Object.values(this.byName)) names.clear();
  }
}
