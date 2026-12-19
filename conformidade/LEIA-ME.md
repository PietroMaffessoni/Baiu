# Conformidade do Baiu

A lista de cuidados legais do app, item por item: o que já estava pronto, o que foi feito em 06/11/2026 e o que ainda depende de vocês. Isto não substitui a revisão de um advogado, que continua pendente.

Legenda: ✅ pronto · 🔧 feito em 06/11/2026 · 🆕 feito em 18/12/2026 · ⏳ falta, e depende de vocês · ➖ não se aplica ao Baiu hoje

Outros documentos desta pasta, que a ANPD pode pedir:

- [registro-de-operacoes.md](registro-de-operacoes.md): o registro das operações de tratamento (LGPD, art. 37) e o teste do legítimo interesse (art. 10).
- [ripd.md](ripd.md): o relatório de impacto à proteção de dados (art. 38).
- [incidentes.md](incidentes.md): o roteiro para quando vazar dado.

## Textos e aceite

| Item | Situação |
| --- | --- |
| Política de privacidade e termos de uso | ✅ No app (Ajustes, Sobre) e em `docs/`. 🔧 Prazos, encarregado, incidentes, cookies, marketing, menores e mudanças de texto revistos. O texto mora em `src/content/legal.json`; `node scripts/build-legal-docs.mjs` gera os `docs/` |
| Checkbox para aceitar os termos, com registro | ✅ No cadastro, desmarcado. O servidor recusa cadastro sem aceite e grava versão e data em `consents`. 🔧 Quando um texto muda, quem já tem conta vê o resumo (tela `/novos-termos`) e aceita de novo, e cada versão nova fica registrada |
| Encarregado de dados ou canal de contato | 🔧 Encarregado nomeado: Pietro Maffessoni, canal suporte.baiu@gmail.com (assunto "Privacidade") |
| Quem é o fornecedor | ✅ O Decreto 7.962/2013 (comércio eletrônico, art. 2º) pede, em lugar de destaque, o nome, o **CPF ou o CNPJ** e o **endereço físico e eletrônico** do fornecedor. O CPF basta: a lei não exige CNPJ. Desde 18/12/2026, a seção "Lei aplicável e contato" dos termos traz nome, CPF, endereço e e-mail do Pietro. O endereço é o mesmo do perfil de pagamentos do Google Play. Se abrirem CNPJ, troque pelos dados da empresa |

## Dados pessoais (LGPD)

| Item | Situação |
| --- | --- |
| Nada de rastrear antes do consentimento | ✅ Não há analytics, anúncios, identificador de publicidade nem pixel. O RevenueCat só liga depois que a conta existe. O manifesto do iPhone declara "sem rastreamento" |
| Banner de cookies com botão de recusar | ➖ O app não usa cookies. As páginas de `docs/` ficam no GitHub, que cuida dos cookies dele. Se um dia houver site próprio com analytics, aí precisa do banner, com "Recusar" do mesmo tamanho de "Aceitar" |
| Consentimento separado para marketing | ➖ O Baiu não manda propaganda. 🔧 A política promete que, se um dia mandar, vai pedir uma autorização à parte, desmarcada. Só crie essa caixa junto com o envio, nunca antes |
| Link de descadastro em todo e-mail | ➖ Os três e-mails (código, recuperação, senha alterada) são da conta e não precisam. Todo e-mail de novidades precisará ter |
| Coletar só o necessário | ✅ CPF não é guardado; finanças ficam no aparelho; "como conheceu" é opcional. ✅ O celular continua obrigatório (decisão do Pietro em 11/11/2026), com uso declarado: contato sobre a conta, avisos de segurança e suporte. Usá-lo para propaganda ou WhatsApp de novidades exige a autorização à parte do item de marketing |
| Prazo de cada dado | 🔧 A política lista o prazo de cada um. 🔧 Os registros de acesso (data, hora e IP) agora são apagados depois de 6 meses por uma tarefa diária (migração `20261106120000`) |
| Pedir acesso e exclusão | ✅ Corrigir em Minha conta, exportar em CSV, excluir a conta no app (desconecta bancos e apaga o RevenueCat) e por e-mail (`docs/excluir-conta.md`). 🔧 A política e Minha conta dizem que dá para pedir a cópia de tudo do servidor, em até 15 dias |
| Vazou dado com risco: avisar a ANPD em até 3 dias úteis | 🔧 Prometido na política, com o roteiro em [incidentes.md](incidentes.md). ⏳ Leiam o roteiro antes de lançar |
| Dados de crianças só com consentimento dos pais | ✅ O app é só para 18+: o cadastro pede a confirmação, o servidor recusa sem ela e a loja está como 18+. 🔧 A política diz que conta de menor é excluída e como os pais avisam |
| Contrato com quem processa os dados | ⏳ Veja "Operadores" abaixo |

