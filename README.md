# Baiu

Gestão financeira pessoal com um mascote que reage ao seu dinheiro. O Baiu é um baiacu: quanto melhor você cuida das finanças, mais ele enche.

Versão 1.0. Para usar com dados reais é preciso criar uma conta e assinar (a primeira semana é grátis); sem conta, só o modo de exemplo. Os registros financeiros ficam só no aparelho, criptografados e separados por conta. O servidor (Supabase) guarda apenas nome, e-mail, celular, senha protegida, os aceites, como a pessoa conheceu o Baiu (se respondeu), quais bancos estão conectados e um contador diário de perguntas à IA. Saldos e movimentos dos bancos passam pelo servidor só a caminho do aparelho. Não há anúncios nem analytics.

## O que o app faz

| Área | O que dá para fazer |
| --- | --- |
| Começar | Das boas-vindas ao cadastro: para quem é o app, como ele funciona, quanto escapa por mês do bolso do brasileiro, o tamanho disso na vida inteira e uma simulação com o objetivo da pessoa. Dados e fontes em `src/content/comecar.ts` |
| Conta de usuário | Cadastro com confirmação do e-mail por código, login, recuperação de senha, edição de dados, troca de senha e exclusão da conta |
| Bancos conectados | Open Finance pela Polp (dados recebidos pela Celcoin): contas, cartões, investimentos e movimentos entram sozinhos, já categorizados; o Baiu junta transferências entre contas próprias, reconhece salário, marca vencimentos pagos e aprende com as correções |
| Assinatura | Primeira semana grátis e cobrança mensal pela App Store ou pelo Google Play, com o RevenueCat conferindo os recibos; cancelamento em dois toques, aviso antes da primeira cobrança e reembolso pela loja |
| Contas | Conta corrente, reserva, cartão de crédito e corretora, conectadas ou com saldo informado pelo usuário |
| Movimentos | Entradas, saídas e transferências, com categoria, forma de pagamento e data; editar e apagar |
| Cartão | Fatura como dívida; transferir para o cartão paga a fatura |
| Vencimentos | Boletos e contas fixas, recorrência mensal, pagamento que vira saída no extrato |
| Investimentos | Os da corretora conectada entram sozinhos e somam no total da conta e no Início. A aba Investir e o cadastro manual de aplicações ficaram para depois (tag `antes-da-limpeza`) |
| Fôlego | Nota de 0 a 100 em quatro pilares, com o próximo passo em reais |
| Selos | Carimbos por hábitos saudáveis |
| Avisos | O Baiu avisa no Início, um aviso por vez, quando um gasto foge do normal ou uma conta se repete (com "Criar lembrete"), tudo calculado no aparelho. A conversa com o Baiu saiu do lançamento (tag `antes-da-limpeza`) |
| Segurança | Dados cifrados, bloqueio por Face ID ou biometria, ocultar valores, cortina no seletor de apps |
| Lembretes | Notificação local um dia antes e no dia do vencimento, e aviso quando um gasto foge do normal, sem valores no texto |
| Seus dados | Exportação em CSV e exclusão total |

Na primeira tela, "Explorar com dados de exemplo" carrega um mês fictício, sem conta. Para sair dele: Ajustes, "Sair do modo exemplo".

## Como o fôlego funciona

O fôlego vai de 0 a 100 e soma quatro pilares de 25 pontos, calculados sobre os últimos 30 dias:

1. **Gastou menos do que entrou:** cheio com gastos abaixo de 60% das entradas.
2. **Reserva de emergência:** cheio com seis meses de gastos guardados.
3. **Contas em dia:** cada vencimento atrasado tira metade do pilar.
4. **Investiu este mês:** cheio investindo 15% do que entrou.

| Fôlego | Estado do Baiu |
| --- | --- |
| 0 a 24 | Murcho |
| 25 a 49 | Meio cheio |
| 50 a 74 | Cheio |
| 75 a 100 | Estufado |

A regra está em `src/lib/folego.ts`.

## Como a conexão com bancos funciona

