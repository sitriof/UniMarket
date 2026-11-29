import spec from '@/features/docs/openapi.json';

export function GET() {
  return Response.json(spec, {headers: {'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}});
}
