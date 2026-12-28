// Ce que partagent les vérifications : ouvrir un appareil, lire son nombre, ranger le linge, mesurer, assembler les captures.
import fs from 'fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { lisible } from '../lisible.mjs';

export const ADRESSE = process.env.URL_JEU ?? 'http://localhost:5201/';
export const ouvrir = () => chromium.launch({ channel: 'chrome' });
export const taille = (t) => t.replace('t', '').split('x').map(Number);
export const auDoigt = (t) => t.endsWith('t');
const VUES = 'centom/vues/';
fs.mkdirSync(VUES, { recursive: true });

export const NOMS = ['Léa', 'Karim', 'Jeanne', 'Marius', 'Inès', 'Théo', 'Nadia', 'Paul', 'Bastien-Louis', 'Zoé'];
let mauvais = 0;
export const ko = (vrai, quoi) => {
  if (!vrai) mauvais++;
  console.log(`${vrai ? 'OK' : 'KO'} ${quoi}`);
};
/** Une chose qui doit être vraie, sinon la vérification échoue. */
export const exige = (vrai, quoi) => {
  if (vrai) return;
  console.log(`KO EXC ${quoi}`);
  throw new Error(quoi);
};
/** Un seul point à revoir suffit à faire échouer la vérification. */
export const bilan = () => {
  console.log(`fini, ${mauvais} point(s) à revoir`);
  if (mauvais) process.exitCode = 1;
};

export async function appareil(b, t, { options = null, depart = '', garde = null, calme = false } = {}) {
  const [width, height] = taille(t);
  const doigt = auDoigt(t);
  const c = garde ?? (await b.newContext({ viewport: { width, height }, deviceScaleFactor: doigt ? 2 : 1, hasTouch: doigt, isMobile: doigt, reducedMotion: calme ? 'reduce' : 'no-preference' }));
  if (options) await c.addInitScript((o) => { if (location.protocol !== 'about:' && !sessionStorage.getItem('pose')) { localStorage.setItem('centom.options', JSON.stringify(o)); sessionStorage.setItem('pose', '1'); } }, options);
  const p = await c.newPage();
  Object.assign(p, { taille: t, doigt, err: [], trames: [], envois: [] });
  p.on('pageerror', (e) => p.err.push('EXC ' + e.message));
  p.on('console', (m) => (m.type() === 'error' && !/WebSocket|ERR_INTERNET|favicon/.test(m.text()) && p.err.push('console ' + m.text()), process.env.DBG && m.text().startsWith('DBG') && console.log(p.nom ?? '', m.text())));
  p.on('websocket', (w) => {
    w.on('framereceived', (f) => p.trames.push(String(f.payload)));
    w.on('framesent', (f) => p.envois.push(String(f.payload)));
  });
  p.cdp = await c.newCDPSession(p);
  p.bas = async (x, y) => (doigt ? p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }) : (await p.mouse.move(x, y), await p.mouse.down()));
  p.va = (x, y) => (doigt ? p.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }) : p.mouse.move(x, y));
  p.haut = () => (doigt ? p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : p.mouse.up());
  p.tape = async (sel, ms = 30) => {
    const l = typeof sel === 'string' ? p.locator(sel).first() : sel.first();
    await l.waitFor({ state: 'visible', timeout: 12000 });
    await l.evaluate((e) => { if (e.closest('.ecran,.feuillet-corps')) e.scrollIntoView({ block: 'center' }); });
    // Le bouton de vote ne répond pas au doigt juste après un linge lâché : comme une vraie main, on attend qu'il se rallume.
    for (let i = 0; i < 40 && (await l.evaluate((e) => 'frais' in e.dataset)); i++) await p.waitForTimeout(50);
    const r = await l.boundingBox();
    const appuyer = async () => { await p.evaluate(() => { window.__ev = []; }); await p.bas(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(ms); await p.haut(); await p.waitForTimeout(40); };
    await appuyer();
    // Un appui sans effet est une faute du jeu : on rappuie pour voir la suite, mais la vérification échoue.
    if (doigt && !(await p.evaluate(() => (window.__ev ?? ['click']).some((e) => e.includes('click'))).catch(() => true))) { ko(false, `appui perdu : ${await l.innerText().catch(() => '?')}`); await appuyer(); }
  };
  p.but = (nom) => p.getByRole('button', { name: nom });
  p.phase = () => p.evaluate(() => { const t = document.querySelector('.jeu'); return t ? t.dataset.phase : document.querySelector('.fin') ? 'fin' : 'ailleurs'; });
  await p.addInitScript(() => { window.__ev = []; for (const t of ['pointerdown', 'pointerup', 'pointercancel', 'click', 'touchcancel', 'contextmenu']) window.addEventListener(t, (e) => { window.__ev.push(`${Math.round(performance.now())} ${t} ${e.target.className?.baseVal ?? e.target.className ?? ''}`.slice(0, 60)); window.__ev = window.__ev.slice(-9); }, true); });
  p.constat = async (nom) => { await p.screenshot({ path: `${VUES}echec-${nom}.png` }); return JSON.stringify(await p.evaluate(() => ({ ev: window.__ev, maintenant: Math.round(performance.now()), titre: document.querySelector('.consigne')?.innerText, erreur: document.querySelector('.erreur')?.innerText, mains: document.querySelector('.mains')?.innerText }))); };
  await p.goto(ADRESSE + depart);
  await p.waitForSelector('.ecran,.jeu');
  await p.evaluate(() => document.fonts.ready);
  return p;
}

