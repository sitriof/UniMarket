'use client';

/** Full document navigation intentionally resets client state and reloads the server session.
 * Keep this for auth changes, expired sessions and publication flows using flash messages.
 * Ordinary navigation should continue to use Next Link or the router.
 */
export function hardNavigate(path: string): void {
  window.location.assign(path);
}
