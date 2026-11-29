import 'server-only';

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');

  if (!origin) {
    return false;
  }

  const expectedOrigin = process.env.APP_ORIGIN ?? new URL(request.url).origin;

  return origin === expectedOrigin;
}