// ─── Jouer ───────────────────────────────────────────────────────────────────
/** De quoi écrire : du très court au plus long permis, et des mots larges. */
export const EXEMPLES = ['Un hamster', 'Mammouth', 'Le grand huit du parc d’eau', 'Oie', 'Un crocodile affamé', 'Ma belle-mère', 'Coccinelle', 'Supermarché', 'Le marchand de glaces', 'Un orage', 'Extraterrestre', 'Un taureau vexé', 'Papi', 'La dernière part de tarte', 'Un moustique', 'Wagon', 'Le canapé', 'Un volcan en colère', 'Chaussette', 'Un requin', 'Le chat du voisin', 'Une limace', 'La tronçonneuse', 'Un pigeon', 'Une raclette géante', 'Le facteur', 'Un porc-épic', 'Bzzz', 'Une avalanche', 'Le dentiste', 'Un caniche royal', 'Pantoufles', 'Un hippopotame', 'La sirène des pompiers', 'Un yaourt', 'Le métro bondé'];
exige(EXEMPLES.every((x) => [...x].length <= 30), 'un exemple de la vérification est trop long');
let ecrits = 0;
export const exemple = () => EXEMPLES[ecrits++ % EXEMPLES.length];

/** Maintient l'étiquette, lit, relâche, et vérifie que rien ne reste dans la page. */
export async function lire(p, avant = null, prise = '.etiquette-prise') {
  const r = await p.locator(prise).first().boundingBox();
  await p.bas(r.x + r.width / 2, r.y + r.height / 2);
  await p.waitForSelector('.etiquette-dedans', { timeout: 5000 });
  await p.waitForTimeout(220);
  const nombres = (await p.locator('.etiquette-dedans .etiquette-nombre').allTextContents()).map(Number);
  // Ouverte, l'étiquette se lit en entier : ni hors de l'écran, ni sous autre chose.
  const lisible = await p.evaluate(() => { const b = document.querySelector('.etiquette-dedans').getBoundingClientRect(); return b.top >= 0 && b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; });
  ko(lisible, 'l’étiquette ouverte tient dans l’écran');
  if (avant) await avant();
  await p.haut();
  await p.waitForFunction(() => !document.querySelector('.etiquette-dedans'), null, { timeout: 5000 });
  exige((await p.locator('.etiquette-nombre,.linge-dos').count()) === 0, 'un nombre reste dans la page une fois l’étiquette refermée');
  return nombres;
}

/** Le linge dans l'ordre du fil : son texte, et sa boîte. */
export const surLeFil = (p) => p.evaluate(() => [...document.querySelectorAll('.fil .place')].map((e) => { const b = e.getBoundingClientRect(); return { v: Number(e.dataset.linge), place: Number(e.getAttribute('aria-label').match(/place (\d+) sur/)[1]), texte: e.querySelector('.linge-face .linge-texte').textContent, x: b.x + b.width / 2, y: b.y + b.height / 2, h: b.height, w: b.width }; }).sort((a, b) => a.place - b.place));
export const pose = (p) => p.waitForTimeout(300);

