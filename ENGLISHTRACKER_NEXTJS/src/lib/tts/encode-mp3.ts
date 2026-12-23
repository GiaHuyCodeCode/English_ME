/** Mono MP3 at 64 kbps: about 0.5 MB a minute. Gives the page time to respond between blocks. */
export async function encodeMp3(pcm: Float32Array, rate: number): Promise<Blob> {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const encoder = new Mp3Encoder(1, rate, 64);
  const parts: Uint8Array[] = [];
  const block = 1152;
  for (let i = 0; i < pcm.length; i += block) {
    const part = new Int16Array(Math.min(block, pcm.length - i));
    for (let k = 0; k < part.length; k++) part[k] = Math.max(-1, Math.min(1, pcm[i + k])) * 32767;
    const bytes = encoder.encodeBuffer(part);
    if (bytes.length) parts.push(new Uint8Array(bytes));
    if ((i / block) % 200 === 199) await new Promise((r) => setTimeout(r, 0));
  }
  const tail = encoder.flush();
  if (tail.length) parts.push(new Uint8Array(tail));
  return new Blob(parts as BlobPart[], { type: 'audio/mpeg' });
}
