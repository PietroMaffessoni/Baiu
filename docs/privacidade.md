# Política de Privacidade do Baiu

Atualizada em 18 de dezembro de 2026.

O Baiu é um aplicativo de organização financeira pessoal desenvolvido por Pietro Maffessoni, que é o controlador dos dados tratados pelo app. Esta política explica, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018), quais dados usamos, por quê e como você controla cada um deles.

## Resumo

Seus registros financeiros ficam no seu aparelho, criptografados. Se você conectar seus bancos pelo Open Finance, os dados vêm do banco e passam pelo nosso servidor só para chegar ao seu celular: não guardamos seus saldos nem seus movimentos. A Polp, empresa que faz a ponte com os bancos, envia a descrição dos movimentos à OpenAI, nos Estados Unidos, para sugerir a categoria de cada um.

O Baiu avisa quando um gasto foge do normal e reconhece contas que se repetem. Esses avisos são calculados no próprio aparelho, sem internet e sem inteligência artificial.

Para criar sua conta, guardamos no nosso servidor apenas nome, e-mail, celular, a senha protegida e o registro de quando você aceitou estes termos e, se você responder, como conheceu o Baiu.

O Baiu é uma assinatura, com a primeira semana grátis. Quem cobra é a App Store ou o Google Play: não recebemos o número do seu cartão nem seus dados de pagamento.

Não vendemos dados, não temos anúncios, não usamos cookies nem ferramentas de rastreamento e não mandamos propaganda.

## Dados da conta, no servidor

Nome completo, e-mail e celular, informados por você no cadastro.

Como você conheceu o Baiu (Instagram, indicação, loja de apps...), se você responder no começo do app. A resposta é opcional e serve só para sabermos quais canais trazem gente.

Senha: guardada só em forma de hash, um código que não permite recuperar a senha original. Nem nós conseguimos ver sua senha.

Registros de aceite: a versão dos Termos de uso e da Política de privacidade aceitos, a confirmação de maioridade e a data.

Bancos conectados: o identificador de cada conexão no provedor, o nome da instituição, a data e o registro da sua autorização. Saldos e movimentos não ficam no servidor.

Dados técnicos de segurança: data, hora e endereço IP dos acessos à conta, registrados pelo serviço de autenticação para proteger sua conta e prevenir fraudes.

## Dados financeiros, no aparelho

As contas, saldos, movimentos, vencimentos, investimentos e preferências, digitados por você ou trazidos dos seus bancos, ficam guardados apenas no seu aparelho. Nada disso fica no servidor.

Esses dados são cifrados com AES-256-GCM, pela criptografia do próprio aparelho, ou com XChaCha20-Poly1305 onde ela não estiver disponível. A chave fica no Keychain do iPhone ou no Keystore do Android, presa a este aparelho e separada por conta: quem entra com outra conta no mesmo aparelho não consegue ler os seus registros.

A categoria de cada movimento (mercado, salário, transporte...) é escolhida no próprio aparelho. Nos movimentos que vêm dos bancos, o app também considera a categoria sugerida pela Polp (veja Bancos conectados). Quando você corrige uma categoria, o Baiu aprende e guarda essa regra só no seu aparelho.

No começo do app, você pode dizer para quem é o Baiu, a sua idade e o que faria com o dinheiro, para ver a conta do quanto escapa na vida inteira. Essas respostas ficam só na tela: não são guardadas nem enviadas.

## Bancos conectados (Open Finance)

Conectar bancos é opcional. Você autoriza no Baiu e depois no app do seu banco, pelo Open Finance, o sistema regulado pelo Banco Central. O Baiu nunca vê sua senha do banco e não consegue movimentar dinheiro: o acesso é só para leitura.

Os dados vêm do seu banco para a Celcoin Instituição de Pagamento, autorizada pelo Banco Central e participante do Open Finance, que os recebe conforme os Termos de Uso e a Norma de Privacidade Externa dela, apresentados quando você conecta. A Polp, empresa brasileira de tecnologia, faz a ponte entre a Celcoin e o Baiu, como operadora a pedido do Baiu. Elas recebem os dados que você autorizar: contas e saldos, cartões e faturas, movimentos (valor, data e descrição) e investimentos, com o histórico que cada banco disponibiliza.

Para sugerir a categoria de cada movimento e padronizar o nome dos estabelecimentos, a Polp envia à OpenAI, empresa dos Estados Unidos, a descrição dos movimentos e o nome dos estabelecimentos, como suboperadora. Isso faz parte do serviço da Polp e acontece em toda conexão. A descrição pode trazer o nome de quem enviou ou recebeu um Pix ou uma transferência, quando o banco o inclui. A Polp informa que esses dados não são usados para treinar modelos de inteligência artificial. Antes de conectar, o Baiu pede, em destaque, a sua autorização para esse envio. Sem ela, não é possível conectar bancos.