/** Glisser un vêtement jusqu'à une place, comme une vraie main : par étapes, et en visant du regard. */
export async function glisser(p, de, vers, { milieu = null, sec = false } = {}) {
  const leve = p.doigt ? Math.min(de.h * 0.5, 64) : 0;
  const Y = Math.min(p.viewportSize().height - 4, vers.y + leve);
  await p.bas(de.x, de.y);
  for (let i = 1; i <= 7; i++) {
    await p.va(de.x + ((vers.x - de.x) * i) / 7, de.y + ((Y - de.y) * i) / 7);
    await p.waitForTimeout(16);
    if (milieu && i === 5) await milieu();
  }
  await p.waitForTimeout(40);
  await p.haut();
  if (!sec) await pose(p);
}
/** Déplace `v` à la place `k` (à partir de 0) d'une des trois façons. */
export async function mettre(p, v, k, facon, opt) {
  const l = await surLeFil(p);
  const de = l.find((x) => x.v === v), vers = l[k];
  if (de.place - 1 === k) return;
  if (facon === 'glisse') await glisser(p, de, vers, opt);
  else if (facon === 'touche') {
    await p.bas(de.x, de.y); await p.waitForTimeout(30); await p.haut(); await pose(p);
    if (opt?.milieu) await opt.milieu();
    await p.bas(vers.x, vers.y); await p.waitForTimeout(30); await p.haut(); await pose(p);
  } else if (facon === 'boutons') {
    await p.bas(de.x, de.y); await p.waitForTimeout(30); await p.haut(); await pose(p);
    for (let i = de.place - 1; i !== k; i += Math.sign(k - i)) { await p.tape(p.but(k > i ? /plus grand/ : /plus petit/)); await p.waitForTimeout(60); }
    await p.tape(p.but('Voter ici')); await pose(p);
  } else {
    await p.locator(`[data-linge="${v}"]`).focus();
    await p.keyboard.press('Space'); await p.waitForTimeout(80);
    for (let i = de.place - 1; i !== k; i += Math.sign(k - i)) { await p.keyboard.press(k > i ? 'ArrowRight' : 'ArrowLeft'); await p.waitForTimeout(60); }
    await p.keyboard.press('Space'); await pose(p);
  }
  const la = (await surLeFil(p)).findIndex((x) => x.v === v);
  // Le fil peut s'envoler si le vote vient de se refermer : l'ordre voté est revérifié à la fin de la manche.
  if (la >= 0) ko(la === k, `${facon} : « ${de.texte} » va de la place ${de.place} à la place ${k + 1}${la === k ? '' : ` (arrivé en ${la + 1})`}`);
}

// ─── Mesurer ce qu'on voit ───────────────────────────────────────────────────
export const mesure = (p) => p.evaluate(() => {
  const W = innerWidth, H = innerHeight, doigt = matchMedia('(pointer: coarse)').matches, mini = W >= 1000 && !doigt ? 16 : 14;
  const vis = (e) => { if (!e.checkVisibility({ contentVisibilityAuto: true })) return false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.05 || s.clipPath === 'inset(50%)') return false; } return true; };
  const nom = (e) => (e.getAttribute('aria-label') || e.innerText || e.getAttribute('class') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 34);
  const modale = [...document.querySelectorAll('[role=dialog]')].filter(vis).pop();
  const r = { debord: [], petit: [], cible: [], dehors: [], couvert: [], coupe: [] };
  if (document.documentElement.scrollWidth > W) r.debord.push(`largeur +${document.documentElement.scrollWidth - W}`);
  if (document.querySelector('.jeu,.accueil') && document.documentElement.scrollHeight > H + 1) r.debord.push(`hauteur +${document.documentElement.scrollHeight - H}`);
  const jeu = document.querySelector('.jeu');
  if (jeu && jeu.scrollHeight > jeu.clientHeight + 2) r.debord.push(`la partie dépasse de ${jeu.scrollHeight - jeu.clientHeight}`);
  for (const e of document.querySelectorAll('.scene,.ecrire,.attente,.demo,.accueil main')) if (vis(e) && !e.closest('[data-phase=bilan]') && !document.querySelector('[data-glisse]') && e.scrollHeight > e.clientHeight + 9) r.debord.push(`${e.className} +${e.scrollHeight - e.clientHeight}`);
  const w = document.createTreeWalker(document.body, 4);
  while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.data.trim() || e.closest('script,style') || !vis(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < mini - 0.05) r.petit.push(`${w.currentNode.data.trim().slice(0, 24)} ${f.toFixed(1)}`); }
  for (const e of document.querySelectorAll('button,a,input,summary')) {
    if (/radio|checkbox/.test(e.type) ? !vis(e.closest('label')) : !vis(e)) continue;
    if (modale && !modale.contains(e)) continue;
    const z = /radio|checkbox/.test(e.type) ? e.closest('label') : e, b = z.getBoundingClientRect();
    if (b.width < 2) continue;
    if (doigt && (b.width < 43.5 || b.height < 43.5)) r.cible.push(`${nom(e)} ${Math.round(b.width)}x${Math.round(b.height)}`);
    if (b.left < -1 || b.right > W + 1) r.dehors.push(nom(e));
    if (e.closest('.jeu,.accueil') && !e.closest('.feuillet-corps') && (b.top < -1 || b.bottom > H + 1)) r.dehors.push(`${nom(e)} (${Math.round(b.bottom)} sur ${H})`);
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    if (x > 0 && x < W && y > 0 && y < H) { const q = document.elementFromPoint(x, y); if (q && !z.contains(q) && !q.contains(z) && !q.closest('.depart') && !q.closest('.tenu-par') && !q.closest('[data-glisse]') && !e.closest('.reglages,.registre,.feuillet-corps')) r.couvert.push(`${nom(e)} < ${nom(q)}`); }
  }
  for (const e of document.querySelectorAll('.consigne p,.bouton-texte,.plaque,.bout span,.fenetre .nom,.presents .nom,.code,.etiquette-titre,.mot,.linge-nom')) {
    if (!vis(e)) continue; const b = e.getBoundingClientRect();
    if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth) r.coupe.push(`${nom(e)} +${e.scrollWidth - e.clientWidth}`);
    if (b.left < -1 || b.right > W + 1) r.coupe.push(`${nom(e)} sort de l’écran`);
  }
  // Le texte du linge tient dans sa zone, sans couper un mot en deux.
  for (const e of document.querySelectorAll('.linge-texte')) {
    if (!vis(e)) continue;
    const z = e.closest('.linge-zone');
    if (e.scrollHeight > z.clientHeight + 3) r.coupe.push(`« ${e.textContent} » dépasse du linge (${e.scrollHeight} sur ${z.clientHeight})`);
    const t = e.firstChild; if (!t?.data || e.closest('[data-vent],[data-tombe],[data-tenu],[data-glisse]')) continue;
    for (const m of t.data.matchAll(/[^ \u00a0-]+/g)) { const g = document.createRange(); g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); if (new Set([...g.getClientRects()].map((x) => Math.round(x.top))).size > 1) r.coupe.push(`« ${t.data} » coupé en plein mot`); }
  }
  // À qui est chaque vêtement : toujours écrit.
  for (const e of document.querySelectorAll('.fil .place')) if (!e.querySelector('.linge-nom')?.textContent.trim()) r.coupe.push(`${nom(e)} sans prénom`);
  // Rien ne se marche dessus : bouts du fil, linge, boutons, consigne.
  if (jeu && !modale) {
    const pieces = [...document.querySelectorAll('.haut > *,.scene > .bout,.bouts,.fil .place,.ecrire-linge > .linge,.etiquette,.mots,.mains > *,.serre,.attente > *')].filter((e) => vis(e) && !e.closest('.pancarte,[data-glisse],[data-tenu],[data-vent]') && e.getBoundingClientRect().width > 1);
    const croise = (a, b, m = 3) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m;
    for (let i = 0; i < pieces.length; i++) for (let k = i + 1; k < pieces.length; k++) {
      const [a, b] = [pieces[i], pieces[k]];
      if (a.contains(b) || b.contains(a)) continue;
      if (croise(a.getBoundingClientRect(), b.getBoundingClientRect())) r.couvert.push(`${nom(a)} et ${nom(b)}`);
    }
    const f = document.querySelector('.fil .place')?.getBoundingClientRect();
    if (f) r.fil = `${document.querySelectorAll('.fil .place').length} vêtements de ${Math.round(f.width)}x${Math.round(f.height)}`;
  }
  return r;
});

