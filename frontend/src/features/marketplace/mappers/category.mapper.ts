import type { Category, CategoryIcon, ProductAttributeKey } from '../types/marketplace';

interface DatabaseCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  attributeKeys: string[];
}

const allowedIcons = new Set<string>([
  'book-open',
  'laptop',
  'calculator',
  'notebook-pen',
  'pencil-ruler',
  'cpu',
  'layout-grid',
]);

const allowedAttributes = new Set<string>([
  'brand',
  'model',
  'author',
  'publisher',
  'edition',
  'isbn',
  'calculatorType',
  'manufacturer',
  'reference',
  'technicalSpecifications',
  'includedAccessories',
  'includedComponents',
  'materialType',
  'dimensions',
  'additionalDetails',
]);

export function mapCategory(category: DatabaseCategory): Category {
  const icon =
    category.icon && allowedIcons.has(category.icon)
      ? (category.icon as CategoryIcon)
      : 'layout-grid';

  const attributeKeys = category.attributeKeys.filter(
    (attribute): attribute is ProductAttributeKey => allowedAttributes.has(attribute),
  );

  return {
    id: category.id,
    name: category.name,
    slug: category.slug,

    description: category.description ?? '',

    icon,
    attributeKeys,
  };
}
