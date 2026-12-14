/** Deterministic PRNG so server and client render identical shapes. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 100) / 100;

/**
 * "POW!"-style starburst: a rectangle whose edges are concave scallops,
 * leaving pointed tips at the junctions. Sized from the real element so the
 * scallops stay a constant physical size at every breakpoint.
 */
export function burstPath(w: number, h: number, size = 58, seed = 7): string {
  const rand = mulberry32(seed);
  const nx = Math.max(3, Math.round(w / size));
  const ny = Math.max(3, Math.round(h / size));
  const sx = w / nx;
  const sy = h / ny;
  const rr = (s: number) => Math.max(s * 0.52, s * (0.6 + rand() * 0.22));
  let d = "M0 0";
  for (let i = 1; i <= nx; i++) d += ` A${f(rr(sx))} ${f(rr(sx))} 0 0 0 ${f(i * sx)} 0`;
  for (let i = 1; i <= ny; i++) d += ` A${f(rr(sy))} ${f(rr(sy))} 0 0 0 ${f(w)} ${f(i * sy)}`;
  for (let i = nx - 1; i >= 0; i--) d += ` A${f(rr(sx))} ${f(rr(sx))} 0 0 0 ${f(i * sx)} ${f(h)}`;
  for (let i = ny - 1; i >= 0; i--) d += ` A${f(rr(sy))} ${f(rr(sy))} 0 0 0 0 ${f(i * sy)}`;
  return d + " Z";
}

/** Jagged "ripped paper" polyline across `width`, centred on y=`base`. */
export function tornEdge(width: number, base: number, amp: number, seed: number, step = 11): [number, number][] {
  const rand = mulberry32(seed);
  const pts: [number, number][] = [];
  let drift = 0;
  for (let x = 0; x <= width + step; x += step) {
    drift += (rand() - 0.5) * amp * 0.55;
    drift *= 0.82; // pull back toward the baseline
    const jag = (rand() - 0.5) * amp * 1.1;
    pts.push([Math.min(x, width), base + drift + jag]);
  }
  return pts;
}

/** Closed paper strip with a torn top and torn bottom edge. */
export function tornStripPath(width: number, height: number, amp: number, seed: number): string {
  const top = tornEdge(width, amp + 2, amp, seed);
  const bottom = tornEdge(width, height - amp - 2, amp, seed + 99).reverse();
  const pt = ([x, y]: [number, number]) => `${f(x)} ${f(y)}`;
  return `M${pt(top[0])} ${top.slice(1).map((p) => "L" + pt(p)).join(" ")} L${pt(bottom[0])} ${bottom
    .slice(1)
    .map((p) => "L" + pt(p))
    .join(" ")} Z`;
}
