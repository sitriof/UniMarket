/** Exact home match; other sections also match descendants, not similarly named routes. */
export function isNavigationActive(pathname: string | null, href: string): boolean {
  return pathname !== null && (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));
}
