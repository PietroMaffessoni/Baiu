// Capturas da identidade Palco, a partir da versão web de teste do app, no claro e no escuro.
//
//   npm run capturas:palco                 gera a versão web e captura as telas
//   npm run capturas:palco -- --sem-build  reaproveita a versão web já gerada (e2e/.web)
//
// Saída: e2e/capturas/palco/{claro,escuro}-{inicio,inicio-rolado,extrato,contas}.png, as telas que só
// herdam componentes ({claro,escuro}-herda-{folego,ajustes,vencimentos,movimento}.png) e
// claro-vazio-{inicio,extrato,contas}.png (conta nova, sem dados). Não mexe em store/imagens.
const { spawnSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { PORT, launch, newPhone, tools } = require('./lib');

const ROOT = path.resolve(__dirname, '..');
const WEB = path.join(__dirname, '.web');
const OUT = path.join(__dirname, 'capturas', 'palco');
// Data fixa: as capturas não mudam com o dia.
const DIA = new Date('2026-11-10T12:00:00-03:00');

function build() {
  console.log('Gerando a versão web de teste...');
  const r = spawnSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, {
    cwd: ROOT,
    stdio: ['ignore', 'ignore', 'inherit'],
    shell: true,
    env: { ...process.env, EXPO_PUBLIC_AUTH_FAKE: '1', CI: '1' },
  });
  if (r.status !== 0) throw new Error('expo export falhou');
}

function serve(root) {
  const types = { '.js': 'application/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json' };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
      res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    server.listen(PORT, () => resolve(server));
  });
}

/** Rola a área rolável mais alta da tela visível. */
async function scrollTo(page, y) {
  await page.evaluate((top) => {
    const els = [...document.querySelectorAll('div')].filter((d) => {
      const s = getComputedStyle(d);
      return /(auto|scroll)/.test(s.overflowY) && d.scrollHeight > d.clientHeight + 20 && d.getBoundingClientRect().width > 300;
    });
    const el = els.sort((a, b) => b.scrollHeight - a.scrollHeight).find((d) => d.offsetParent !== null);
    if (el) {
      el.scrollTop = top;
      el.dispatchEvent(new Event('scroll'));
    }
  }, y);
  await page.waitForTimeout(700);
}

async function capture(browser, scheme) {
  const tag = scheme === 'dark' ? 'escuro' : 'claro';
  const { ctx, page } = await newPhone(browser, { deviceScaleFactor: 3, colorScheme: scheme });
  await page.clock.setFixedTime(DIA);
  const t = tools(page, 'palco');
  const shot = async (name) => {
    await t.W(1500);
    await page.screenshot({ path: path.join(OUT, `${tag}-${name}.png`) });
  };
  await t.go('/');
  await t.btn('Explorar com dados de exemplo', { wait: 4500 });
  await shot('inicio');
  await scrollTo(page, 600);
  await shot('inicio-rolado');
  await scrollTo(page, 0);
  await t.tap('Extrato', { nth: -1, wait: 900 });
  await shot('extrato');
  await t.tap('Contas', { nth: -1, wait: 900 });
  await shot('contas');
  // telas que só herdam os componentes, para conferir que nada quebrou
  await t.tap('Início', { nth: -1, wait: 900 });
  await page.getByLabel(/^Fôlego \d+ de 100/).first().click();
  await shot('herda-folego');
  await page.goBack();
  await t.W(900);
  await t.btn('Ajustes', { wait: 900 });
  await shot('herda-ajustes');
  await t.tap('Vencimentos', { nth: -1, wait: 900 });
  await shot('herda-vencimentos');
  await page.goBack();
  await t.W(900);
  await page.goBack();
  await t.W(900);
  await t.btn('Registrar movimento', { wait: 1200 });
  await shot('herda-movimento');
  await ctx.close();
}

async function captureEmpty(browser) {
  const { ctx, page } = await newPhone(browser, { deviceScaleFactor: 3, colorScheme: 'light' });
  await page.clock.setFixedTime(DIA);
  const t = tools(page, 'palco');
  const shot = async (name) => {
    await t.W(1500);
    await page.screenshot({ path: path.join(OUT, `claro-vazio-${name}.png`) });
  };
  await t.signup('Helena Prado', 'helena.prado@gmail.com', '11996421873');
  await shot('inicio');
  await t.tap('Extrato', { nth: -1, wait: 900 });
  await shot('extrato');
  await t.tap('Contas', { nth: -1, wait: 900 });
  await shot('contas');
  await ctx.close();
}

(async () => {
  const args = process.argv.slice(2);
  if (!args.includes('--sem-build') || !fs.existsSync(path.join(WEB, 'index.html'))) build();
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve(WEB);
  const browser = await launch();
  try {
    await capture(browser, 'light');
    await capture(browser, 'dark');
    await captureEmpty(browser);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`Capturas em ${path.relative(ROOT, OUT)}: ${fs.readdirSync(OUT).length} imagens.`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
