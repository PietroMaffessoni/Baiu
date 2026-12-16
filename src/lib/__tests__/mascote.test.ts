import { drawScore, geo } from '@/components/baiu/geometry';
import { createEmpty } from '@/data/demo';
import { moodOf } from '../folego';
import { migrate } from '../migrate';

const spines = (path: string) => (path === 'M0 0' ? 0 : path.split('M').length - 1);

describe('mascote do Baiu', () => {
  it('abre mais espinhos conforme a nota sobe, sem mudar o total', () => {
    let before = -1;
    for (const n of [0, 20, 40, 60, 80, 100]) {
      const g = geo(drawScore(n));
      const on = spines(g.on);
      expect(on + spines(g.off)).toBe(16);
      expect(on).toBeGreaterThanOrEqual(before);
      before = on;
    }
    expect(spines(geo(drawScore(0)).on)).toBe(0);
    expect(spines(geo(drawScore(100)).off)).toBe(0);
  });

  it('fica triste exatamente quando o app diz que está murcho', () => {
    for (let n = 0; n <= 100; n++) {
      expect(geo(drawScore(n)).sad).toBe(moodOf(n).mood === 'murcho');
    }
  });

  it('a cor e os enfeites guardados por versões antigas são descartados', () => {
    const old = { ...createEmpty(), baiu: { color: 'rosa', seasonal: false } };
    expect(migrate(old)).not.toHaveProperty('baiu');
  });
});
