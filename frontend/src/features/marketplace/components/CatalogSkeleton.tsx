export function CatalogSkeleton() {
  return (
    <div role="status" aria-label="Cargando catálogo de productos">
      <span className="sr-only">Cargando productos, por favor espera.</span>

      <div
        aria-hidden="true"
        className="grid gap-6 motion-safe:animate-pulse lg:grid-cols-[260px_minmax(0,1fr)]"
      >
        {/* Filters skeleton */}
        <div className="h-fit space-y-6 rounded-xl border border-border bg-surface p-5">
          <div className="h-6 w-24 rounded bg-border" />

          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="space-y-3">
              <div className="h-4 w-28 rounded bg-border" />

              <div className="h-11 w-full rounded-lg bg-border" />
            </div>
          ))}

          <div className="h-11 rounded-lg bg-border" />
        </div>

        {/* Products skeleton */}
        <div>
          <div className="mb-3 h-6 w-48 rounded bg-border" />

          <div className="mb-6 h-4 w-32 rounded bg-border" />

          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-border bg-surface"
              >
                <div className="aspect-square bg-border" />

                <div className="space-y-4 p-4">
                  <div className="h-3 w-20 rounded bg-border" />

                  <div className="h-5 w-full rounded bg-border" />

                  <div className="h-6 w-24 rounded bg-border" />

                  <div className="h-3 w-28 rounded bg-border" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
