import { EquirectangularReflectionMapping, type DataTexture } from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

const loading = new Map<string, Promise<DataTexture>>();
const ready = new Map<string, DataTexture>();

/** Starts loading an HDRI once; later calls reuse it. Failures are logged and retried later. */
export function requestHdri(url: string) {
  if (loading.has(url)) return;
  const request = new HDRLoader()
    .loadAsync(url)
    .then((texture) => {
      texture.mapping = EquirectangularReflectionMapping;
      ready.set(url, texture);
      return texture;
    })
    .catch((error: unknown) => {
      console.error('Could not load sky', url, error);
      loading.delete(url);
      throw error;
    });
  request.catch(() => undefined);
  loading.set(url, request);
}

/** The texture if it has finished loading, otherwise null. */
export function readyHdri(url: string): DataTexture | null {
  return ready.get(url) ?? null;
}
