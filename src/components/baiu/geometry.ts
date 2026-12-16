/**
 * Formas do Baiu a partir da nota, portadas de `geo(nota)` do guia visual
 * (3-mascote/baiacu.js). A nota de 0 a 100 controla corpo, expressão e espinhos;
 * o anel de espinhos tem sempre o mesmo tamanho, só o corpo cresce.
 */

/** Caixa de desenho do guia: centro do corpo em (0, 0). */
export const VB = { x: -134, y: -122, w: 268, h: 244 } as const;
export const viewBox = `${VB.x} ${VB.y} ${VB.w} ${VB.h}`;

/** Altura da caixa de desenho para uma largura. */
export const baiuHeight = (width: number) => Math.round((width * VB.h) / VB.w);

/**
 * O app chama de murcho tudo abaixo de 25; o desenho do guia fica triste abaixo
 * de 20. Abaixo de 25 a nota do desenho encolhe para que a cara triste acompanhe
 * o humor do app; de 25 em diante é a própria nota.
 */
export function drawScore(score: number) {
  const s = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  return s < 25 ? s * 0.8 : s;
}

/** Quadros-chave do guia: nota, cabeça, corpo, olhos, barriga, nadadeira, boca e número. */
const K = [
  [0, 41, 8, 45, 33, 20, 2, 27, 10, 58, 14, 0.7, 53, 27, 16.5],
  [20, 47, 1, 53, 29, 23, -5, 21, 14, 46, 10, 0.8, 52, 33, 10],
  [45, 60, -10, 68, 19, 26, -20, 8, 24, 14, 0, 0.9, 48, 42, -3],
  [70, 76, -7, 81, 8, 30, -23, 2, 32, 0, 0, 0.96, 50, 47, -7],
  [100, 92, 0, 92, 0, 33.1, -23.9, -1.8, 40.5, -12, 0, 1, 51.5, 51.5, -9.2],
];

const r1 = (n: number) => Math.round(n * 10) / 10;

export const FIN_PATH =
  'M0 -9 C10 -13 19 -25 30 -23 C39 -21 35 -11 35 -5 C35 1 41 8 35 14 C28 21 12 13 0 9 Z';

export type Geo = {
  body: string;
  belly: string;
  /** Espinhos abertos e ainda fechados. */
  on: string;
  off: string;
  /** Raiz da nadadeira direita (a esquerda é o espelho) e sua pose. */
  fin: { x: number; y: number; rotate: number; scale: number };
  eye: { x: number; y: number; scale: number };
  sad: boolean;
  puff: boolean;
  mouth: string;
  mouthY: number;
  fold: string;
  cheek: string;
  /** Número na barriga. */
  numberY: number;
  numberSize: number;
};

export function geo(score: number): Geo {
  const s = Math.max(0, Math.min(100, score));
  let i = 0;
  while (i < K.length - 2 && s > K[i + 1][0]) i++;
  const u = (s - K[i][0]) / (K[i + 1][0] - K[i][0]);
  const v = K[i].map((a, j) => a + (K[i + 1][j] - a) * u);
  const [, hr, hy, br, by, ex, ey, bl, sag, fr, fy, fk, ny, fs, my] = v;

  const d = by - hy;
  const q = d > Math.abs(br - hr) + 0.01 ? (br - hr) / d : null;
  const circ = (y: number, r: number) => `M${-r} ${y} A${r} ${r} 0 1 1 ${r} ${y} A${r} ${r} 0 1 1 ${-r} ${y} Z`;
  const cw = (y: number, c: number, r: number) => Math.sqrt(Math.max(0, r * r - (y - c) * (y - c)));

  let body: string;
  let half: (y: number) => number;
  if (q === null) {
    const b = br >= hr;
    const cy = b ? by : hy;
    const r = b ? br : hr;
    body = circ(cy, r);
    half = (y) => cw(y, cy, r);
  } else {
    const c = Math.sqrt(1 - q * q);
    const x1 = r1(hr * c);
    const y1 = r1(hy - hr * q);
    const x2 = r1(br * c);
    const y2 = r1(by - br * q);
    body = `M${-x1} ${y1} A${hr} ${hr} 0 ${q < 0 ? 1 : 0} 1 ${x1} ${y1} L${x2} ${y2} A${br} ${br} 0 ${q > 0 ? 1 : 0} 1 ${-x2} ${y2} Z`;
    half = (y) => (y < y1 ? cw(y, hy, hr) : y > y2 ? cw(y, by, br) : x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
  }

  const w = half(bl) + 3;
  const belly = `M${r1(-w)} ${r1(bl)} Q0 ${r1(bl + sag)} ${r1(w)} ${r1(bl)} L110 ${r1(bl)} L110 110 L-110 110 L-110 ${r1(bl)} Z`;

  let on = '';
  let off = '';
  const n = 10;
  const lit = s < 20 ? 0 : Math.round((s / 100) * n);
  for (const side of [1, -1]) {
    for (let k = 0; k < n; k++) {
      const a = 90 - (k + 0.5) * 18;
      if (Math.abs(a) < 15) continue;
      const t = (a * Math.PI) / 180;
      const x = Math.cos(t) * side;
      const y = Math.sin(t);
      const l = k < lit ? 117 : 105;
      const p = `M${r1(x * 102)} ${r1(y * 102)}L${r1(x * l)} ${r1(y * l)}`;
      if (k < lit) on += p;
      else off += p;
    }
  }

  const sad = s < 20;
  const puff = s >= 20 && s < 50;
  const er = 8.6 + s * 0.009;
  const mw = sad ? 7.5 : 7 + s * 0.02;
  const md = sad ? -7 : 2 + s * 0.05;

  return {
    body,
    belly,
    on: on || 'M0 0',
    off: off || 'M0 0',
    fin: { x: r1(half(fy) - 6), y: r1(fy), rotate: r1(fr), scale: fk },
    eye: { x: r1(ex), y: r1(ey), scale: r1(er * 10) / 100 },
    sad,
    puff,
    mouth: `M${r1(-mw)} ${r1(my)} Q0 ${r1(my + md)} ${r1(mw)} ${r1(my)}`,
    mouthY: r1(my),
    fold: `M${r1(-half(44) + 1)} 44 q9 1 13 6 M${r1(half(44) - 1)} 44 q-9 1 -13 6 M${r1(-half(56) + 3)} 57 q6 0 9 4 M${r1(half(56) - 3)} 57 q-6 0 -9 4`,
    cheek: `M-13 ${r1(my - 6)} Q-18 ${r1(my)} -13 ${r1(my + 6)} M13 ${r1(my - 6)} Q18 ${r1(my)} 13 ${r1(my + 6)}`,
    numberY: r1(ny + fs * 0.36),
    numberSize: r1(fs),
  };
}