Para criar a autorização, você informa o seu CPF. Ele vai para a Polp e a Celcoin, e o banco confere se é o titular da conta. O Baiu não guarda o seu CPF.

Para o seu aparelho mandamos só o necessário para organizar suas finanças. Não repassamos ao app seu CPF, o nome do titular, o número completo das contas nem o nome ou o documento de quem enviou ou recebeu um Pix; do outro lado de um Pix ou TED, o app só sabe se é pessoa ou empresa.

Os dados passam pelo nosso servidor apenas para chegar ao seu celular. Não ficam guardados no servidor e não são registrados em logs.

A autorização vale por prazo indeterminado, até você cancelar. Você pode cancelar a qualquer momento em Bancos conectados, no próprio Baiu, ou no app do seu banco. Ali também ficam todas as autorizações que você já deu, inclusive as canceladas. Ao cancelar, o Baiu encerra a autorização no Open Finance e você escolhe se mantém ou apaga do aparelho os dados que já vieram.

## Assinatura

O Baiu é cobrado por assinatura, com a primeira semana grátis. A compra, a cobrança, a forma de pagamento e os reembolsos ficam com a App Store (Apple) ou com o Google Play (Google), conforme as regras e a política de privacidade de cada loja. O Baiu não recebe o número do seu cartão nem outros dados de pagamento.

Para saber se a sua assinatura está ativa, usamos o RevenueCat, empresa dos Estados Unidos que confere os recibos das lojas, como operadora. Ele recebe o código aleatório que identifica sua conta no Baiu (nunca o nome, o e-mail ou o celular), os recibos da loja (plano, preço, datas de compra, de renovação e de cancelamento) e dados técnicos do aparelho, como modelo, sistema, versão do app, país da loja e endereço IP.

O nosso servidor consulta o RevenueCat só para liberar as funções que dependem da assinatura, como os bancos conectados. Não guardamos seu histórico de compras no nosso servidor.

Ao excluir sua conta, apagamos seu cadastro no RevenueCat. As lojas mantêm o registro das compras conforme as regras delas e as obrigações fiscais.

## Para que usamos e com qual base legal

Criar e manter sua conta, permitir o login, confirmar seu e-mail, recuperar a senha e responder seus pedidos de suporte: execução do contrato de uso do app (art. 7º, V, da LGPD). O acesso que a equipe do Supabase, nos Estados Unidos, pode ter ao servidor é necessário para executar esse contrato (art. 33, IX).

Guardar o registro dos aceites e responder a autoridades quando a lei exigir: cumprimento de obrigação legal e exercício regular de direitos (art. 7º, II e VI).

Registrar acessos e bloquear tentativas suspeitas, como muitas senhas erradas seguidas: legítimo interesse em manter sua conta segura (art. 7º, IX) e a guarda de registros de acesso prevista no Marco Civil da Internet (art. 7º, II).

Saber como você conheceu o Baiu, se você responder: legítimo interesse em entender quais canais trazem gente (art. 7º, IX). A resposta é opcional, não afeta nada no app e não é usada para propaganda.

Conectar seus bancos, buscar e organizar seus dados financeiros: seu consentimento (art. 7º, I), dado no Baiu e confirmado no seu banco pelo Open Finance. Você pode revogar quando quiser.

Sugestão de categorias pela Polp, com envio da descrição dos movimentos à OpenAI, nos Estados Unidos: faz parte da conexão que você autorizou (art. 7º, I). A transferência internacional se apoia no seu consentimento específico, pedido em destaque na tela de conectar banco (art. 33, VIII), e nos mecanismos do art. 33 adotados pela Polp no contrato dela com a OpenAI. Os detalhes podem ser pedidos pelo canal do encarregado.

Assinatura: conferir se ela está ativa, liberar as funções que dependem dela e avisar antes do fim da semana grátis: execução do contrato (art. 7º, V). O envio ao RevenueCat, nos Estados Unidos, é necessário para executar esse contrato (art. 33, IX).

O e-mail e o celular só são usados para assuntos da sua conta: códigos de confirmação, recuperação de senha, avisos de segurança e respostas ao suporte. Não enviamos propaganda nem novidades.

Se um dia quisermos mandar novidades, vamos pedir uma autorização à parte, desmarcada, que você pode recusar sem perder nada do app e retirar quando quiser. Todo e-mail desse tipo terá um link para sair da lista.

## Com quem os dados são compartilhados