export function album(p, prefixe) {
  const f = [];
  const vues = new Map();
  const vue = async (n, { attente = 350, contraste = false, une = true } = {}) => {
    if (une && vues.has(n)) return;
    vues.set(n, 1);
    await p.waitForTimeout(attente);
    const x = `${VUES}${prefixe}-${String(f.length + 1).padStart(2, '0')}-${n}.png`;
    await p.screenshot({ path: x });
    f.push(x);
    const { fil, ...m } = await mesure(p);
    const l = Object.entries(m).filter(([, v]) => v.length).map(([k, v]) => `${k} : ${[...new Set(v)].join(' | ')}`);
    if (contraste) for (const o of await lisible(p)) if (o.k < 4.45 && !o.inactif) l.push(`pâle : ${o.t} ${o.k}`);
    ko(l.length === 0, `${prefixe} ${n}${fil ? ` (${fil})` : ''}${l.map((y) => '\n    ' + y).join('')}`);
  };
  vue.fichiers = f;
  vue.erreurs = () => { for (const e of p.err.splice(0)) console.log(`KO ${e}`); };
  return vue;
}
export async function planche(fichiers, sortie, h = 844, parLigne = 6) {
  const comp = [];
  let y = 0, W = 0;
  for (let i = 0; i < fichiers.length; i += parLigne) {
    let x = 0;
    for (const f of fichiers.slice(i, i + parLigne)) {
      const im = await sharp(f).resize({ height: h }).toBuffer({ resolveWithObject: true });
      comp.push({ input: im.data, left: x, top: y });
      x += im.info.width + 12;
    }
    W = Math.max(W, x);
    y += h + 12;
  }
  if (comp.length) await sharp({ create: { width: W, height: y, channels: 3, background: '#444' } }).composite(comp).jpeg({ quality: 84 }).toFile(`${VUES}${sortie}.jpg`);
}