## Compras e assinatura (Código de Defesa do Consumidor)

| Item | Situação |
| --- | --- |
| 7 dias de arrependimento | ✅ Nos termos e no atalho "Pedir reembolso". 🔧 Os termos agora dizem que, se a loja recusar, **o Baiu devolve** (pela loja ou por Pix). ⏳ Isso é obrigação sua: no Google Play dá para reembolsar pelo Play Console; na Apple, só a Apple reembolsa, então o caminho é Pix |
| Cancelar fácil pelo mesmo lugar onde assinou | ✅ Ajustes, Assinatura, "Cancelar assinatura" abre a página da loja onde a pessoa assinou |
| Avisar a renovação automática | ✅ Dito antes de assinar, junto do botão. 🆕 O aviso do fim da semana grátis passou de 2 para **3 dias antes** e agora diz a data da primeira cobrança, como pede o PL 4.734/2024 (veja "Normas novas"). Vem por notificação e também num aviso na tela inicial, que aparece mesmo com as notificações desligadas |
| Nada de taxa escondida | ✅ O preço vem da loja. 🔧 Os termos dizem que o preço mostrado é o total, sem taxa de adesão. 🔧 Corrigido: com o plano anual escolhido (sem semana grátis), a tela ainda dizia "Sua primeira semana é por nossa conta" e o preço do mensal |
| Nada de cronômetro falso | ✅ Não há. O contador de juros do Começar não é oferta: corre com o dado real do semestre (FecomercioSP) |
| Nada de avaliações falsas | ✅ `RELATOS` está vazio de propósito: só entram relatos reais, com autorização por escrito |
| Sem promessas que não cumprimos | ✅ Conferido nas fichas das lojas e no app: açaí, contas repetidas, dúvidas sobre economia e reserva e lembretes existem no código. 🔧 "Organize seu dinheiro sem digitar nada" virou "Seu dinheiro organizado num lugar só". 🔧 A política prometia avisar mudanças antes de valer, e não havia como: agora há |
| Cláusulas que o CDC anula | 🆕 Saíram dos termos o "oferecido como está" e o "não respondemos por perdas causadas por falha" (CDC, art. 25 e 51, I). Mudar funções agora dá direito a cancelar com devolução proporcional (art. 51, XIII). Os termos dizem que a pessoa pode ir à Justiça na cidade dela (art. 101, I) |
| Responder o consumidor | 🔧 Os termos e o suporte dizem "respondemos em até 5 dias" (Decreto 7.962/2013, art. 4º). ⏳ Cumpram esse prazo no e-mail |

## Marcas, licenças e acessibilidade

| Item | Situação |
| --- | --- |
| Licença de imagem, fonte e código | ✅ Ícones: SF Symbols só no iPhone (permitido pela Apple) e Material Symbols no Android (Apache 2.0). Fontes Red Hat Display e Red Hat Text (OFL 1.1, licença em `assets/fonts/OFL.txt`). Logo, mascote, ícone do app e telas foram feitos pelo próprio Pietro com ferramentas de IA (dezembro de 2026), sem designer contratado. ⚠️ Confira se os termos da ferramenta usada permitem uso comercial das imagens e guarde os arquivos de origem. Imagens feitas só por IA podem ter proteção de direito autoral limitada, então registrar a marca "Baiu" no INPI é o que protege o nome e o logo. Nenhuma biblioteca do app usa GPL ou AGPL. 🔧 Ajustes, Sobre, "Licenças de código aberto" mostra o aviso de cada biblioteca, como as licenças MIT, BSD e Apache pedem. Depois de trocar dependências, rode `node scripts/build-licenses.mjs` |
| Logo de cliente ou banco sem autorização | ✅ Os bancos aparecem com iniciais e cor próxima, nunca com a marca. Não há logo de cliente |
| Acessibilidade: contraste, texto e navegação | ✅ Botões e campos têm nome e papel para o leitor de tela; o texto acompanha o tamanho de letra do aparelho (só os números grandes e o teclado numérico ficam fixos). 🔧 Dois tons (`ink3` e `vermilion`) ficavam abaixo de 4,5:1 sobre os cartões claros e foram ajustados. ⏳ Testem uma vez com VoiceOver e TalkBack num aparelho de verdade |
| Formulários de privacidade das lojas | 🔧 Faltava declarar o "como conheceu o Baiu". Acrescentado em `store/` e no manifesto do iPhone (`app.json`) |

