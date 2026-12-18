import { Comecar } from '@/components/comecar';
import { close } from '@/lib/nav';

/** Do "Começar" das boas-vindas até o cadastro. */
export default function ComecarScreen() {
  return <Comecar onClose={() => close('/boas-vindas')} />;
}
