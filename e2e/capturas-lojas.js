// Gera as imagens das lojas a partir da versão web de teste do app.
//
//   npm run store:images                 gera a versão web, captura as telas e monta as imagens
//   npm run store:images -- --sem-build  reaproveita a versão web já gerada (e2e/.web)
//
// As telas usam os dados de exemplo do app; bancos conectados e assinatura usam o banco e a loja de teste.
// Saída: store/imagens/app-store (1320 × 2868), store/imagens/google-play (1080 × 1920, banner e ícone)
// e store/imagens/revisao-assinatura.png, a captura da tela de assinatura que a Apple pede na revisão.
const { spawnSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { BASE, PORT, launch, newPhone, tools } = require('./lib');

const ROOT = path.resolve(__dirname, '..');
const WEB = path.join(__dirname, '.web');
const RAW = path.join(__dirname, 'capturas', 'lojas');
// Data fixa: as imagens não mudam com o dia.
const DIA = new Date('2026-11-10T12:00:00-03:00');
const OUT = path.join(ROOT, 'store', 'imagens');
const url = (p) => 'file:///' + p.replace(/\\/g, '/');

/** Capturas cujo topo é o palco da identidade Palco. */
const STAGE_SHOTS = ['inicio', 'extrato', 'contas'];

/** Ordem, arquivo, título e subtítulo de cada captura. O Google Play aceita até 8. */
const SHOTS = [
  ['inicio', 'Seu dinheiro com fôlego', 'O Baiu enche a cada bom hábito.'],
  ['bancos', 'Conecte seus bancos', 'Pelo Open Finance, tudo chega sozinho.'],
  ['folego', 'Entenda sua nota', 'Quatro pilares e o próximo passo, em reais.'],
  ['extrato', 'Veja para onde foi', 'O extrato do mês, dia a dia.'],
  ['vencimentos', 'Nenhum vencimento esquecido', 'Lembrete um dia antes e no dia.'],
];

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

/** Captura as telas cruas, no tamanho de um iPhone (393 × 852 pontos, 3x). */
async function captureRaw(browser) {
  fs.rmSync(RAW, { recursive: true, force: true });
  fs.mkdirSync(RAW, { recursive: true });
  const hd = { deviceScaleFactor: 3, reducedMotion: 'reduce' };

  // Dados de exemplo, navegando por dentro do app (o modo exemplo não sobrevive a recarregar a página).
  {
    const { ctx, page } = await newPhone(browser, hd);
    await page.clock.setFixedTime(DIA);
    const t = tools(page, 'lojas');
    const shot = async (name) => {
      await t.W(1800);
      await page.screenshot({ path: path.join(RAW, name + '.png') });
    };
    const back = async () => {
      await page.goBack();
      await t.W(900);
    };
    await t.go('/');
    await t.btn('Explorar com dados de exemplo', { wait: 4500 });
    // o Início com o aviso do Baiu
    await shot('inicio');
    // o Baiu sozinho, para o banner do Google Play
    const baiu = page.getByRole('button', { name: /^Baiu, / }).first();
    // esconde o resto da tela, que passa por trás da caixa do desenho
    await baiu.evaluate((el) => {
      document.body.style.visibility = 'hidden';
      el.style.visibility = 'visible';
    });
    await baiu.screenshot({ path: path.join(RAW, 'baiu.png'), omitBackground: true });
    await page.evaluate(() => (document.body.style.visibility = ''));
    await page.getByLabel(/^Fôlego \d+ de 100/).first().click();
    await shot('folego');
    await back();
    await t.tap('Extrato', { nth: -1, wait: 900 });
    await shot('extrato');
    await t.tap('Início', { nth: -1, wait: 900 });
    await t.btn('Ajustes', { wait: 900 });
    await t.tap('Vencimentos', { nth: -1, wait: 900 });
    await shot('vencimentos');
    await ctx.close();
  }

  // Conta com o banco de teste conectado.
  {
    const { ctx, page } = await newPhone(browser, hd);
    await page.clock.setFixedTime(DIA);
    const t = tools(page, 'lojas');
    await t.signup('Helena Prado', 'helena.prado@gmail.com', '11996421873');
    await t.btn('Conecte seu banco', { wait: 1200 });
    await page.getByRole('checkbox', { name: 'Autorizo esse envio à OpenAI, nos Estados Unidos' }).first().click();
    await t.W(300);
    await t.btn('Continuar', { wait: 1500 });
    await t.btn('Banco Exemplo', { wait: 700 });
    await t.field('CPF do titular da conta').fill('52998224725');
    await t.btn('Ir para o banco', { wait: 4500 });
    await page.screenshot({ path: path.join(RAW, 'bancos.png') });
    await ctx.close();
  }

  // Tela de assinatura, como aparece no iPhone para quem acabou de criar a conta, só com o plano mensal.
  {
    const { ctx, page } = await newPhone(browser, hd);
    await page.clock.setFixedTime(DIA);
    const t = tools(page, 'lojas');
    await t.go('/');
    await page.evaluate(() => localStorage.setItem('baiu:fake-store', JSON.stringify({ subs: {}, trialUsed: {}, offered: ['mensal'] })));
    await t.signup('Helena Prado', 'helena.prado@gmail.com', '11996421873', { subscribe: false });
    await t.W(1500);
    // na loja de teste, o app escreve "loja de teste" onde o iPhone escreve "App Store"
    await page.evaluate(() => {
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) n.nodeValue = n.nodeValue.replace(/loja de teste/g, 'App Store');
    });
    const text = await t.text();
    if (!text.includes('Começar minha semana grátis') || text.includes('Anual')) throw new Error('tela de assinatura inesperada: ' + text.slice(0, 300));
    await page.screenshot({ path: path.join(OUT, 'revisao-assinatura.png') });
    await ctx.close();
  }
}

