# Baiu: identidade "Palco"

Data: 17/12/2026 · Branch: `ui-apple-v2` (criada a partir da `main` em e910a11) · Status: aguardando aprovação

## Intenção e porquê

O app está bem resolvido no funcionamento, mas o visual ficou básico e sem identidade própria: fundo névoa, placas brancas e tudo no mesmo plano. O dono quer **uma identidade visual nova para apresentar ao sócio** (que mexe na `main`) e ouvir a opinião dele. Não é para entrar na `main` agora. Se o sócio aprovar, a branch vira a base do merge.

A nova identidade **parte do guia do designer contratado** (`DESIGN.md`): petróleo, névoa, o amarelo raro do baiacu, Red Hat Display e Text, e o próprio Baiu. Os princípios de design da Apple (skill `emil:apple-design`) entram como linguagem: camadas e profundidade, hierarquia tipográfica, resposta imediata ao toque, molas e movimento contínuo.

Das três direções mostradas em imagem (Palco, Névoa e Maré), **o dono escolheu a Palco.**

## A ideia em uma frase

O topo de cada aba vira um **palco petróleo**, com o Baiu e o número principal em destaque, e o conteúdo vive numa **folha névoa que sobe por cima do palco** quando se rola a tela.

Referência visual: [`palco/1-palco.png`](palco/1-palco.png) (Início e Extrato).

## Objetivos

- Início, Extrato e Contas com o palco e a folha, como nas imagens.
- Profundidade de verdade: a folha e as placas ganham relevo com uma sombra suave.
- Hierarquia tipográfica mais marcante: números grandes mais apertados e centavos menores e mais suaves.
- Toque que responde na hora, com uma mola sem quique ao soltar.
- Ao rolar, a folha cobre o palco e uma barra compacta petróleo assume o topo (padrão do título grande do iOS).
- Barra de abas flutuante e translúcida no iPhone.
- Funciona nos modos claro e escuro e respeita Reduzir Movimento.
- Telas prontas para virar capturas e mostrar ao sócio.

## Fora do escopo

- Textos, navegação, fluxos e regras de negócio não mudam.
- As outras telas (Ajustes, Fôlego, Vencimentos, formulários…) não são redesenhadas. Elas só herdam os componentes compartilhados (botão, placa, toque, tipografia).
- A onda da direção Maré fica de fora.
- Nada de chave Clássico/Novo: a branch é o visual novo, e a `main` é a comparação.
- Capturas das lojas, ícone e splash não mudam.

## O que faria isso fracassar

- Ficar com cara de template genérico de iOS e perder o Baiu.
- Brilho, degradê ou animação decorativa sem motivo ("cara de IA").
- Atraso no toque: a resposta precisa começar quando o dedo encosta.
- Quebrar o modo escuro ou o Android.
- Exigir um build nativo novo para o sócio conseguir ver.

## Restrições

- Expo SDK 58, expo-router, Reanimated 4.7, Gesture Handler 3.3 e expo-haptics, que já estão no projeto. **Nenhuma dependência nova.** Sem expo-blur: o palco e a barra compacta são sólidos, o que mantém o build de desenvolvimento atual.
- Seguir o AGENTS.md: consultar a documentação da v58 antes de mexer em API do Expo; `npx expo lint`, `npx tsc --noEmit` e `npm test` passando antes de dar por terminado.
- Cores só por token (`color.*`) e folhas de estilo com `themed()`, como manda o `DESIGN.md`.
- Fontes trocadas pelo arquivo (`font.displayBold`…), nunca por `fontWeight`.

## Abordagens consideradas (escolhidas pelo dono)

1. **Branch nova a partir da `main`, com o visual aplicado direto no app** (escolhida). O código fica limpo e o resultado é "o app seria assim". A comparação é a `main` contra a branch.
2. Igual à 1, com uma chave Clássico/Novo nos Ajustes. Permite comparar na hora, mas custa uns 30% a mais e deixa código para limpar depois. Descartada.
3. Só imagens de apresentação, sem mexer no app. Perde o movimento e o toque, que são metade da linguagem da Apple. Descartada.

Direções de visual (escolhida pelo dono): **Palco**, contra Névoa (clara, em blocos, pouco diferenciada) e Maré (ondas e vidro, original, mas a que mais se afasta do guia).

## Decidido pelo dono

- Manter a base do designer (opção A) e não criar uma identidade do zero.
- Caminho 1 (branch `ui-apple-v2` direto da `main`).
- Escopo: Início, Extrato, Contas, barra de abas e os componentes compartilhados.
- Direção Palco.
- As propostas abaixo marcadas *(proposta)* foram mostradas e aceitas ("está tudo certo").

