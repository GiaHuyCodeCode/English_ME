// On-device diagnostic for the ultimate's hitch (phones have no console to read): open the page with ?fxdebug and
// every late frame of the exchange, and of the 1.5 s after it, is listed on screen. Remove once the hitch is fixed.

export function probePhase(ms: number, flipFrom: number, poseFrom: number, end: number): string {
  return ms < flipFrom ? 'tung chieu' : ms < poseFrom ? 'LON VE' : ms < end ? 'quay lung' : 'ket thuc';
}

export function probeFrames(flipFrom: number, poseFrom: number, end: number): void {
  if (!window.location.search.includes('fxdebug')) return;
  const late: string[] = [];
  let start = 0;
  let last = 0;
  let frames = 0;
  const tick = (now: number) => {
    if (!start) start = now;
    const gap = last ? now - last : 0;
    last = now;
    frames++;
    const ms = now - start;
    if (gap > 25) late.push(`${Math.round(ms)}ms +${Math.round(gap)} ${probePhase(ms, flipFrom, poseFrom, end)}`);
    if (ms < end + 1500) return void requestAnimationFrame(tick);
    document.getElementById('fxdebug')?.remove();
    const box = document.createElement('pre');
    box.id = 'fxdebug';
    box.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;max-height:60vh;overflow:auto;margin:0;padding:8px;background:#000d;color:#0f0;font:11px monospace;white-space:pre-wrap';
    box.textContent = `${navigator.userAgent}\nlon ve ${Math.round(flipFrom)}-${Math.round(poseFrom)}ms, het ulti ${Math.round(end)}ms, ${frames} khung, ${late.length} khung tre\n${late.join('\n')}\n(cham de dong)`;
    box.onclick = () => box.remove();
    document.body.appendChild(box);
  };
  requestAnimationFrame(tick);
}
