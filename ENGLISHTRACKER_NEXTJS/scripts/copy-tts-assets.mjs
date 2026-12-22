/**
 * The voice worker (public/tts/kokoro-worker.mjs) runs outside the app bundle, so its two libraries are copied
 * next to it before every dev start and build.
 */
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const out = new URL('public/tts/vendor/', root);
const files = {
  'onnxruntime-web/dist/ort.wasm.min.mjs': 'ort.wasm.min.mjs',
  'onnxruntime-web/dist/ort-wasm-simd-threaded.mjs': 'ort-wasm-simd-threaded.mjs',
  'onnxruntime-web/dist/ort-wasm-simd-threaded.wasm': 'ort-wasm-simd-threaded.wasm',
  'phonemizer/dist/phonemizer.js': 'phonemizer.mjs',
};

await mkdir(out, { recursive: true });
await Promise.all(
  Object.entries(files).map(([from, to]) => copyFile(fileURLToPath(new URL(`node_modules/${from}`, root)), fileURLToPath(new URL(to, out)))),
);
