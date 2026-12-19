# Relatório de impacto à proteção de dados (RIPD)

A ANPD pode exigir este relatório do controlador (LGPD, art. 38). Ele é recomendado quando o tratamento pode ser de alto risco. Pela Resolução CD/ANPD nº 2/2022 (art. 4º), isso ocorre quando há ao mesmo tempo:

- um critério geral: grande escala, ou tratamento que possa afetar significativamente direitos;
- um critério específico: tecnologia nova, vigilância, decisão automatizada ou dados sensíveis.

O Baiu trata dados financeiros, que podem afetar significativamente a pessoa. Também usa inteligência artificial nas categorias, pela Polp, o que pode contar como tecnologia nova. Por cautela, o Baiu se trata como alto risco: tem encarregado nomeado e mantém este relatório. Revise-o a cada mudança grande no app e, no mínimo, uma vez por ano.

- **Controlador e encarregado:** Pietro Maffessoni, suporte.baiu@gmail.com.
- **Versão:** 18/12/2026.

## 1. O tratamento

O Baiu organiza as finanças pessoais. Os registros ficam no aparelho, cifrados com AES-256-GCM e com a chave no Keychain ou no Keystore. Opcionalmente, a pessoa conecta bancos pelo Open Finance. Nesse caso:

1. os dados vêm do banco para a Celcoin (instituição autorizada pelo Banco Central);
2. a Polp, operadora do Baiu, guarda esses dados e envia a descrição dos movimentos à OpenAI para sugerir categorias;
3. a função `bank`, no Supabase, repassa ao aparelho só o necessário, sem guardar nem registrar em logs.

O servidor guarda apenas a conta, os aceites, as conexões e os registros de acesso. A lista completa está no [registro de operações](registro-de-operacoes.md).

## 2. Necessidade e proporcionalidade

- **Finanças fora do servidor:** guardá-las só no aparelho reduz muito o dano de um vazamento no servidor.
- **O que chega ao aparelho:** a função `bank` tira o CPF, o nome do titular, o número completo das contas e o nome ou documento de quem está do outro lado de um Pix.
- **Categorias pedidas ao banco:** só as três que o app usa (conta, cartão e investimentos). Crédito e câmbio não são pedidos.
- **CPF:** usado só para criar a autorização e não é guardado.
- **Rastreamento:** não há analytics, anúncios nem identificador de publicidade.
- **Celular obrigatório:** é o ponto menos mínimo. Foi mantido por decisão do controlador, com uso declarado (assuntos da conta, segurança e suporte).

## 3. Riscos e medidas

| Risco | Chance | Dano | Medidas já em vigor | Risco que sobra |
| --- | --- | --- | --- | --- |
| Vazamento dos cadastros no servidor (nome, e-mail, celular) | Baixa | Médio: golpes por e-mail ou WhatsApp | RLS em todas as tabelas, permissões mínimas, chave pública sem acesso direto, senha forte e confirmação de e-mail, revisão de segurança de 18/12/2026, roteiro de incidentes | Baixo |
| Acesso indevido a dados de banco de outra pessoa | Baixa | Alto: exposição da vida financeira | A função `bank` confere o login a cada pedido e só entrega conexões da própria conta, com limite de pedidos por minuto e por dia | Baixo |
| Vazamento na Polp, na Celcoin ou na OpenAI | Baixa | Alto | Empresas especializadas e reguladas (Celcoin), contrato com a Polp, OpenAI sem treino e com retenção de até 30 dias. Consentimento específico e em destaque antes de conectar | Médio. Depende de terceiros: por isso o contrato com a Polp precisa das cláusulas de dados |
| Celular roubado ou perdido | Média | Alto | Dados cifrados, chave presa ao aparelho, bloqueio opcional por Face ID ou digital, valores escondidos com um toque | Baixo |
| Painel da equipe invadido (Supabase, Polp, RevenueCat, GitHub) | Média | Alto | Segredos fora do Git; ⏳ verificação em duas etapas em todos os painéis | Médio, até ligarem a verificação em duas etapas |
| Transferência internacional sem garantia adequada | Média | Médio | Supabase e RevenueCat com base no art. 33, IX (necessária ao contrato); OpenAI com consentimento específico (art. 33, VIII). ⏳ Pedir ao Supabase e ao RevenueCat as cláusulas-padrão da ANPD | Médio |
| Categoria errada levando a uma decisão financeira ruim | Média | Baixo | Termos avisam que a IA pode errar; a pessoa confere e corrige; o app não toma decisões nem recomenda produtos | Baixo |
| Menor de idade usando o app | Baixa | Baixo | Cadastro só para 18+, com confirmação; loja classificada como 18+; sem anúncios, sem perfil e sem contato entre pessoas | Baixo |

## 4. Conclusão

Com as medidas em vigor, o risco que sobra é aceitável para lançar. Faltam três pendências, todas sem custo:

1. Ligar a verificação em duas etapas em todos os painéis.
2. Confirmar as cláusulas de proteção de dados no contrato da Polp.
3. Pedir ao Supabase e ao RevenueCat as cláusulas-padrão da ANPD (Resolução CD/ANPD nº 19/2024).
