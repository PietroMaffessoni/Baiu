// Os avisos do Baiu no Início, calculados no aparelho. A conversa saiu do app (a tela /baiu fica no
// código para voltar depois): nenhum convite para conversar pode aparecer, e nada vai para a IA.
const CHAT = ['Conversar com o Baiu', 'Conversar sobre isso', 'converse com o Baiu'];

module.exports = async ({ page, step, go, btn, text, W, signup }) => {
  // ---------- modo exemplo ----------
  await go('/');
  await step('01 boas-vindas apresenta os avisos', async () => {}, ['O Baiu avisa quando um gasto foge do normal'], CHAT);
  await step('02 no exemplo, o Baiu fala no início', () => btn('Explorar com dados de exemplo', { wait: 4500 }), [
    'O Baiu notou', 'Dispensar',
  ], CHAT);
  await step('03 um aviso por vez; a conta que se repete abre o lembrete preenchido', async () => {
    const before = await text();
    await btn('Dispensar', { wait: 900 });
    if ((await text()) === before) throw new Error('dispensar não trocou o aviso');
    for (let i = 0; i < 6 && !(await page.getByRole('button', { name: 'Criar lembrete' }).count()); i++) await btn('Dispensar', { wait: 900 });
    await btn('Criar lembrete', { wait: 1200 });
  }, [
    'Quanto vai pagar?',
  ]);
  await step('04 de volta, o aviso do lembrete já foi visto', async () => {
    await page.goBack();
    await W(1200);
  }, [], ['Reconheci que conta de luz', ...CHAT]);
  await step('05 dispensar some com os avisos, sem convite para conversar', async () => {
    while (await page.getByRole('button', { name: 'Dispensar' }).count()) await btn('Dispensar', { wait: 900 });
  }, [], ['O Baiu notou', ...CHAT]);

  // ---------- conta real (servidor falso) ----------
  // o modo exemplo não sobrevive a recarregar a página: volta à tela inicial
  await go('/');
  await signup('Carla Mendes', 'carla.mendes@gmail.com', '11996421873');
  await step('06 conta nova: o Baiu se apresenta no início', async () => {}, ['Oi, Carla! Eu sou o Baiu.', 'Entendi'], CHAT);
  await step('07 entendi fecha a apresentação', () => btn('Entendi', { wait: 1000 }), [], ['Eu sou o Baiu', ...CHAT]);
  await step('08 a apresentação não volta depois de recarregar', () => go('/'), [], ['Eu sou o Baiu', ...CHAT]);
  await step('09 ajustes: avisos em Notificações, sem assistente', () => go('/ajustes'), [
    'Notificações', 'Avisar vencimentos', 'Avisos de gastos',
  ], ['Assistente', 'Conversa com IA', 'Usar meus números', 'O que o Baiu envia', 'Rever a apresentação', ...CHAT]);
  await step('10 nada foi para a IA', async () => {
    const db = await page.evaluate(() => JSON.parse(localStorage.getItem('baiu:fake-ai') || '{"count":0}'));
    if (db.consented || db.count) throw new Error('a IA foi usada: ' + JSON.stringify(db));
  });
};
module.exports.pace = { go: 1300, btn: 600 };
