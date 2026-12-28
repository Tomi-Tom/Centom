// Tout ce qui se lit hors de la partie, et chaque réglage touché une fois : contenu.mjs <taille>
import { NOMS, album, appareil, bilan, ko, lire, ouvrir, planche } from './outils.mjs';

const T = process.argv[2];
const b = await ouvrir();
const p = await appareil(b, T, { calme: true });
const vue = album(p, `contenu-${T}`);
const bas = (sel) => p.locator(sel).evaluate((e) => { e.scrollTop = e.scrollHeight; });
await p.waitForTimeout(1200);
await vue('accueil', { contraste: true, attente: 1500 });
ko((await p.locator('.demo .linge[data-retourne]').count()) >= 2, 'l’exemple de l’accueil se retourne');
await p.tape(p.but('Comment on joue'));
await vue('regles', { contraste: true });
await bas('.feuillet-corps');
await vue('regles-bas', { contraste: true });
await p.keyboard.press('Escape');
ko(!(await p.locator('[role=dialog]').count()), 'Échap ferme les règles');
await p.tape(p.but('Les thèmes'));
await p.waitForSelector('.rayonnage .familles', { timeout: 20000 });
await vue('themes', { contraste: true });
await p.tape(p.locator('.familles .voir').first());
await vue('themes-exemples', { contraste: true });
await p.tape(p.locator('.rayon summary').first());
await vue('themes-univers', { contraste: true });
const avant = await p.locator('.total').innerText();
await p.locator('.recherche input').fill('manga');
await vue('themes-recherche', { contraste: true });
await p.locator('.recherche input').fill('');
await p.tape(p.locator('.rayon summary').first());
await p.tape(p.locator('.rayon').first().locator('.case').first());
ko((await p.locator('.total').innerText()) !== avant, `cocher un univers change le compte (${(await p.locator('.total').innerText()).slice(0, 40)})`);
await p.tape(p.but('Garder ces thèmes'));
ko((await p.evaluate(() => JSON.parse(localStorage.getItem('centom.options')).sujets.length)) > 0, 'les thèmes choisis sont gardés');
if (await p.locator('.menu-accueil .porte').count()) { await p.tape(p.but('Rejoindre')); await vue('porte-erreur', { contraste: true }); } else { await p.tape(p.but('Chacun le sien')); await p.waitForSelector('.porte'); await vue('porte', { contraste: true }); await p.tape(p.but('Rejoindre')); await vue('porte-erreur', { contraste: true }); await p.tape('.retour'); }

// ─── Les réglages, l'un après l'autre ───
await p.tape(p.but(/Jouer ici|Sur un seul/));
await p.waitForSelector('.reglages');
await vue('preparer-vide', { contraste: true });
await p.tape(p.but('Tendre le fil'));
await vue('preparer-erreur');
for (let i = 0; i < 4; i++) {
  if ((await p.locator('.registre li input').count()) <= i) await p.tape(p.but('Ajouter quelqu’un'));
  await p.locator('.registre li input').nth(i).fill(NOMS[i]);
}
const lues = () => p.evaluate(() => JSON.parse(localStorage.getItem('centom.options')));
const groupes = ['', 'La difficulté', 'La façon de ranger'];
const bouge = new Set(['sujets']);
let av = await lues();
for (const g of groupes) {
  const zone = g ? p.locator('.groupe', { has: p.locator('summary strong', { hasText: new RegExp(`^${g}$`) }) }) : p.locator('.reglages > .choix');
  if (g) await p.tape(zone.locator('summary'));
  const l = zone.locator('label');
  const c = await l.count();
  for (let i = 0; i < c; i++) {
    if (await l.nth(i).evaluate((e) => e.classList.contains('pris'))) continue;
    await p.tape(l.nth(i));
    const ap = await lues();
    for (const k of Object.keys(ap)) if (JSON.stringify(ap[k]) !== JSON.stringify(av[k])) bouge.add(k);
    av = ap;
  }
  await vue(`reglages-${g ? g.toLowerCase().replace(/[^a-z]/g, '') : 'haut'}`, { contraste: true, attente: 200 });
  if (g) await p.tape(zone.locator('summary'));
}
const attendus = ['manches', 'vies', 'parPersonne', 'corse', 'regain', 'reponses', 'pose', 'temps', 'sujets'];
ko(attendus.every((k) => bouge.has(k)), `chaque réglage se change et se garde${attendus.filter((k) => !bouge.has(k)).map((k) => ` (pas ${k})`).join('')}`);

