---
name: Baiu
description: Finanças pessoais com um baiacu que enche conforme o fôlego do dinheiro.
source: "Guia visual do designer contratado, entregue em dezembro de 2026 (baiu-entrega.zip; modo escuro em baiu-entrega-v2.zip, 7-modo-escuro/temas.json)."
colors:
  nevoa: "#E8EEED"
  barriga: "#FFFFFF"
  fundo-do-mar: "#0F3238"
  baiacu: "#E2AE3A"
  raso: "#44696C"
  alerta: "#AD3728"
  linha: "#C9D5D4"
  espinho-apagado: "#A9BBBA"
  espinho-apagado-escuro: "#3F6266"
  trilha-escura: "#2F5358"
  baiacu-sombra: "#C18A22"
  entrada: "#1F6B52"
  palco: "#0F3238"
  palco-escuro: "#143A41"
  vidro-no-palco: "rgba(255,255,255,0.12)"
  entrada-no-palco: "#6CC5A0"
typography:
  saldo: { fontFamily: "Red Hat Display", fontWeight: 700, fontSize: "48px", lineHeight: 1.1, letterSpacing: "-0.03em" }
  titulo-destaque: { fontFamily: "Red Hat Display", fontWeight: 600, fontSize: "34px", lineHeight: 1.15, letterSpacing: "-0.02em" }
  titulo: { fontFamily: "Red Hat Display", fontWeight: 600, fontSize: "28px", lineHeight: 1.15, letterSpacing: "-0.02em" }
  subtitulo: { fontFamily: "Red Hat Display", fontWeight: 600, fontSize: "20px", lineHeight: 1.2 }
  valor: { fontFamily: "Red Hat Display", fontWeight: 600, fontSize: "17px", lineHeight: 1.4 }
  botao: { fontFamily: "Red Hat Text", fontWeight: 600, fontSize: "17px", lineHeight: 1.4 }
  texto: { fontFamily: "Red Hat Text", fontWeight: 400, fontSize: "16px", lineHeight: 1.4 }
  apoio: { fontFamily: "Red Hat Text", fontWeight: 400, fontSize: "14px", lineHeight: 1.4 }
  aba: { fontFamily: "Red Hat Text", fontWeight: 500, fontSize: "13px", lineHeight: 1.4 }
measures:
  margem-tela: "24px"
  altura-botao: "56px"
  raio-botao: "28px"
  area-de-toque-minima: "44px"
  altura-linha-lista: "56px"
  avatar: "40px"
  altura-barra-progresso: "8px"
  raio-barra-progresso: "4px"
  raio-placa: "22px"
  raio-folha: "32px"
---

# Design System: Baiu

O visual vem do guia do designer contratado (dezembro de 2026). O material original fica fora do repositório. Os valores acima estão em `src/theme/tokens.ts` e `src/theme/text.tsx`, e as telas os usam por nome: `color.bg`, `color.ink`, `font.display` etc. Nenhuma tela deve ter cor ou fonte soltas.

## Modo claro e escuro

O app segue o modo do aparelho: abre escuro se o celular está no escuro, claro se está no claro, e troca sozinho se o modo mudar com o app aberto. Não há escolha nos Ajustes.

