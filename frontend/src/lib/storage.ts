import 'server-only';

import path from 'node:path';

import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises';

// Runtime-managed media is provisioned separately from the compiled application.
const storageRoot = path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR || path.join(process.cwd(), 'storage'));

export type StorageArea = 'images' | 'digital' | 'avatars';

function resolveStoragePath(area: StorageArea, key: string) {
  const validKey = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.[a-z0-9]+$/i;

  if (!validKey.test(key)) {
    throw new Error('Invalid storage key');
  }

  return path.join(/*turbopackIgnore: true*/ storageRoot, area, key);
}

export async function saveStorageFile(area: StorageArea, key: string, content: Buffer) {
  await mkdir(path.join(/*turbopackIgnore: true*/ storageRoot, area), { recursive: true });

  await writeFile(/*turbopackIgnore: true*/ resolveStoragePath(area, key), content, { flag: 'wx', mode: 0o600 });
}

export async function readStorageFile(area: StorageArea, key: string) {
  return readFile(/*turbopackIgnore: true*/ resolveStoragePath(area, key));
}

export async function deleteStorageFile(area: StorageArea, key: string) {
  try {
    await unlink(/*turbopackIgnore: true*/ resolveStoragePath(area, key));
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
      return;
    }

    throw error;
  }
}
