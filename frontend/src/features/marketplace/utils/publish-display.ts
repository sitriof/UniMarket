// Progress is a visual aid, not a replacement for server-side validation.
export type PublishProgressInput = {
  categorySelected: boolean; title: string; description: string; price: string;
  type: 'physical' | 'digital'; stock: string; language: string;
};
export function integerInRange(value: string, min: number, max: number) {
  const number = Number(value);
  return value.trim() !== '' && Number.isInteger(number) && number >= min && number <= max;
}
export function publishProgress(input: PublishProgressInput) {
  const titleLength = input.title.trim().length;
  const descriptionLength = input.description.trim().length;
  const languageLength = input.language.trim().length;
  const checks = [
    { label: 'Categoría', target: 'publicacion-datos', done: input.categorySelected },
    { label: 'Título', target: 'publicacion-datos', done: titleLength >= 5 && titleLength <= 150 },
    { label: 'Descripción', target: 'publicacion-datos', done: descriptionLength >= 20 && descriptionLength <= 5000 },
    { label: 'Precio', target: 'publicacion-datos', done: integerInRange(input.price, 1000, 100000000) },
    { label: input.type === 'physical' ? 'Inventario' : 'Idioma', target: 'publicacion-detalles', done: input.type === 'physical' ? integerInRange(input.stock, 1, 1000) : languageLength >= 2 && languageLength <= 50 },
  ];
  const completed = checks.filter(check => check.done).length;
  return { checks, completed, total: checks.length, percentage: Math.round(completed / checks.length * 100) };
}
