import Svg, { Circle, G, Path } from 'react-native-svg';

import { color } from '@/theme/tokens';

/**
 * Logotipo "baiu" do guia visual: traço único e arredondado, com o pingo do i
 * no amarelo do baiacu. Em petróleo sobre fundo claro, branco sobre petróleo.
 */
export function Wordmark({ width = 120, tint = color.ink }: { width?: number; tint?: string }) {
  const h = (width * 118) / 294;
  return (
    <Svg width={width} height={h} viewBox="-10 -108 294 118" accessibilityLabel="baiu">
      <G fill="none" stroke={tint} strokeWidth={17} strokeLinecap="round">
        <Path d="M0 -98V0" />
        <Circle cx={30} cy={-30} r={30} />
        <Circle cx={119} cy={-30} r={30} />
        <Path d="M149 -60V0" />
        <Path d="M181 -60V0" />
        <Path d="M213 -60V-30A30 30 0 0 0 273 -30M273 -60V0" />
      </G>
      <Circle cx={181} cy={-91} r={11} fill={color.puffer} />
    </Svg>
  );
}
