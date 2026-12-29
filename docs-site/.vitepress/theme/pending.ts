// SPDX-License-Identifier: EPL-2.0
/**
 * The language switcher links `/docs/x` to `/de/docs/x`, also while German does
 * not have that page yet. VitePress shows a 404 there, so go to the start page
 * of that language, whose nav leads to the English docs.
 */

/** The part of VitePress's router that this needs. */
interface RouterLike {
  go: (href?: string) => Promise<void>;
  onBeforeRouteChange?: (href: string) => unknown;
}

/** Directories that a locale does not have yet: `{ de: ['docs/'] }`. */
type PendingByPrefix = Readonly<Record<string, readonly string[]>>;

/** Where to go in place of `href`, or null when its page is not pending. */
export function pendingTarget(href: string, pendingByPrefix: PendingByPrefix): string | null {
  const [, prefix = '', rest = ''] = /^\/([^/]+)\/([^?#]*)/.exec(href) ?? [];
  const pending = pendingByPrefix[prefix]?.some((dir) => `${rest}/`.startsWith(dir));
  return pending ? `/${prefix}/` : null;
}

export function leavePendingPages(router: RouterLike, pendingByPrefix: PendingByPrefix): void {
  router.onBeforeRouteChange = async (href) => {
    const target = pendingTarget(href, pendingByPrefix);
    if (target === null) return true;
    await router.go(target);
    return false;
  };
}