## O design

### 1. Palco e folha (o padrão das três abas)

- Um componente de tela novo (por exemplo, `StageScreen` em `src/components/`) monta o padrão: **palco** no topo, com fundo `stage` e conteúdo em `onDeep`, e embaixo a **folha**, com fundo `bg`, cantos superiores de raio 32 contínuos e uma sombra suave para cima.
- A folha começa logo abaixo do conteúdo do palco, sem vazio entre os dois (como na imagem revisada).
- O palco e a folha estão no mesmo `ScrollView`. Quando a rolagem passa do limite em cima, aparece petróleo; embaixo, aparece névoa. Nada de faixa branca.
- **Rolagem** *(proposta)*: o palco anda mais devagar que a folha (parallax de cerca de 0,5×) e esmaece enquanto é coberto. Quando a folha chega ao topo, uma **barra compacta petróleo** aparece com um título pequeno: o saldo no Início, "Extrato" e "Contas" nas outras. A transição vem da posição da rolagem, quadro a quadro, pelo Reanimated (`useAnimatedScrollHandler`), sem disparar animação por tempo.
- A barra de status fica clara (texto branco) nessas três abas, nos dois modos.
- Puxar para atualizar continua no Início, com o indicador em branco sobre o palco.

### 2. Início

- **Palco:** saudação e data à esquerda. Três botões de ícone em vidro sobre petróleo à direita (registrar, ocultar valores, ajustes). Rótulo "Saldo nas contas", saldo grande no centro, o Baiu com espinhos `onDeep` e a frase do humor, com o chip "Fôlego 72 ›" ao lado.
- Atrás do Baiu, um halo amarelo bem fraco (gradiente radial de cerca de 20% de opacidade), o único brilho permitido, porque ele "acende" o palco onde o mascote está. Se parecer decorativo demais na revisão, sai.
- A linha "investidos · fatura" continua, menor, abaixo do saldo.
- **Folha:** a mesma ordem de hoje (Baiu fala, avisos, próximo passo, contas, vencimentos, selos, recentes…). Só muda o visual das placas.

### 3. Extrato