## Operadores (contrato com quem processa os dados)

| Quem | O que faz | Situação |
| --- | --- | --- |
| Supabase | Servidor, login, funções | ✅ O DPA já vale com os termos que vocês aceitaram. Recomendado, não obrigatório: guardar o PDF da versão atual (supabase.com/legal/dpa) numa pasta privada, como prova |
| RevenueCat | Confere a assinatura | ✅ Mesma situação: o DPA faz parte dos termos. Recomendado guardar o PDF (revenuecat.com/dpa) quando criarem a conta |
| Polp | Ponte com o Open Finance | ⏳ É o único que pede ação de verdade: ela recebe dados financeiros. Ao assinar o plano, confira se o contrato tem as cláusulas de proteção de dados; se não tiver, peça por escrito (uso só para o Baiu, segurança, aviso de incidente, prazos de 60 e 90 dias para apagar). Pergunte também em quanto tempo ela apaga os dados de quem cancela a autorização, para pôr na política. Depois, preencha o formulário de conformidade no painel |
| Celcoin | Recebe os dados dos bancos | ➖ Atua com os termos e a norma de privacidade dela, mostrados à pessoa ao conectar. O contrato é com a Polp |
| Envio de e-mails (SMTP) | Códigos e senha | ⏳ Ainda não escolhido (LEIA-ME do Supabase, passo 5). Recomendado: um provedor transacional (Resend, Brevo ou parecido), que já vem com DPA e entrega melhor. Dá para usar o Gmail, mas aí é preciso apagar de tempos em tempos os códigos que ficam na pasta Enviados, porque a política promete guardar os registros de envio por até 30 dias |
| Apple e Google | Cobram a assinatura | ➖ São controladores independentes, pelos contratos de desenvolvedor |
| GitHub | Páginas de ajuda e volta do Open Finance | ➖ Termos do GitHub; citado na política |

## Normas novas (pesquisa de 18/12/2026)

| Norma | O que pede | Situação do Baiu |
| --- | --- | --- |
| ECA Digital (Lei 15.211/2025, em vigor desde 17/03/2026, regulada pelo Decreto 12.880/2026, fiscalizada pela ANPD) | Produtos de acesso provável por menores precisam de proteção por padrão. Conteúdo impróprio para menores exige verificação de idade confiável, sem autodeclaração. As lojas passam a enviar aos apps um sinal da faixa etária | ✅ O Baiu não é conteúdo impróprio, então a confirmação de maioridade no cadastro basta. Não tem anúncios, perfis para publicidade, contato entre pessoas nem caixas de recompensa. 🆕 A política diz isso. ⏳ Quando Apple e Google liberarem o sinal de idade no Brasil, vale usá-lo para recusar contas de menores; não é urgente |
| PL 4.734/2024 (aprovado na Câmara em 08/12/2026, ainda no Senado) | Avisar pelo menos 3 dias antes de o período grátis virar cobrança, com a data e o valor. Avisar 30 dias antes da renovação de planos anuais. Cancelamento com efeito imediato | 🆕 Aviso de 3 dias, com data, já feito. ⏳ Se virar lei: aviso de 30 dias antes da renovação do plano anual (dá para fazer com notificação local) e acompanhar como Apple e Google tratam o cancelamento imediato, que é feito na loja |
| Resolução CD/ANPD nº 19/2024 (cláusulas-padrão, obrigatórias desde 23/08/2025) | Transferência internacional por contrato precisa das cláusulas-padrão da ANPD, sem mudar o texto | ⚠️ Os contratos de dados do Supabase e do RevenueCat só trazem as cláusulas europeias e não falam do Brasil (conferido em 18/12/2026). 🆕 A política passou a apoiar essas transferências no art. 33, IX (necessárias para executar o contrato), que não depende de cláusula. ⏳ Mesmo assim, escrevam ao suporte de cada um pedindo as "Brazil Standard Contractual Clauses (ANPD Resolution 19/2024)". É de graça e reforça a base |

## Riscos fora dos textos