// ─── La pause, en pleine partie ───
await p.evaluate(() => localStorage.setItem('centom.options', JSON.stringify({ temps: 'libre' })));
await p.reload();
await p.waitForSelector('.registre');
for (let i = 0; i < 3; i++) await p.locator('.registre li input').nth(i).fill(NOMS[i]);
await p.tape(p.but('Tendre le fil'));
await p.waitForSelector('.jeu', { timeout: 20000 });
await vue('passage', { contraste: true });
await p.tape(p.but('Menu'));
await vue('pause', { contraste: true });
await p.tape(p.but('Arrêter la partie'));
await vue('pause-confirmer');
await p.keyboard.press('Escape');
// Le retour du téléphone ouvre la pause, il ne quitte pas la partie.
await p.goBack().catch(() => null);
await p.waitForTimeout(250);
ko((await p.locator('.jeu').count()) === 1 && (await p.locator('[role=dialog]').count()) === 1, 'le bouton retour ouvre la pause et garde la partie');
await p.keyboard.press('Escape');
await p.tape(p.but(/C’est moi/));
await p.waitForSelector('.etiquette-prise');
await vue('ecrire', { contraste: true });
// L'appareil est retourné ou mis de côté pendant qu'on lit : l'étiquette se referme.
const tenir = async () => { const r = await p.locator('.etiquette-prise').boundingBox(); await p.bas(r.x + r.width / 2, r.y + r.height / 2); await p.waitForSelector('.etiquette-dedans'); };
await tenir();
await vue('nombre', { contraste: true });
await p.evaluate(() => window.dispatchEvent(new Event('blur')));
await p.waitForTimeout(80);
ko(!(await p.locator('.etiquette-dedans').count()), 'l’étiquette se referme quand on quitte la page');
await p.haut();
await lire(p);
const [w, h] = [p.viewportSize().width, p.viewportSize().height];
await tenir();
await p.setViewportSize({ width: h, height: w });
await p.waitForTimeout(150);
ko(!(await p.locator('.etiquette-dedans').count()), 'l’étiquette se referme quand on tourne l’appareil');
await p.haut();
await p.setViewportSize({ width: w, height: h });
await p.waitForTimeout(200);
// Un chiffre est refusé, en toutes lettres aussi.
await p.locator('[name=exemple]').fill('Quarante-deux');
await p.tape(p.but('Étendre mon linge'));
await vue('refus', { contraste: true });
ko((await p.locator('.erreur').innerText()).includes('Pas de chiffre'), 'un nombre écrit en lettres est refusé');
if (p.doigt && w < 500) {
  // Le clavier du téléphone prend la moitié de l'écran : on voit encore ce qu'on écrit et le bouton.
  await p.setViewportSize({ width: w, height: Math.round(h * 0.56) });
  await p.waitForTimeout(250);
  await vue('clavier-ouvert');
  await p.setViewportSize({ width: w, height: h });
}
await p.reload();
await p.waitForSelector('.jeu');
await p.tape(p.but('Menu'));
await p.tape(p.but('Revenir à l’accueil'));
await vue('accueil-reprise', { contraste: true });
await p.tape(p.but(/Reprendre la partie/));
ko((await p.locator('.jeu').count()) === 1, 'la partie se reprend depuis l’accueil');
vue.erreurs();
await planche(vue.fichiers, `planche-contenu-${T}`, T.endsWith('t') && !T.startsWith('844') ? 844 : 560, T.endsWith('t') && !T.startsWith('844') ? 9 : 4);
bilan();
await b.close();
