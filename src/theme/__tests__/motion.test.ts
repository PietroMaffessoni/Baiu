import { pressFeedback, springs, stageProgress, trackingFor } from '../motion';

describe('números de movimento da Palco', () => {
  it('encolhe cada tipo de alvo na medida certa ao encostar', () => {
    expect(pressFeedback('button', false)).toEqual({ scale: 0.97, opacity: 1 });
    expect(pressFeedback('icon', false).scale).toBe(0.92);
    expect(pressFeedback('row', false).scale).toBe(0.98);
  });

  it('com Reduzir Movimento escurece em vez de encolher', () => {
    expect(pressFeedback('plate', true)).toEqual({ scale: 1, opacity: 0.7 });
  });

  it('usa as molas da Apple: sem quique por padrão, quique só depois de impulso', () => {
    expect(springs.ui).toEqual({ dampingRatio: 1, duration: 350 });
    expect(springs.momentum.dampingRatio).toBe(0.8);
    expect(springs.level).toEqual({ dampingRatio: 1, duration: 400 });
  });

  it('aperta o espaço entre letras conforme o tamanho, e só nos títulos', () => {
    expect(trackingFor('display', 48)).toBeCloseTo(-1.92);
    expect(trackingFor('title1', 34)).toBeCloseTo(-1.02);
    expect(trackingFor('title2', 20)).toBeCloseTo(-0.4);
    expect(trackingFor('body', 16)).toBeUndefined();
  });

  it('o progresso do palco vai de 0 a 1 entre o início e o fim do trecho', () => {
    expect(stageProgress(0, 100, 50)).toBe(0);
    expect(stageProgress(125, 100, 50)).toBe(0.5);
    expect(stageProgress(400, 100, 50)).toBe(1);
    expect(stageProgress(-80, 100, 50)).toBe(0);
  });
});
