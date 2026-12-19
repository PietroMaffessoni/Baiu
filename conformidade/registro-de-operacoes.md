# Registro das operações de tratamento

A LGPD (art. 37) manda o controlador manter um registro de cada tratamento de dados pessoais que faz. Agente de pequeno porte pode usar um modelo simplificado (Resolução CD/ANPD nº 2/2022, art. 9º), e é o que está aqui. A ANPD pode pedir este documento a qualquer momento: mantenham-no atualizado sempre que o app passar a coletar um dado novo ou trocar de fornecedor.

- **Controlador:** Pietro Maffessoni, pessoa física (os dados completos estão nos termos de uso).
- **Encarregado:** Pietro Maffessoni, suporte.baiu@gmail.com, assunto "Privacidade".
- **Última revisão:** 18/12/2026.

## Operações

| # | O quê | Dados | De quem | Para quê | Base legal | Onde fica e quem recebe | Prazo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Conta | Nome, e-mail, celular, senha (só o hash) | Quem cria conta | Login, confirmação de e-mail, recuperação de senha, suporte | Execução do contrato (art. 7º, V) | Supabase, região São Paulo. Acesso eventual da equipe do Supabase dos EUA (art. 33, IX) | Enquanto a conta existir |
| 2 | Aceites | Versão dos termos e da política, maioridade, data | Quem cria conta | Provar o que a pessoa aceitou | Obrigação legal e exercício de direitos (art. 7º, II e VI) | Supabase | Enquanto a conta existir |
| 3 | Registros de acesso | Data, hora e IP de cada login | Quem entra na conta | Segurança da conta e guarda prevista no Marco Civil | Legítimo interesse (art. 7º, IX) e obrigação legal (art. 7º, II) | Supabase (serviço de autenticação) | 6 meses, apagados por tarefa diária |
| 4 | Como conheceu | Resposta opcional (Instagram, indicação...) | Quem responde no começo do app | Saber quais canais trazem gente | Legítimo interesse (art. 7º, IX); veja o teste abaixo | Supabase | Enquanto a conta existir |
| 5 | Bancos conectados | Identificador da conexão, banco, datas, categorias autorizadas, versão do aviso aceito | Quem conecta banco | Manter e provar a autorização do Open Finance | Consentimento (art. 7º, I) | Supabase | Enquanto a conta existir |
| 6 | Dados dos bancos | Contas, saldos, cartões, faturas, movimentos, investimentos | Quem conecta banco | Organizar as finanças no aparelho | Consentimento (art. 7º, I) | Celcoin e Polp (Brasil), guardados pela Polp. Passam pelo servidor sem ficar. Destino final: o aparelho | Enquanto a conexão existir; Polp apaga em 60 dias (90 nas cópias) se o contrato acabar |
| 7 | CPF | CPF do titular | Quem conecta banco | Criar a autorização no banco | Consentimento (art. 7º, I) | Polp e Celcoin. O Baiu não guarda | Conforme a Polp e a Celcoin |
| 8 | Categorias por IA | Descrição dos movimentos e nome dos estabelecimentos, que pode trazer o nome de quem enviou ou recebeu um Pix | Quem conecta banco, e terceiros citados nas descrições | Sugerir categorias | Consentimento (art. 7º, I); transferência com consentimento específico (art. 33, VIII) | OpenAI (EUA), suboperadora da Polp, sem treino de modelos | Até 30 dias na OpenAI |
| 9 | Assinatura | Id aleatório da conta, recibos da loja, modelo do aparelho, sistema, versão do app, país, IP | Quem assina | Saber se a assinatura está ativa | Execução do contrato (art. 7º, V); transferência necessária ao contrato (art. 33, IX) | RevenueCat (EUA). Apple e Google como controladores independentes | Enquanto a conta existir |
| 10 | E-mails da conta | E-mail e o código enviado | Quem cria conta ou recupera a senha | Entregar códigos | Execução do contrato (art. 7º, V) | Provedor de SMTP (a escolher) | Até 30 dias |
| 11 | Suporte | E-mail e o conteúdo da mensagem | Quem escreve ao suporte | Responder | Execução do contrato e exercício de direitos (art. 7º, V e VI) | Gmail (suporte.baiu@gmail.com) | Até 5 anos (CDC, art. 27) |

Dados que ficam só no aparelho, cifrados, e por isso não entram como tratamento no servidor: contas, movimentos e vencimentos digitados à mão, regras de categoria, preferências e as respostas do começo do app sobre idade e objetivos, que nem são guardadas.

Medidas de segurança: veja a seção Segurança da política, `supabase/LEIA-ME.md` e o roteiro de [incidentes](incidentes.md).

## Teste do legítimo interesse

A LGPD (art. 10) e o guia da ANPD sobre legítimo interesse (2024) pedem que quem usa essa base faça e guarde um teste de balanceamento. O Baiu usa a base em duas operações.

### Registros de acesso (operação 3)

1. **Finalidade legítima:** proteger a conta contra invasão e fraude, por exemplo bloqueando muitas senhas erradas seguidas. A guarda por 6 meses também é a prevista no Marco Civil da Internet (art. 15).
2. **Necessidade:** só data, hora e IP. Sem localização precisa, sem identificador do aparelho, sem histórico de uso dentro do app.
3. **Balanceamento:** a pessoa espera que um app com login registre acessos. Os dados não são usados para nada além da segurança e só saem com ordem judicial.
4. **Salvaguardas:** apagamento automático em 6 meses, acesso restrito aos dois sócios, previsão na política e direito de oposição pelo canal do encarregado. Sem esses registros, porém, não há como proteger a conta.

**Conclusão:** o legítimo interesse prevalece.

### Como conheceu o Baiu (operação 4)

1. **Finalidade legítima:** saber quais canais de divulgação funcionam.
2. **Necessidade:** uma resposta de lista curta, opcional, sem texto livre.
3. **Balanceamento:** a pergunta é feita na tela, a pessoa pode pular e a resposta não muda nada no app. Não é usada para propaganda, perfil ou contato.
4. **Salvaguardas:** está prevista na política, é apagada com a conta e a pessoa pode pedir para apagá-la antes.

**Conclusão:** o legítimo interesse prevalece. Se um dia a resposta servir para outra coisa, como propaganda, refaçam este teste.