1. **Conectar:** na jornada exigida pelo Banco Central (`src/app/conectar.tsx`), a pessoa aceita os termos da Celcoin, escolhe o banco, confere as categorias de dados, a finalidade e o prazo, informa o CPF e autoriza no app do banco. A autorização é criada na Polp com o id da pessoa. Os textos obrigatórios estão em `src/lib/bank/consent-text.ts`.
2. **Buscar:** a função `supabase/functions/bank` confere o login, confere na Polp que a autorização é da pessoa e devolve contas, movimentos e investimentos enxutos, sem CPF nem nomes. Nada fica guardado no servidor.
3. **Organizar no aparelho** (`src/lib/bank/merge.ts` e `categorize.ts`): saldos vêm do banco; cada movimento ganha uma categoria (regras aprendidas, depois a categoria do provedor, depois um dicionário de lojas); pagamento de fatura, Pix para si e aplicações viram transferências; salário é reconhecido pela repetição; vencimentos cadastrados são marcados como pagos.
4. **Atualizar:** a Polp sincroniza com os bancos sozinha (saldos a cada 2 horas, movimentos a cada 3, pelo limite do Open Finance). O app busca ao abrir e ao voltar para ele (no máximo a cada hora), puxando a tela inicial para baixo, ou em Bancos conectados.
5. **Conferir:** o que o Baiu não teve certeza vai para "Confira". Corrigir uma categoria corrige os parecidos e vale para os próximos.
6. **Cancelar:** Bancos conectados é o "Portal" do Open Finance: mostra todas as autorizações, inclusive as canceladas (`src/app/autorizacao/[id].tsx`), e cancela a qualquer momento.

## Como a assinatura funciona

1. **Assinar:** depois do cadastro, a tela `src/app/assinatura.tsx` mostra o que está incluso, o preço e as condições. A compra acontece na loja do celular; o Baiu nunca vê dados de pagamento.
2. **Conferir:** o RevenueCat (`src/lib/subscription/revenuecat.ts`) confere os recibos e conhece a pessoa só pelo id da conta. Sem assinatura ativa, o app só abre a tela de assinatura, Minha conta e os textos legais, e deixa exportar os registros.
3. **No servidor:** a função `bank` pergunta ao RevenueCat se a pessoa assina antes de gastar com a Polp. Desconectar bancos e excluir a conta funcionam sempre. Uma tarefa diária (pg_cron chamando a função `bank`) cancela na Polp as autorizações de quem está sem assinatura há mais de 7 dias, para o Baiu não pagar por bancos que ninguém usa.
4. **Cancelar:** em Ajustes, Assinatura, o app explica e abre a página da loja. Dois dias antes do fim da semana grátis, uma notificação avisa.
5. **Excluir a conta:** a função `supabase/functions/subscription` apaga o cadastro no RevenueCat.

Sem as chaves do RevenueCat no build, a cobrança fica desligada e o app, liberado.

## Como os avisos funcionam

Os avisos e as contas que se repetem são calculados no aparelho (`src/lib/assistant/insights.ts`): o Baiu agrupa gastos parecidos ("Açaí do Zé" e "Açaí Concept" viram açaí; Enel e Cemig viram conta de luz) e compara com o mês passado. No Início aparece um aviso por vez; o que ainda não foi visto vira uma notificação, entre 10h e 20h, sem valores.

A conversa com o Baiu (respostas prontas no aparelho e IA pela função `baiu-chat`) saiu do lançamento, do app e do servidor. O código está na tag `antes-da-limpeza`; para trazer de volta, recupere de lá as telas `baiu` e `assistente-dados`, `src/components/chat.tsx`, `src/lib/assistant/{context,local,remote,text}.ts` e `supabase/functions/baiu-chat`, publique a função, cadastre `ANTHROPIC_API_KEY` e devolva aos textos legais e às lojas as partes da IA.

## Rodar no computador

Pré-requisito: Node 20 ou mais novo.

```bash
npm install
cp .env.example .env.local   # preencha com a URL e a chave pública do Supabase
npx expo start
```

O servidor de contas é configurado uma vez, seguindo `supabase/LEIA-ME.md`. Para testar sem servidor, `EXPO_PUBLIC_AUTH_FAKE=1` liga um servidor falso em desenvolvimento (Expo Go) e na web; o código de confirmação é sempre 246810, a conta de teste fica guardada no aparelho, a conexão de contas usa um banco de teste com histórico realista e a assinatura usa uma loja de teste.

O Face ID, as notificações e o cofre no Keychain precisam de um build de desenvolvimento ou de teste. No Expo Go parte disso não funciona.

```bash
npx eas-cli build --platform android --profile preview   # APK para instalar direto
npx eas-cli build --platform ios --profile preview       # pede o login da Apple
```

## Comandos

