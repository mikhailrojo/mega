import { MANIFEST_PATH, PACKS_BASE_URL, PACKS_PATH } from '../constants/config';
import type { Manifest } from './types';

const MANIFEST_REQUEST_FAILED = 'MANIFEST_REQUEST_FAILED';
const INVALID_MANIFEST = 'INVALID_MANIFEST';

const isManifest = (value: unknown): value is Manifest =>
  typeof value === 'object' &&
  value !== null &&
  'version' in value &&
  typeof value.version === 'string' &&
  'languages' in value &&
  Array.isArray(value.languages);

export const getManifest = async (): Promise<Manifest> => {
  const response = await fetch(`${PACKS_BASE_URL}${MANIFEST_PATH}`);
  if (!response.ok) {
    throw new Error(MANIFEST_REQUEST_FAILED);
  }
  const body: unknown = await response.json();
  if (!isManifest(body)) {
    throw new Error(INVALID_MANIFEST);
  }
  return body;
};

export const getPackUrl = (file: string): string =>
  `${PACKS_BASE_URL}${PACKS_PATH}${encodeURIComponent(file)}`;
