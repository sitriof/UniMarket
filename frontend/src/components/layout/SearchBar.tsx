import { Search } from 'lucide-react';
import Form from 'next/form';

import { cn } from '@/lib/utils';

interface SearchBarProps {
  className?: string;
}

export function SearchBar({ className }: SearchBarProps) {
  return (
    <Form
      action="/productos"
      role="search"
      aria-label="Buscar en UniMarket"
      className={cn(
        'flex w-full min-w-0 items-center',
        'overflow-hidden rounded-lg bg-surface',
        'ring-1 ring-inset ring-border',
        'focus-within:ring-2 focus-within:ring-primary',
        className,
      )}
    >
      <label htmlFor="site-search" className="sr-only">
        Buscar productos
      </label>

      <input
        id="site-search"
        name="q"
        type="search"
        placeholder="¿Qué estás buscando?"
        maxLength={120}
        className="h-12 min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-muted"
      />

      <button
        type="submit"
        aria-label="Buscar productos"
        className="flex h-12 w-14 shrink-0 items-center justify-center bg-primary text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-secondary focus-visible:-outline-offset-4"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
    </Form>
  );
}