```bash
npm test            # testes de lógica (saldos, fôlego, vencimentos, investimentos, cripto, CSV, contas)
npm run test:sql    # testa o SQL do servidor num Postgres embutido e as funções dos bancos e da assinatura, sem internet
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run test:carga  # 100 e depois 1000 pessoas ao mesmo tempo nos bancos conectados (k6), sem internet
npm run test:e2e    # roteiros de navegador: uso diário, cadastro, bancos, assistente, assinatura e telas pequenas
npm run store:images   # refaz as capturas das lojas e a captura da assinatura para a revisão da Apple
node scripts/build-legal-docs.mjs   # gera docs/privacidade.md e docs/termos.md a partir do app
```

Os roteiros de navegador geram a versão web com o servidor, o banco e a loja falsos (`EXPO_PUBLIC_AUTH_FAKE=1`) e usam o Edge ou o Chrome instalados (outro navegador: `BAIU_BROWSER`). `npm run test:e2e -- bancos assinatura` roda só alguns; `--sem-build` reaproveita a última versão web. As falhas ficam com uma captura em `e2e/capturas/`.

O teste de carga (`carga/`) roda as funções `bank` e `subscription` de verdade num servidor local, com o login, o banco de dados, a Polp e o RevenueCat simulados com tempos realistas, e o k6 fazendo o papel dos celulares: cada pessoa abre o app (que atualiza os bancos), às vezes abre o histórico ou a lista de bancos, e no início uma rajada abre a tela de conectar junto. No fim, mostra os tempos de cada ação e quantas chamadas cada serviço de fora recebeu, que é onde aparece o gargalo. Precisa do k6 (`winget install k6`, ou a variável `K6` com o caminho). Nada vai para a internet; para medir o servidor de verdade, combine antes com o sócio e use o ambiente de teste da Polp. O tempo médio da Polp é um chute de 220 ms até haver credencial (`CARGA_POLP_MS` muda).

Toda resposta das funções acima de 1 segundo vira uma linha `"alerta":"lento"` nos logs do Supabase, com quanto cada serviço de fora levou, e, com o segredo `BAIU_ALERTA_URL`, um aviso no Slack ou no Discord (no máximo um por ação a cada 5 minutos). As respostas também levam o cabeçalho `Server-Timing`.

No aparelho, o app foi medido com até 10 mil movimentos (anos de bancos conectados) e segue quatro regras para continuar fluido:

- o cofre é cifrado pela AES-256-GCM nativa do iPhone e do Android (`src/lib/vault.ts`), fora da linha do JavaScript; o formato antigo, em XChaCha20 no JavaScript, só é lido e fica como plano B;
- cada ação percorre os movimentos poucas vezes: fôlego, selos e avisos fazem uma passada só, e fôlego e avisos são calculados uma vez para todas as telas abertas;
- listas que só mostram os primeiros (Início, contas) não ordenam tudo (`latestTxs`), e datas ISO são comparadas direto, sem `localeCompare`, que no Hermes é lento;
- listas longas (Extrato, conta, Confira) desenham 60 linhas e o resto em lotes conforme a rolagem (`src/lib/use-gradual.ts`).

`src/lib/__tests__/summary.test.ts` confere que as versões rápidas dão o mesmo resultado das diretas.

## Estrutura

```
src/
  app/            rotas (Expo Router)
  components/     peças de interface; o mascote fica em components/baiu/
  content/        textos legais, licenças e os dados do Começar mostrados no app
  data/           tipos, bancos, categorias e dados de exemplo
  lib/            fôlego, saldos, vencimentos, selos, cofre cifrado, lembretes, CSV
  lib/auth/       validação do cadastro, cliente do Supabase e servidor falso para testes
  lib/assistant/  avisos do Baiu: o que fugiu do normal, contas que se repetem e a notificação
  lib/bank/       categorias automáticas, junção dos dados do banco e banco de teste
  lib/subscription/ assinatura: lojas pelo RevenueCat, estado, avisos e loja de teste
  store/          estado do app e redutor
  theme/          cores, fontes e tipografia
docs/             privacidade, termos, suporte e exclusão de conta, publicados pelo GitHub
e2e/              roteiros de navegador (e2e/roteiros) e o gerador das imagens das lojas
carga/            teste de carga com o k6: servidor local com as funções e os serviços de fora simulados
supabase/         SQL do servidor, funções dos bancos e da assinatura, modelos de e-mail e guia de configuração
store/            fichas da App Store e do Google Play e imagens das lojas
```

Documentos de produto e design: `PRODUCT.md` e `DESIGN.md`.

## Publicação

O passo a passo está em `store/app-store.md` e `store/google-play.md`.