const FONTS = `
@font-face { font-family: ZB; src: url('${url(path.join(ROOT, 'assets/fonts/RedHatDisplay-SemiBold.ttf'))}'); }
@font-face { font-family: ZM; src: url('${url(path.join(ROOT, 'assets/fonts/RedHatText-Regular.ttf'))}'); }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #0F3238; overflow: hidden; }
`;

// logotipo do guia visual (o mesmo de src/components/wordmark.tsx)
const WORDMARK = (w, tint = '#FFFFFF') => `
<svg width="${w}" height="${(w * 118) / 294}" viewBox="-10 -108 294 118">
  <g fill="none" stroke="${tint}" stroke-width="17" stroke-linecap="round">
    <path d="M0 -98V0"/><circle cx="30" cy="-30" r="30"/><circle cx="119" cy="-30" r="30"/><path d="M149 -60V0"/>
    <path d="M181 -60V0"/><path d="M213 -60V-30A30 30 0 0 0 273 -30M273 -60V0"/>
  </g>
  <circle cx="181" cy="-91" r="11" fill="#E2AE3A"/>
</svg>`;

/** A captura dentro de um celular, com título e subtítulo em cima. */
function framed({ W, H, phoneW, top, title, sub, titleSize, subSize, padTop, img }) {
  const s = phoneW / 393;
  // telas com o palco petróleo no topo: a barra de status acompanha, com letras claras
  const stage = STAGE_SHOTS.includes(img);
  const barBg = stage ? '#0F3238' : '#E8EEED';
  const barInk = stage ? '#FFFFFF' : '#0F3238';
  return `<html><head><style>${FONTS}
  .cap { position:absolute; left:0; right:0; top:${padTop}px; text-align:center; padding:0 22px; }
  .t { font-family: ZB; color:#FFFFFF; font-size:${titleSize}px; line-height:1.15; letter-spacing:-0.5px; }
  .s { font-family: ZM; color:#B9CBCA; font-size:${subSize}px; line-height:1.35; margin-top:${subSize * 0.55}px; }
  .phone { position:absolute; left:50%; top:${top}px; width:${phoneW + 12 * s}px; transform:translateX(-50%);
           border-radius:${58 * s}px; padding:${6 * s}px; background:#2F5358; box-shadow: 0 ${20 * s}px ${60 * s}px rgba(0,0,0,0.35); }
  .screen { border-radius:${52 * s}px; overflow:hidden; background:#E8EEED; }
  .bar { height:${50 * s}px; display:flex; align-items:center; justify-content:space-between; padding:0 ${30 * s}px 0 ${38 * s}px;
         font-family: ZM; color:${barInk}; background:${barBg}; font-size:${16 * s}px; }
  .bat { width:${25 * s}px; height:${12 * s}px; border:${1.5 * s}px solid ${barInk}; border-radius:${3.5 * s}px; padding:${1.5 * s}px; opacity:0.9 }
  .bat i { display:block; height:100%; width:80%; background:${barInk}; border-radius:${1.5 * s}px; }
  .screen img { display:block; width:${phoneW}px; }
  </style></head><body style="width:${W}px;height:${H}px;position:relative">
  <div class="cap"><div class="t">${title}</div><div class="s">${sub}</div></div>
  <div class="phone"><div class="screen"><div class="bar"><span>9:41</span><span class="bat"><i></i></span></div>
  <img src="${url(path.join(RAW, img + '.png'))}"></div></div>
  </body></html>`;
}

