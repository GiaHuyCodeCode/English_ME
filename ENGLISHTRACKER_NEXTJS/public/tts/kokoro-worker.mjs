/**
 * Runs the Kokoro-82M voice model in the teacher's browser.
 * In:  { type: 'load' } | { type: 'say', id, text, voice, speed }
 * Out: { type: 'progress', loaded, total } | { type: 'ready' } | { type: 'clip', id, pcm } | { type: 'error', id?, message }
 */
import * as ort from './vendor/ort.wasm.min.mjs';
import { phonemize } from './vendor/phonemizer.mjs';
import { MAX_TOKENS, toPhonemes, toTokens } from './kokoro-text.mjs';

const MODEL = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/';
const CACHE = 'kokoro-82m-v1';

ort.env.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href;
// More threads need cross-origin isolation, which would block YouTube embeds. The app runs two workers instead.
ort.env.wasm.numThreads = 1;

let session = null;
const voices = new Map();

async function download(path, onProgress) {
  const url = MODEL + path;
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(url).catch(() => null);
  if (hit) return hit.arrayBuffer();
  const res = await fetch(url).catch(() => {
    throw new Error('Không tải được bộ giọng. Kiểm tra kết nối mạng rồi thử lại.');
  });
  if (!res.ok || !res.body) throw new Error(`Không tải được bộ giọng (${res.status}).`);
  const total = Number(res.headers.get('content-length')) || 0;
  const parts = [];
  let loaded = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    loaded += value.length;
    onProgress?.(loaded, total);
  }
  if (total && loaded < total) throw new Error('Tải bộ giọng bị gián đoạn.');
  const blob = new Blob(parts);
  // Without room for the cache the voices still work; they are downloaded again next time.
  await cache?.put(url, new Response(blob)).catch(() => {});
  return blob.arrayBuffer();
}

async function load() {
  if (session) return;
  const model = await download('onnx/model_quantized.onnx', (loaded, total) => postMessage({ type: 'progress', loaded, total }));
  session = await ort.InferenceSession.create(model);
}

async function say({ text, voice, speed }) {
  if (!voices.has(voice)) voices.set(voice, new Float32Array(await download(`voices/${voice}.bin`)));
  const tokens = toTokens(await toPhonemes(text, voice, phonemize));
  if (!tokens.length) throw new Error('Câu này không có chữ nào để đọc.');
  if (tokens.length > MAX_TOKENS) throw new Error('Câu quá dài, hãy tách thành hai câu.');
  // Each voice has one style vector per sentence length.
  const at = 256 * tokens.length;
  const out = await session.run({
    input_ids: new ort.Tensor('int64', BigInt64Array.from([0, ...tokens, 0], BigInt), [1, tokens.length + 2]),
    style: new ort.Tensor('float32', voices.get(voice).slice(at, at + 256), [1, 256]),
    speed: new ort.Tensor('float32', [speed], [1]),
  });
  return new Float32Array(out.waveform.data);
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      await load();
      postMessage({ type: 'ready' });
    } else if (data.type === 'say') {
      const pcm = await say(data);
      postMessage({ type: 'clip', id: data.id, pcm }, [pcm.buffer]);
    }
  } catch (err) {
    postMessage({ type: 'error', id: data.id, message: err?.message || String(err) });
  }
};
