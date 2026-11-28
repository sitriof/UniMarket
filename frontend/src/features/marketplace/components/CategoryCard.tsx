import {
  BookOpen,
  Calculator,
  Cpu,
  Laptop,
  LayoutGrid,
  NotebookPen,
  PencilRuler,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';

import type { Category, CategoryIcon } from '../types/marketplace';

const categoryIcons: Record<CategoryIcon, LucideIcon> = {
  'book-open': BookOpen,
  laptop: Laptop,
  calculator: Calculator,
  'notebook-pen': NotebookPen,
  'pencil-ruler': PencilRuler,
  cpu: Cpu,
  'layout-grid': LayoutGrid,
};

interface CategoryCardProps {
  readonly category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const Icon = categoryIcons[category.icon];

  return (
    <Link
      href={`/productos?categoria=${category.slug}`}
      className="group flex h-full flex-col items-center gap-4 rounded-xl border border-border bg-surface p-5 text-center transition-colors hover:border-primary-hover hover:bg-accent"
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-accent transition-colors group-hover:bg-primary sm:size-16">
        <Icon className="size-7 text-secondary" aria-hidden="true" />
      </div>

      <span className="text-sm font-semibold text-foreground">{category.name}</span>
    </Link>
  );
}