async function compose(browser) {
  for (const dir of ['app-store', 'google-play']) {
    fs.mkdirSync(path.join(OUT, dir), { recursive: true });
    for (const f of fs.readdirSync(path.join(OUT, dir))) if (/^\d\d-.*\.jpg$/.test(f)) fs.rmSync(path.join(OUT, dir, f));
  }
  const tmp = path.join(RAW, '_quadro.html');
  const render = async (html, w, h, dpr, file, type = 'jpeg') => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    fs.writeFileSync(tmp, '<meta charset="utf-8">' + html);
    await page.goto(url(tmp));
    await page.waitForTimeout(500);
    await page.screenshot({ path: file, type, ...(type === 'jpeg' ? { quality: 92 } : {}) });
    await ctx.close();
  };
  let i = 0;
  for (const [img, title, sub] of SHOTS) {
    const n = String(++i).padStart(2, '0');
    // App Store, iPhone de 6,9 polegadas: 1320 × 2868
    await render(framed({ W: 440, H: 956, phoneW: 340, top: 190, title, sub, titleSize: 34, subSize: 18, padTop: 62, img }), 440, 956, 3, path.join(OUT, 'app-store', `${n}-${img}.jpg`));
    // Google Play, celular 9:16: 1080 × 1920
    await render(framed({ W: 360, H: 640, phoneW: 250, top: 140, title, sub, titleSize: 26, subSize: 14.5, padTop: 40, img }), 360, 640, 3, path.join(OUT, 'google-play', `${n}-${img}.jpg`));
  }
  // Gráfico de destaque do Google Play: 1024 × 500, com o Baiu capturado na tela inicial.
  // Fundo névoa: o Baiu vem da tela clara, com espinhos em petróleo
  const fish = 'data:image/png;base64,' + fs.readFileSync(path.join(RAW, 'baiu.png')).toString('base64');
  await render(`<html><head><style>${FONTS}
    .f { position:absolute; left:770px; top:250px; width:330px; transform:translate(-50%,-50%); }
    .l { position:absolute; left:72px; top:118px; }
    .t { font-family: ZB; color:#0F3238; font-size:50px; line-height:1.08; margin-top:34px; letter-spacing:-1px; }
    .s { font-family: ZM; color:#44696C; font-size:21px; margin-top:16px; }
  </style></head><body style="width:1024px;height:500px;position:relative;background:#E8EEED">
    <img class="f" src="${fish}">
    <div class="l">${WORDMARK(170, '#0F3238')}<div class="t">Seu dinheiro<br>com fôlego</div><div class="s">Finanças pessoais, privadas e sem planilha.</div></div>
  </body></html>`, 1024, 500, 1, path.join(OUT, 'google-play', 'banner-1024x500.jpg'));
  // Ícone do Google Play: 512 × 512
  await render(`<html><head><style>${FONTS}</style></head><body style="width:512px;height:512px"><img src="${url(path.join(ROOT, 'assets/images/icon.png'))}" style="width:512px;height:512px;display:block"></body></html>`, 512, 512, 1, path.join(OUT, 'google-play', 'icone-512.png'), 'png');
  fs.rmSync(tmp, { force: true });
}

(async () => {
  const args = process.argv.slice(2);
  if (!args.includes('--sem-build') || !fs.existsSync(path.join(WEB, 'index.html'))) build();
  const server = await serve(WEB);
  const browser = await launch();
  try {
    if (!args.includes('--so-montar')) await captureRaw(browser);
    await compose(browser);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`Imagens prontas em ${path.relative(ROOT, OUT)} (base ${BASE}).`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
