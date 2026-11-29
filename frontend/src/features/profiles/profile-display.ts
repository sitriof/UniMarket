export type ProfileFields = { bio: string; publicProgram: string; publicFaculty: string };
export const maxPhotoBytes = 5 * 1024 * 1024;
export function normalizeProfile(fields: ProfileFields): ProfileFields {
  return { bio: fields.bio.trim(), publicProgram: fields.publicProgram.trim(), publicFaculty: fields.publicFaculty.trim() };
}
export function profileChanged(a: ProfileFields, b: ProfileFields) {
  const x = normalizeProfile(a), y = normalizeProfile(b);
  return x.bio !== y.bio || x.publicProgram !== y.publicProgram || x.publicFaculty !== y.publicFaculty;
}
export function profileCompletion(fields: ProfileFields, hasPhoto: boolean) {
  const clean = normalizeProfile(fields);
  const items = [{ label: 'Fotografía', done: hasPhoto }, { label: 'Programa académico', done: !!clean.publicProgram }, { label: 'Facultad', done: !!clean.publicFaculty }, { label: 'Biografía', done: !!clean.bio }];
  const completed = items.filter(item => item.done).length;
  return { items, completed, percent: Math.round(completed / items.length * 100) };
}
export function photoError(file: { size: number; type: string }): string | null {
  if (file.size <= 0) return 'La imagen está vacía.';
  if (file.size > maxPhotoBytes) return 'La imagen supera el límite de 5 MB.';
  if (file.type && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Selecciona una imagen JPG, PNG o WebP.';
  return null;
}