| Risco | O que fazer |
| --- | --- |
| **Impostos.** O dinheiro das lojas é renda do Pietro como pessoa física | ⏳ Antes do primeiro pagamento das lojas, falem com um contador. Como pessoa física, a renda entra no carnê-leão todo mês e na declaração anual. O contador também compara com abrir uma empresa, que pode pagar menos imposto quando a receita crescer. Imposto não pago vira multa e processo da Receita, e esse é o risco jurídico mais provável do app dar certo |
| **Marca.** Alguém pode já ter registrado "Baiu" no INPI para apps ou finanças | 🆕 Pesquisado no INPI em 19/12/2026 (dados até 15/12/2026). Existe **um pedido com o mesmo nome**: processo 941835715, "baiu" (nome com logo), de uma pessoa física (Vitor Antonio Eloi de Melo), depositado em 10/11/2025 só na **classe 35** (comércio e propaganda: 323 itens, quase todos venda de produtos, entre eles "comércio de softwares baixáveis" e "consultoria em gestão de negócios"). Ainda não foi concedido: aguarda exame de mérito, e o prazo de oposição acabou em fevereiro de 2026. Não há marca "Baiu" nas classes do app: 9 (software), 36 (finanças) e 42 (serviços de software). Os nomes parecidos ainda em vigor (Baiúca, Baiuno, Baiuka) são de bares, roupas, música e parafusos. ⏳ Como no Brasil a marca é de quem pede primeiro, o seguro é pedir "Baiu" nas classes 9 e 42 (e 36, se quiserem) antes de divulgar. É opcional e pago: pela tabela oficial do INPI (dez/2025), pessoa física paga R$ 440 por classe com a especificação pré-aprovada (código 389), ou seja, R$ 880 nas classes 9 e 42. A concessão e os primeiros 10 anos não custam nada; a renovação a cada 10 anos custa R$ 500 por classe. Dá para pedir sozinho pelo e-Marcas, com a conta gov.br. O exame pode achar parecido com o pedido da classe 35 por causa do "comércio de softwares"; um advogado de marcas avalia isso. Vale acompanhar o processo 941835715 no INPI |
| **CPF e endereço públicos.** Os termos ficam no GitHub, que é público | ➖ É o que a lei pede de quem vende como pessoa física. Se isso incomodar, a saída é abrir uma empresa e trocar pelos dados dela |
| **Código público.** O repositório no GitHub é público: qualquer um vê e pode copiar o código | ➖ Sem licença publicada, o código continua protegido por direito autoral (Lei 9.610/1998 e Lei 9.609/1998), mas fica visível. Tornar o repositório privado é grátis, só que as páginas de ajuda e a página de volta do Open Finance, servidas pelo GitHub, dependem dele ser público. Se um dia o site baiu.app for ao ar, as páginas podem morar lá e o repositório fechar |
| **Recomendação de investimento.** Indicar ativo específico exige registro na CVM (Resolução CVM 20/2021) | ✅ O app não indica ativos e os termos dizem isso. Mantenham assim nas próximas funções e nas redes sociais |
| **Propaganda enganosa** (CDC, art. 37) | ✅ Fichas das lojas e textos do app conferidos. Ao postar nas redes, não prometam o que o app não faz e não usem depoimento que não seja real e autorizado |

## Para o advogado olhar

- Transferência internacional (Supabase e RevenueCat são dos EUA): confirmar a base usada na política (art. 33 da LGPD) diante da Resolução CD/ANPD nº 19/2024, que trata das cláusulas-padrão.
- Responsabilidade de quem vende como pessoa física, com CPF, e se vale abrir CNPJ antes de lançar (também por causa do Marco Civil, art. 15, e do endereço público que as lojas pedem).
- A promessa de devolver o valor por Pix quando a loja recusar.
- Os textos sobre a Celcoin e a Polp.

## Antes de cada publicação

- [ ] Mudou um texto legal? Troque `TERMS_VERSION` ou `PRIVACY_VERSION` em `src/lib/auth/types.ts`, escreva o resumo em `changes` no `src/content/legal.json` e gere os `docs/`.
- [ ] Trocou dependências? `node scripts/build-licenses.mjs`.
- [ ] Coletou um dado novo? Atualize a política, os formulários das lojas e o manifesto em `app.json`.
- [ ] Em `supabase/conferencia.sql`, os itens 44 e 45 (registros de acesso) estão com ✅.