Supabase: provedor que hospeda o servidor de contas, faz a autenticação e roda a função que encaminha os dados dos bancos conectados, como operador dos dados. Os dados ficam em servidores na região de São Paulo, no Brasil. Como o Supabase é uma empresa dos Estados Unidos, a equipe dele pode acessar o servidor de fora do Brasil para manutenção e suporte. Essa transferência internacional é necessária para executar o contrato de uso do app (art. 33, IX, da LGPD).

Polp: faz a ponte com o Open Finance, como operadora, só se você conectar algum banco. Recebe e guarda os dados que você autorizou no banco, em servidores no Brasil, com criptografia e controle de acesso, para entregá-los ao Baiu. Se o contrato entre o Baiu e a Polp terminar, ela apaga ou anonimiza os dados em até 60 dias, e as cópias de segurança em até 90 dias, salvo obrigação legal.

Celcoin Instituição de Pagamento: instituição autorizada pelo Banco Central que recebe os dados dos bancos pelo Open Finance, só se você conectar algum banco, conforme os Termos de Uso e a Norma de Privacidade Externa dela.

OpenAI: contratada pela Polp, como suboperadora, só se você conectar algum banco. Recebe a descrição dos movimentos e o nome dos estabelecimentos para sugerir categorias, sem usá-los para treinar modelos. Fica nos Estados Unidos, o que configura transferência internacional, feita com o seu consentimento específico (art. 33, VIII) e com os mecanismos do art. 33 da LGPD adotados pela Polp.

Provedor de envio de e-mails: recebe apenas o seu e-mail para entregar os códigos de confirmação e de recuperação de senha, como operador.

Apple e Google: as lojas processam a compra e a cobrança da assinatura, conforme as políticas delas. O Baiu recebe delas apenas o recibo da compra, sem dados de pagamento.

RevenueCat: confere os recibos das lojas e informa se a assinatura está ativa, como operador. Fica nos Estados Unidos, o que configura transferência internacional, necessária para executar o contrato de assinatura (art. 33, IX).

GitHub: hospeda as páginas de ajuda e a página de volta do Open Finance. Como qualquer site, recebe o endereço IP de quem as abre, conforme a política dele.

Cada operador só pode usar os dados para o serviço que presta ao Baiu, conforme o contrato ou os termos de serviço firmados com ele, que trazem regras de proteção de dados.

Não compartilhamos dados com anunciantes, bancos ou parceiros comerciais. Autoridades só recebem dados mediante ordem judicial ou exigência legal.

## Por quanto tempo guardamos

Nome, e-mail, celular, senha protegida e como você conheceu o Baiu: enquanto sua conta existir. Ao excluir a conta, saem do nosso servidor na hora.

Registros de aceite dos termos e da política: enquanto sua conta existir, como prova do que você aceitou. Saem junto com a conta.

Registros de acesso (data, hora e endereço IP de cada login): 6 meses, como prevê o Marco Civil da Internet (Lei 12.965/2014, art. 15). Depois disso são apagados automaticamente, mesmo que você tenha excluído a conta antes. Só são entregues a autoridades com ordem judicial.

Conexões com bancos: enquanto estiverem ativas. Ao cancelar uma autorização, ou ao excluir sua conta, o Baiu a encerra no Open Finance. O histórico das autorizações (banco, categorias de dados e datas) fica guardado enquanto sua conta existir, como prova do consentimento e para você consultar em Bancos conectados.

Dados dos bancos na Polp: guardados por ela só para entregar ao Baiu, conforme o contrato entre os dois. Se o contrato entre o Baiu e a Polp terminar, ela apaga ou anonimiza os dados em até 60 dias, e as cópias de segurança em até 90 dias.

Descrições enviadas à OpenAI pela Polp: até 30 dias, o prazo máximo que a OpenAI guarda os dados recebidos pela API para prevenir abuso.

Cadastro da assinatura no RevenueCat: enquanto sua conta existir. É apagado quando você exclui a conta. As lojas guardam o registro das compras pelos prazos delas e da lei fiscal.

Registros de envio dos e-mails da conta, no provedor de envio: até 30 dias.

Mensagens trocadas com o suporte: até 5 anos depois do atendimento, o prazo para reclamar de um serviço no Código de Defesa do Consumidor (art. 27). Se você pedir, apagamos antes, a não ser que a lei mande guardar.

Cópias de segurança automáticas do servidor: são sobrescritas em até 30 dias. Dados apagados somem delas nesse prazo.

Os registros financeiros do aparelho são apagados quando você exclui a conta, apaga os dados em Ajustes ou desinstala o app.

## Seus direitos