- **Palco:** título grande "Extrato", subtítulo, botão + em vidro, chips de período na versão sobre petróleo (o escolhido em branco com texto petróleo, os outros em vidro), os três números Entrou/Saiu/Guardou e as barras do mês sobre petróleo (barras em branco translúcido, hoje em amarelo).
- **Folha:** filtro Tudo/Entradas/Saídas como controle segmentado do iOS (trilho `surfaceHi`, opção escolhida em branco com sombra fina) e lista agrupada por dia.
- Cores dos números no palco: Entrou em `positiveOnDeep` (#6CC5A0), Saiu em branco e Guardou em amarelo. O amarelo pode ser texto aqui porque está sobre petróleo, como o guia permite.

### 4. Contas *(proposta)*

- **Palco:** título "Contas", o número de contas, botão + em vidro, "Patrimônio líquido" em número grande e a barra de composição com a legenda, nas versões sobre petróleo.
- **Folha:** os grupos de contas de hoje, com o visual novo das placas.

### 5. Profundidade (a regra do guia que muda)

- O guia diz "profundidade vem de tom, nunca de sombra". **A Palco muda essa regra**: a folha e as placas ganham sombra. Isso precisa ser registrado no `DESIGN.md` e avisado ao sócio.
- Placa (modo claro): `boxShadow` com duas camadas, uma linha de contato quase invisível e uma sombra longa e suave: `0 1px 2px rgba(15,50,56,.06), 0 12px 28px -14px rgba(15,50,56,.28)`.
- Folha: sombra para cima, `0 -12px 40px -10px rgba(0,0,0,.45)`.
- Modo escuro: sombra escura quase não aparece. As placas ganham uma borda de luz em cima (`inset 0 1px 0 rgba(255,255,255,.05)`).
- O raio das placas sobe de 16 para 22, contínuo (`borderCurve: 'continuous'`).

### 6. Tipografia

- Espaçamento entre letras por tamanho, aplicado no `T` (`src/theme/text.tsx`): `display` cerca de −0,04em, `hero` e `title1` cerca de −0,03em, `title2` cerca de −0,02em. Corpo, legenda e micro ficam como estão.
- **`BigMoney`**: reais em Display Bold e centavos em cerca de 60% do tamanho, na cor de apoio (`ink2` sobre névoa, `onDeep2` sobre petróleo). Com valores ocultos, nada muda. Ganha uma variante `onDeep`.
- Os títulos das abas passam de `title1` (28) para o tamanho `hero` (34), em Display Bold.

### 7. Toque e movimento

- Um `PressableScale` em `src/components/`, portado da `ui-apple` antiga sem a chave de visual: encolhe quando o dedo encosta (botão 0,97, placa e linha 0,98, ícone 0,92) e volta com mola sem quique (`dampingRatio: 1`, cerca de 350 ms), sempre a partir do valor da tela. Assim, um toque no meio da volta não dá salto.
- Usado em `Button`, `IconButton`, nas placas tocáveis, em `TxRow`, nos cartões de conta, nos chips e no chip do Fôlego.
- As molas da `ui-apple` (`src/theme/motion.ts`: `ui`, `momentum`, `level`) voltam, e o Baiu usa `level` quando a nota muda.
- A vibração continua como hoje: no botão e na troca de filtro.
- **Reduzir Movimento:** o toque escurece em vez de encolher, sem parallax, e a barra compacta aparece com um esmaecer simples.

### 8. Barra de abas

- **iPhone:** a barra nativa do sistema. Tirar o `backgroundColor` opaco para o iOS 26 mostrar a barra flutuante e translúcida (Liquid Glass). A aba ativa fica com o destaque do próprio iOS, em petróleo no claro e em branco no escuro. **A pílula amarela do mockup não existe nessa barra do sistema e por isso fica só no Android.** Conferir na documentação da v58 do `NativeTabs` quais propriedades controlam isso.
- **Android:** a barra Material de hoje, com a pílula amarela. Sem mudança, além de acompanhar as cores novas.
- O conteúdo da folha precisa de espaço embaixo para não ficar escondido sob a barra flutuante.

### 9. Componentes sobre petróleo (novos)

- `IconButton` com variante `glass`: círculo de 42, `rgba(255,255,255,.12)` e uma borda de luz em cima, ícone branco.
- Chips com variante `onDeep`.
- `DayBars` com variante `onDeep`.
- Botão secundário sobre petróleo: já existe `onDeep`. Revisar se basta.

### 10. Cores novas (em `src/theme/tokens.ts`, claro e escuro)

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `stage` | #0F3238 | #143A41 | fundo do palco e da barra compacta |
| `onStageGlass` | rgba(255,255,255,.12) | rgba(255,255,255,.10) | botões e chips de vidro |
| `positiveOnDeep` | #6CC5A0 | #6CC5A0 | entradas sobre o palco |
| `sheetShadow`, `plateShadow` | (valores do §5) | (borda de luz) | profundidade |

No escuro, o palco usa #143A41 (a superfície do designer) para se separar da folha, que fica no fundo #0B2328. *(proposta: conferir na captura)*

## Arquivos que devem mudar

`src/theme/tokens.ts`, `src/theme/text.tsx`, `src/theme/motion.ts` (novo, vindo da `ui-apple`), `src/components/layout.tsx` (`StageScreen`, `Plate`), `src/components/button.tsx`, `src/components/pressable-scale.tsx` (novo), `src/components/money.tsx`, `src/components/form.tsx` (chips e segmentado), `src/components/day-bars.tsx`, `src/components/tx-row.tsx`, `src/components/app-tabs.tsx`, `src/components/baiu/baiu.tsx` (mola), `src/app/(tabs)/index.tsx`, `extrato.tsx`, `contas.tsx`, `DESIGN.md`.

## Como saber que deu certo

- `npx expo lint`, `npx tsc --noEmit` e `npm test` passam.
- Capturas pela versão web (`expo start --web`, com o Playwright que já está no projeto) de Início, Extrato e Contas, no claro e no escuro, parecidas com a imagem da Palco. Elas também servem para apresentar ao sócio.
- No aparelho (build de desenvolvimento atual, iPhone e Android): o toque responde ao encostar, a rolagem fica lisa e a barra compacta aparece no ponto certo.
- O dono confere e mostra ao sócio.

## Deixado para quem constrói

- O valor exato do parallax, o ponto em que a barra compacta aparece e o tamanho do título pequeno.
- Como os botões do topo do Início se comportam na barra compacta: continuam visíveis ou entram nela.
- A intensidade exata das sombras e do halo, ajustada vendo as capturas.
- Se o `ScrollView` com palco e folha precisa de uma `View` de fundo extra para a rolagem além do limite.
- Ajustes nas telas que herdam os componentes, se algo ficar quebrado. Não é para redesenhá-las.
