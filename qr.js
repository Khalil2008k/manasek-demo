// A real QR code (version 2, level L, up to 32 characters), returned as SVG.
const EXP = [], LOG = []
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = x << 1 ^ (x & 128 ? 285 : 0) }
const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0
export function qrSvg(text) {
  const N = 25, bytes = [...new TextEncoder().encode(text)].slice(0, 32), bits = []
  const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1) }
  put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8)); put(0, 4); while (bits.length % 8) bits.push(0)
  const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2))
  for (let i = 0; d.length < 34; i++) d.push(i % 2 ? 17 : 236)
  let g = [1]; for (let i = 0; i < 10; i++) { const h = Array(g.length + 1).fill(0); g.forEach((c, k) => { h[k] ^= c; h[k + 1] ^= mul(c, EXP[i]) }); g = h }
  const e = [...d, ...Array(10).fill(0)]; for (let i = 0; i < 34; i++) { const f = e[i]; if (f) g.forEach((c, k) => { e[i + k] ^= mul(c, f) }) }
  const all = [...d, ...e.slice(34)].flatMap((b) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => b >> i & 1))
  const m = Array.from({ length: N }, () => Array(N).fill(null)), set = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) m[r][c] = v }
  for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) set(r + i, c + j, i >= 0 && i < 7 && j >= 0 && j < 7 && (i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5)) ? 1 : 0)
  for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(18 + i, 18 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1 ? 1 : 0)
  for (let i = 8; i < N - 8; i++) { m[6][i] = m[i][6] = i % 2 ? 0 : 1 }
  const fmt = '111011111000100'.split('').map(Number)
  for (let i = 0; i < 15; i++) {
    const [r, c] = i < 6 ? [8, i] : i === 6 ? [8, 7] : i === 7 ? [8, 8] : i === 8 ? [7, 8] : [14 - i, 8]; m[r][c] = fmt[i]
    if (i < 7) m[N - 1 - i][8] = fmt[i]; else m[8][N - 15 + i] = fmt[i]
  }
  m[N - 8][8] = 1
  let k = 0, up = true
  for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const x of [c, c - 1]) if (m[r][x] === null) m[r][x] = (all[k++] || 0) ^ ((r + x) % 2 ? 0 : 1) } up = !up }
  let p = ''; m.forEach((row, r) => row.forEach((v, c) => { if (v) p += `M${c + 2} ${r + 2}h1v1h-1z` }))
  return `<svg class="qr" viewBox="0 0 29 29" role="img" aria-label="QR ${text}"><path fill="#fff" d="M0 0h29v29H0z"/><path d="${p}" shape-rendering="crispEdges"/></svg>`
}