Pela LGPD (art. 18), você pode confirmar se tratamos seus dados, acessá-los, corrigi-los, pedir anonimização, bloqueio ou eliminação, pedir a portabilidade, saber com quem foram compartilhados, revogar consentimentos, se opor a um tratamento feito por legítimo interesse e reclamar à Autoridade Nacional de Proteção de Dados (ANPD), em gov.br/anpd.

Você pode não dar os consentimentos que o Baiu pede. A consequência é só não usar a função que depende deles: sem autorizar o Open Finance e o envio à OpenAI, você não conecta bancos, mas continua usando o app com contas e movimentos digitados à mão. Revogar um consentimento vale dali em diante e não desfaz o que já foi feito com base nele.

No próprio app: veja e corrija seus dados em Ajustes, Minha conta; exporte seus registros em CSV em Ajustes; desconecte bancos em Ajustes, Bancos conectados; veja, cancele ou peça reembolso da assinatura em Ajustes, Assinatura; e exclua a conta em Minha conta, Excluir conta.

Para qualquer outro pedido, inclusive uma cópia completa de tudo que o nosso servidor guarda sobre você, escreva para suporte.baiu@gmail.com, com o assunto "Privacidade". Respondemos em até 15 dias (art. 19 da LGPD).

## Segurança

A comunicação com o servidor usa conexão criptografada (HTTPS). A sessão de login fica cifrada no aparelho. Você pode exigir Face ID, digital ou o código do aparelho para abrir o app.

Se acontecer um incidente de segurança que possa trazer risco ou dano relevante a você, como um vazamento, avisaremos você e a ANPD em até 3 dias úteis depois de sabermos que ele atingiu dados pessoais, como pedem a LGPD (art. 48) e o regulamento da ANPD (Resolução CD/ANPD nº 15/2024).

O aviso diz o que aconteceu, quais dados foram afetados, os riscos para você, o que já fizemos e o que você pode fazer para se proteger.

## Cookies e rastreamento

O Baiu é um app e não usa cookies. Não tem anúncios, ferramentas de análise de uso nem identificador de publicidade, nem antes nem depois do cadastro. Nada sobre o que você faz no app é enviado para medir uso ou para terceiros.

As páginas de ajuda e desta política ficam no GitHub, que segue a política de cookies dele.

## Permissões opcionais

Face ID, Touch ID ou biometria: usados apenas para desbloquear o app, se você ligar essa opção. A verificação é feita pelo sistema do aparelho; o Baiu só recebe a resposta de sucesso ou falha.

Notificações: usadas para lembrar vencimentos, para avisar quando o Baiu nota um gasto fora do normal e para avisar 3 dias antes de a semana grátis da assinatura acabar. Tudo é agendado no próprio aparelho e o texto não mostra valores: o aviso da semana grátis diz só a data em que a cobrança começa. Os avisos de gastos e da assinatura podem ser desligados em Ajustes.

## Backups e troca de aparelho

Sua conta funciona em qualquer aparelho. Os registros digitados à mão ficam só no aparelho onde foram criados e não são sincronizados. Os bancos conectados voltam a trazer os dados quando você entra em outro aparelho.

No Android, os dados do Baiu ficam fora do backup na nuvem. No iPhone, o arquivo cifrado pode entrar no backup do aparelho, mas a chave não sai dele.

Para levar seus registros com você, use Exportar em Ajustes.

## Menores de idade

O Baiu é destinado a maiores de 18 anos, e o cadastro pede essa confirmação. O app não é direcionado a crianças e adolescentes: não tem anúncios, não cria perfis de comportamento para publicidade, não tem conversa nem contato entre pessoas e não tem caixas de recompensa. Não coletamos de propósito dados de crianças e adolescentes, nem com autorização dos pais.

Se soubermos que uma conta pertence a um menor, ela será excluída, com os dados dela. Pais ou responsáveis que souberem de uma conta assim podem escrever para suporte.baiu@gmail.com.

## Mudanças nesta política

Se esta política mudar, a nova versão aparece no app e nesta página, com a data de atualização.

Quem já tem conta vê no app um resumo do que mudou e aceita a nova versão antes de continuar. O aceite fica registrado com a data. Até aceitar, você ainda pode ver e cancelar a assinatura, exportar seus registros e excluir a conta.

## Contato e encarregado de dados

Encarregado pelo tratamento de dados pessoais (art. 41 da LGPD): Pietro Maffessoni.

Canal do encarregado: suporte.baiu@gmail.com, com o assunto "Privacidade". Por ele você pede seus direitos, tira dúvidas e faz reclamações sobre seus dados. A ANPD também pode falar conosco por ele.
