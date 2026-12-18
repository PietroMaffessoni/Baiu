-- Nova versão do termo de conexão com bancos (18/12/2026): a tela de conectar
-- passa a pedir a autorização para a Polp enviar a descrição dos movimentos à
-- OpenAI, nos Estados Unidos, que sugere as categorias. Quem conectar com a versão
-- antiga do app recebe "versão do termo desatualizada" e precisa atualizar o app.
-- Acompanha BANK_CONSENT_VERSION em src/lib/bank/client.ts.
update public.baiu_config set bank_consent_version = '2026-12-18';
