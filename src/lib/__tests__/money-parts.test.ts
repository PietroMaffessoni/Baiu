import { bigMoneyText, HIDDEN } from '../money';

describe('número grande com centavos separados', () => {
  it('separa os reais dos centavos', () => {
    expect(bigMoneyText(16563.35, false)).toEqual({ main: 'R$\u00a016.563', cents: ',35' });
  });

  it('negativo leva o sinal antes do R$', () => {
    const r = bigMoneyText(-1234.5, false);
    expect(r.main).toBe('−R$\u00a01.234');
    expect(r.cents).toBe(',50');
  });

  it('valores grandes mantêm os pontos de milhar', () => {
    expect(bigMoneyText(1234567.89, false).main).toBe('R$\u00a01.234.567');
  });

  it('com valores ocultos não sobra centavo solto', () => {
    expect(bigMoneyText(42, true)).toEqual({ main: HIDDEN, cents: null });
  });
});
