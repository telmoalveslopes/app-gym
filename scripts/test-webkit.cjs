// Abre a app no motor do Safari (WebKit do Playwright) como um iPhone 13, fecha o guia «Como começar», carrega em cada
// separador de baixo, tira capturas para .test-webkit/ e mostra os erros da consola. Só no PC (ver docs/FERRAMENTAS.md secção 2).
// Uso: noutro terminal `npm run test:cloud -- 5182`; depois `npm run test:webkit` (outro endereço: npm run test:webkit -- http://localhost:5181/)
// O Playwright está instalado à parte (npm i -g playwright); este script procura-o também na pasta global do npm.
const path = require('node:path'), fs = require('node:fs'), cp = require('node:child_process');
let pw; try { pw = require('playwright'); } catch { pw = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright')); }
const {webkit, devices} = pw;
const url = process.argv[2] || 'http://localhost:5182/', out = path.resolve(__dirname, '..', '.test-webkit');
fs.mkdirSync(out, {recursive: true});
(async () => {
  const b = await webkit.launch();
  const p = await (await b.newContext({...devices['iPhone 13']})).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('consola: ' + m.text()); });
  await p.goto(url, {waitUntil: 'load'});
  await p.waitForTimeout(2500);
  await p.screenshot({path: path.join(out, '0-inicio.png')});
  const fechar = p.locator('button[onclick="closeFB()"]').first();
  if (await fechar.isVisible().catch(() => false)) { await fechar.click(); await p.waitForTimeout(600); }
  const tabs = p.locator('nav button');
  const n = await tabs.count();
  for (let i = 0; i < n; i++) {
    const nome = (await tabs.nth(i).innerText()).trim().replace(/\s+/g, ' ');
    try { await tabs.nth(i).click({timeout: 3000}); await p.waitForTimeout(700); await p.screenshot({path: path.join(out, (i + 1) + '-' + nome + '.png')}); console.log('ok:', nome); }
    catch (e) { errs.push('clique em «' + nome + '» falhou: ' + e.message.split('\n')[0]); }
  }
  console.log('Capturas em .test-webkit/');
  console.log(errs.length ? 'ERROS:\n' + errs.join('\n') : 'Sem erros.');
  await b.close();
  process.exit(errs.length ? 1 : 0);
})();