- Cada nome de `color` tem um valor claro e um escuro (`src/theme/tokens.ts`). As telas usam os nomes, nunca o valor, e as folhas de estilo com cor são feitas com `themed(() => ({ ... }))`, e não com `StyleSheet.create`, para acompanhar o modo.
- Ao trocar o modo, a raiz (`src/app/_layout.tsx`, `useAppScheme`) remonta as telas com as cores novas. A navegação continua onde estava, mas o que estava digitado num formulário aberto se perde.
- Valores do escuro (designer): fundo #0B2328, superfície #143A41, controle #1F4B53, linha #2C5960, texto #EEF4F3, apoio #A3BCBD, alerta em coral #FF8F7A, barras #CFE0DF.
- O botão principal (`primary`) e o que está marcado (caixa, opção, interruptor) viram amarelo com texto petróleo. Links, ícones e a escolha num grupo (`action`) ficam no tom do texto. Texto sobre amarelo é sempre petróleo (`onPuffer`).
- Não vieram do designer, escolhidos para o escuro: `positive` #6CC5A0, `lineStrong` #3F6266 e `ink3` igual ao apoio. Confirmar com ele.
- O mascote não muda de cor (`mascot` em `tokens.ts`); só os espinhos: abertos brancos e fechados #3F6266.
- Teclado, calendário, barra de status, abertura (splash #0B2328) e fundo da janela acompanham o modo.

## Palco (identidade de dezembro de 2026, branch `ui-apple-v2`)

Início, Extrato e Contas usam o **palco**: o topo da aba em petróleo (`stage`), com o número principal e, no Início, o Baiu, e embaixo uma **folha** névoa (raio 32, sombra para cima) que sobe por cima do palco ao rolar. O palco anda na metade da velocidade e esmaece; quando a folha chega ao topo, uma barra compacta petróleo mostra um título curto (o saldo no Início). Componente: `StageScreen` em `src/components/layout.tsx`. Projeto e decisões: `docs/superpowers/specs/2026-12-17-palco-design.md`.

- Sobre o palco: texto `onDeep`/`onDeep2`, botões de ícone de vidro (`IconButton variant="glass"`), chips `onDeep`, barras `DayBars onDeep`, entradas em `positiveOnDeep` (#6CC5A0) e o amarelo pode ser texto (Guardou), porque está sobre petróleo.
- No escuro o palco é #143A41 (a superfície do designer), para se separar da folha (#0B2328).
- O Baiu fica direto sobre o palco, sem brilho atrás (o halo do primeiro desenho saiu a pedido do dono).
- Toque: tudo que é tocável encolhe na hora em que o dedo encosta (botão 0,97; placa 0,98; ícone 0,92) e volta numa mola sem quique (`PressableScale`, molas em `src/theme/motion.ts`). Linhas de lista não encolhem: destacam. Com Reduzir Movimento, escurece em vez de encolher e o palco não anda.
- Números grandes: `BigMoney` com reais apertados (−0,04em) e centavos a 60% do tamanho, na cor de apoio. Títulos apertam por tamanho (`trackingFor`).

## Ideia

Claro, calmo e com uma cor só de marca. O fundo é névoa, as áreas de leitura são brancas (barriga), e texto, botões e marca são petróleo (fundo do mar). O amarelo do baiacu é raro e por isso chama atenção. A saúde financeira aparece no próprio mascote, não em gráfico de rosca nem em cartão com degradê.

Algumas telas de abertura usam petróleo de ponta a ponta: as boas-vindas e a primeira nota. Nelas o texto é branco e o botão principal é amarelo.

## Cores e onde cada uma entra

| Token | Cor | Uso |
|---|---|---|
| `bg` | névoa #E8EEED | fundo das telas |
| `surface` | barriga #FFFFFF | listas, placas e áreas de leitura |
| `ink` / `action` | fundo do mar #0F3238 | texto, botões, links, barras e marcas de estado |
| `ink2` / `ink3` | raso #44696C / #4D7073 | texto secundário (os dois passam de 4,5:1 sobre a névoa) |
| `line` | #C9D5D4 | divisórias (1 px) e trilhas das barras |
| `puffer` | baiacu #E2AE3A | mascote, aba ativa, botão principal sobre petróleo, pingo do i |
| `alert` | #AD3728 | passou do limite ou falta dinheiro, sempre com texto explicando |
| `positive` | #1F6B52 | dinheiro que entrou. Não está no guia, que não definiu cor de entrada; é escura para dar 5,4:1 sobre a névoa |
| `primary` | petróleo (amarelo no escuro) | fundo do botão principal e do que está marcado |
| `bar` | petróleo (#CFE0DF no escuro) | preenchimento das barras |
| `deep`, `onDeep`, `onDeep2` | petróleo, branco, #B9CBCA | telas e áreas em petróleo |

Regras do guia:
- Nunca use amarelo em texto sobre fundo claro (contraste 1,7:1).
- O vermelho não decora. Os selos conquistados são carimbos em petróleo.
- ~~Profundidade vem de tom, nunca de sombra.~~ **Mudou com a Palco (a confirmar com o designer):** a folha e as placas têm uma sombra suave. Placa no claro: `0 1px 2px rgba(15,50,56,.06), 0 12px 28px -14px rgba(15,50,56,.28)`; no escuro, só uma borda de luz em cima (`inset 0 1px 0 rgba(255,255,255,.05)`). Folha: `0 -12px 40px -10px rgba(0,0,0,.45)`. Valores em `depth` (`src/theme/motion.ts`). Nada além disso tem sombra.

## Tipografia

Red Hat Display para valores e títulos; Red Hat Text para todo o resto. Cada peso é um arquivo próprio em `assets/fonts` (gerado a partir das fontes variáveis da entrega), porque o Android não escolhe o peso pela família. Por isso nenhum estilo usa `fontWeight`: troque a fonte (`font.textSemi`, `font.displayBold`…). Valores usam algarismos de largura fixa e o formato brasileiro R$ 1.234,56.

Variantes do componente `T`: `display` (saldo), `hero` (título de destaque), `title1` (título de tela), `title2` (subtítulo), `title3` (valor), `body`, `bodyStrong`, `callout`, `caption` e `micro`.

`BigMoney` é o saldo do guia: "R$ 4.420,70" numa linha, Display 700.

## Componentes

- **Botão** (`Button`): 56 de altura, pílula. `primary` é petróleo com texto branco. `accent` é amarelo com texto petróleo, só sobre petróleo. `secondary` é branco com borda de linha. `quiet` e `onDeep` são só texto. `danger` tem borda e texto em alerta.
- **Botão de ícone** (`IconButton`): só o ícone, área de 44.
- **Placa** (`Plate`): branca, raio 22 contínuo, sem borda, com o relevo da Palco. Com `onPress`, vira tocável e encolhe ao toque.
- **Campos**: brancos, borda de linha de 1 px, raio 14, Red Hat Text 16. Ao focar, a borda fica petróleo.
- **Escolhas** (`Chips`): brancas com borda de linha; a escolhida fica petróleo com texto branco. Sobre o palco (`onDeep`): vidro, e a escolhida branca com texto petróleo.
- **Segmentado** (`Segmented`): o controle do iOS, trilho `surfaceHi` e a opção escolhida numa placa com sombra fina.
- **Abas**: no Android e na web, cápsula flutuante (`FloatingTabs`, medidas em `src/lib/tab-bar.ts`): 64 pt de altura, 12 pt dos lados e acima da linha de gestos, na cor da placa quase opaca e sem desfoque; a pílula amarela do guia cobre a aba ativa (ícone e rótulo em `onPuffer`) e desliza com a mola padrão. Voltar numa aba leva ao Início. A barra Material saiu porque não deixava ajustar o espaçamento (sobrava espaço embaixo). No iPhone, a barra é a do sistema (o app não pinta o fundo: no iOS 26 ela é flutuante e translúcida), com ícone e rótulo da aba ativa na cor do texto. No lançamento são três abas: Início, Contas e Extrato (a aba Investir saiu do lançamento; está na tag `antes-da-limpeza`). O guia desenhou três abas diferentes, mas a navegação não mudou.
- **Avatar de banco** (`BankMark`): círculo de 40 com as iniciais, na cor de cada banco (`src/data/banks.ts`), para reconhecer a conta de relance. É a única exceção à paleta. Nunca o logo do banco.
- **Barras**: 8 de altura, raio 4, trilha em linha. No detalhe do fôlego, cada pilar tem uma barra de dez segmentos.

## O Baiu

O desenho é o do guia (`src/components/baiu/geometry.ts`, portado de `baiacu.js`). A nota de 0 a 100 controla corpo, cara e espinhos:
- O anel de espinhos tem sempre o mesmo tamanho; só o corpo cresce.
- Os espinhos abertos ficam petróleo (brancos sobre petróleo, com `onDeep`, e no modo escuro). Os fechados ficam em espinho-apagado. O resto do corpo não muda de cor em nenhum modo.
- Murcho fica triste e sem espinho aberto. Daí em diante o corpo enche, a boca vira "o" e depois sorriso, até todos os espinhos abertos em 100.
- O app chama de murcho tudo abaixo de 25, e o guia desenha triste abaixo de 20. Por isso `drawScore` encolhe as notas abaixo de 25, para a cara acompanhar o humor do app.
- `showScore` escreve a nota na barriga (Display 700, petróleo). A fala para leitores de tela sempre diz humor e nota.
- Movimento: infla uma vez ao aparecer, boia devagar, mexe as nadadeiras e pisca. Tocar e segurar estufa. Com Reduzir Movimento ligado, fica parado.
- Os espinhos são do baiacu, não são luz: nenhum texto fala em espinhos "acesos" nem em brilho (decisão do Pietro).

## Marca

- Logo (`Wordmark`): "baiu" em traço único arredondado, petróleo sobre claro e branco sobre petróleo; o pingo do i é sempre amarelo.
- Ícone do app: o mascote sobre petróleo. O ícone adaptativo do Android usa fundo #0F3238. A abertura (splash) também é petróleo.
- Ícone de notificação: silhueta branca sem espinhos (o guia pede a versão sem espinhos até 60 px).

## O que o guia não desenhou

Tablet, carregamento, erro de conexão, falta de internet, investimentos, transações, perfil e configurações. Essas telas seguem as regras acima.
