import { STAGE_BOTTOM_SPACE, TAB_BAR, pillX, tabBarFrame } from '../tab-bar';

test.each([0, 16, 24, 48])('cápsula fica acima do inset %i e a folha passa dela', (inset) => {
  const f = tabBarFrame(inset);
  expect(f.height).toBe(TAB_BAR.height);
  expect(f.bottom).toBe(inset + 12);
  expect(f.side).toBe(12);
  expect(f.footprint).toBe(inset + 12 + 64);
  // o fim da folha (inset + STAGE_BOTTOM_SPACE) sobra acima da cápsula: o último item não fica escondido
  expect(inset + STAGE_BOTTOM_SPACE - f.footprint).toBeGreaterThanOrEqual(24);
});

test('pílula começa em cada terço da cápsula', () => {
  expect(pillX(0, 3, 300)).toBe(0);
  expect(pillX(1, 3, 300)).toBe(100);
  expect(pillX(2, 3, 300)).toBe(200);
});
