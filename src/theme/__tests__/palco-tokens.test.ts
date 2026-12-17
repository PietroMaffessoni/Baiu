import { applyScheme, color, type Scheme } from '../tokens';

/** Luminância relativa WCAG de uma cor #RRGGBB. */
function lum(hex: string) {
  const [r, g, bl] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

/** Contraste WCAG entre duas cores #RRGGBB. */
function contrast(a: string, b: string) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each<Scheme>(['light', 'dark'])('cores do palco no modo %s', (scheme) => {
  beforeAll(() => applyScheme(scheme));

  it('o texto de apoio e as entradas sobre o palco passam de 4,5:1', () => {
    expect(contrast(color.onDeep2, color.stage)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color.positiveOnDeep, color.stage)).toBeGreaterThanOrEqual(4.5);
  });

  it('o texto principal sobre o palco passa de 7:1', () => {
    expect(contrast(color.onDeep, color.stage)).toBeGreaterThanOrEqual(7);
  });

  it('o palco se separa do fundo da folha', () => {
    expect(color.stage).not.toBe(color.bg);
  });

  it('no segmentado, a opção escolhida é mais clara que o trilho e o texto lê sobre ela', () => {
    expect(lum(color.segThumb)).toBeGreaterThan(lum(color.segTrack));
    expect(contrast(color.ink, color.segThumb)).toBeGreaterThanOrEqual(4.5);
  });
});
