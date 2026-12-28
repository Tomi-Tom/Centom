// Une partie entière sur un seul appareil : local.mjs <taille> <joueurs> [option=valeur …]
// Chacun lit son nombre en maintenant l'étiquette ; la place de chaque mot se vote en direct.
// `fautes=0,2,0` : combien de fautes faire exprès à chaque manche. `clavier=true` : tout au clavier.
import { NOMS, album, appareil, bilan, exemple, exige, glisser, ko, lire, mettre, ouvrir, planche, pose, surLeFil } from './outils.mjs';

const [T, N, ...regles] = process.argv.slice(2);
const n = Number(N);
const o = Object.fromEntries(regles.map((r) => { const [k, v] = r.split('='); return [k, /^-?\d+$/.test(v) ? Number(v) : v === 'true' ? true : v === 'false' ? false : v]; }));
const fautes = String(o.fautes ?? '0,1,2').split(',').map(Number); delete o.fautes;
const clavier = o.clavier; delete o.clavier;
const b = await ouvrir();
const p = await appareil(b, T, { options: { manches: 3, ...o } });
const vue = album(p, `local-${T}-${n}`);
const T0 = Date.now();
const valider = async () => { if (clavier) { await p.waitForTimeout(560); await p.keyboard.press('Enter'); } else await p.tape('.jeu .mains .bouton.tisse:not(:disabled)'); };
const etat = () => p.evaluate(() => { const x = JSON.parse(localStorage.getItem('centom.partie')); return x && { phase: x.phase, vies: x.vies, manche: x.manche.numero, tour: x.manche.tour, fil: x.manche.fil.length, theme: x.manche.theme, linge: x.manche.linge, ecrits: x.manche.linge.filter((l) => l.texte !== null).length }; });

await p.waitForTimeout(700);
await vue('accueil', { attente: 2800 });
await p.tape(p.but(/Jouer ici|Sur un seul/));
await p.waitForSelector('.registre');
for (let i = 0; i < n; i++) {
  if ((await p.locator('.registre li input').count()) <= i) await p.tape(p.but('Ajouter quelqu’un'));
  await p.locator('.registre li input').nth(i).fill(NOMS[i]);
}
await vue('preparer');
await p.tape(p.but('Tendre le fil'));
await p.waitForSelector('.jeu', { timeout: 20000 });

const lus = new Map();
const facons = clavier ? ['clavier'] : ['glisse', 'touche', 'boutons', 'glisse'];
let geste = 0, change = false, recharge = false, manches = 0, ecrit = 0, revu = false;
const faits = fautes.map(() => 0);
let enAttente = null, cibleAttente = null;
const voulus = new Map();
const bouger = async (v, k) => { const f = facons[geste++ % facons.length]; await mettre(p, v, k, f, geste <= 4 ? { milieu: () => vue(`en-main-${f}`, { attente: 80 }) } : undefined); };

for (let tour = 0; tour < 400; tour++) {
  const phase = await p.phase();
  if (phase === 'fin') break;
  if (phase === 'passage') {
    exige((await p.locator('.etiquette-dedans,.linge-dos,.etiquette').count()) === 0, 'l’écran de passage montre une étiquette');
    await vue(`passage-${(await etat()).manche}`);
    if (!change) {
      change = true;
      const av = await etat();
      await p.tape(p.but('Autre thème'));
      await p.waitForFunction((id) => JSON.parse(localStorage.getItem('centom.partie')).manche.theme.id !== id, av.theme.id, { timeout: 10000 });
      const ap = await etat();
      ko(JSON.stringify(ap.linge.map((l) => l.nombre)) === JSON.stringify(av.linge.map((l) => l.nombre)), 'un autre thème, les mêmes nombres');
    }
    await valider();
    await p.waitForFunction(() => document.querySelector('.jeu')?.dataset.phase !== 'passage');
    continue;
  }
  if (phase === 'ecrire') {
    const m = (await etat()).manche;
    await vue(`ecrire-${m}`, { une: true });
    if (!recharge) {
      // La page se recharge pendant que quelqu'un lit : on revient à l'écran de passage, sans secret.
      recharge = true;
      const r = await p.locator('.etiquette-prise').boundingBox();
      await p.bas(r.x + r.width / 2, r.y + r.height / 2);
      await p.waitForSelector('.etiquette-dedans');
      await p.reload();
      await p.waitForSelector('.jeu');
      ko((await p.phase()) === 'passage' && !(await p.locator('.etiquette-dedans').count()), 'rechargée en pleine lecture, la page revient à l’écran de passage');
      await p.haut().catch(() => null);
      continue;
    }
    const [x] = await lire(p, () => vue('nombre', { attente: 60 }));
    exige(x >= 1 && x <= 100, `nombre lu : ${x}`);
    let texte;
    if (o.reponses === 'mots') {
      if (ecrit === 1 && (await p.but('D’autres mots').count())) { await p.tape(p.but('D’autres mots')); await p.waitForTimeout(120); }
      const l = p.locator('.mot:not(.autres)');
      texte = (await l.nth(ecrit % 5).innerText()).trim();
      await p.tape(l.nth(ecrit % 5));
    } else {
      texte = exemple();
      if (ecrit === 1) {
        await p.tape(p.but(/Une idée/));
        await vue('idees');
        texte = (await p.locator('.mot:not(.autres)').first().innerText()).trim();
        await p.tape(p.locator('.mot').first());
      } else await p.locator('[name=exemple]').fill(texte);
    }
    if (ecrit < 3) await vue(`ecrit-${ecrit}`);
    ecrit++;
    const avant = await etat();
    const moi = avant.linge.find((l) => l.nombre === x);
    lus.set(`${m}|${moi.id}`, x);
    if (clavier && o.reponses !== 'mots') { await p.locator('[name=exemple]').focus(); await p.keyboard.press('Enter'); } else await p.tape(p.but('Étendre mon linge'));
    for (let i = 0; i < 60 && (await etat()).ecrits === avant.ecrits; i++) await p.waitForTimeout(40);
    const ap = await etat();
    exige(ap.ecrits === avant.ecrits + 1, `l’exemple de la place ${moi.id} n’est pas pris : ${await p.constat(`${T}-${n}`)}`);
    ko(ap.linge.find((l) => l.id === moi.id).texte === texte, `« ${texte} » est écrit sur le bon linge`);
    continue;
  }
  if (phase === 'vote') {
    const e = await etat();
    const m = e.manche;
    const attente = e.tour[0];
    const l = await surLeFil(p);
    if (attente !== enAttente) {
      // La place où ce mot devrait aller, d'après ce que chacun a lu.
      const bon = l.filter((x) => x.v !== attente && lus.has(`${m}|${x.v}`)).sort((x, y) => lus.get(`${m}|${x.v}`) - lus.get(`${m}|${y.v}`)).map((x) => x.v);
      let k = bon.findIndex((v) => lus.get(`${m}|${v}`) > lus.get(`${m}|${attente}`));
      if (k < 0) k = bon.length;
      // La faute voulue : on décale la place votée d'un cran, pour toute la table.
      const decale = faits[m - 1] < (fautes[m - 1] ?? 0) && k < bon.length;
      if (decale) faits[m - 1]++;
      enAttente = attente;
      cibleAttente = decale ? (k + 1 < bon.length ? bon[k + 1] : null) : k < bon.length ? bon[k] : null;
    }
    const cible = cibleAttente;
    voulus.set(`${m}|${attente}`, cible);
    await pose(p);
    await vue(`voter-${l.length}`);
    if (m === 1 && !clavier && !revu) {
      revu = true;
      await p.tape(p.but('Revoir un nombre'));
      await vue('revoir');
      const vus = await lire(p, () => vue('revoir-ouvert', { attente: 60 }), '.memoire .etiquette-prise');
      ko(vus.every((x) => e.linge.some((y) => y.nombre === x)), `on revoit son nombre (${vus.join(', ')})`);
      await p.keyboard.press('Escape');
    }
    // Viser l'élément voulu à sa place réelle dans le fil, qui n'est pas forcément trié.
    const rang = cible === null ? l.length - 1 : l.findIndex((x) => x.v === cible);
    if (process.env.DBG) console.log('DBG vote', m, 'attente', attente, 'cible', cible, 'rang', rang, 'fil', l.map((x) => x.v).join(','));
    if (l.find((x) => x.v === attente).place - 1 === rang) await p.tape(p.but('Le laisser au bout'));
    else await bouger(attente, rang);
    await pose(p);
    continue;
  }
  if (phase === 'bilan') {
    const e = await etat();
    const m = e.manche;
    manches++;
    await pose(p);
    await vue(`ranger-${m}`);
    const l = await surLeFil(p);
    exige(l.every((x) => lus.get(`${m}|${x.v}`) === e.linge.find((y) => y.id === x.v).nombre), 'ce qui a été lu est bien ce que garde la partie');
    // L'ordre attendu : le premier linge, puis chaque vote appliqué comme le moteur le fait.
    let voulu = [e.linge[0].id];
    for (const id of e.linge.map((y) => y.id).slice(1)) {
      const l0 = voulu.filter((x) => x !== id);
      const i = l0.indexOf(voulus.get(`${m}|${id}`) ?? null);
      l0.splice(i < 0 ? l0.length : i, 0, id);
      voulu = l0;
    }
    ko(JSON.stringify(l.map((x) => x.v)) === JSON.stringify(voulu), `manche ${m} : le fil est celui qu'on a voté (attendu ${voulu.join(' ')}, réel ${l.map((x) => x.v).join(' ')})`);
    if (process.env.DBG) console.log('DBG ids', JSON.stringify(e.linge.map((y) => y.id)), 'nombres', JSON.stringify(e.linge.map((y) => y.nombre)));
    // Combien de fautes : tout ce qui n'est pas dans la plus longue suite bien rangée.
    const suite = voulu.map((v) => lus.get(`${m}|${v}`));
    const lg = suite.map(() => 1); for (let i = 0; i < suite.length; i++) for (let k = 0; k < i; k++) if (suite[k] < suite[i]) lg[i] = Math.max(lg[i], lg[k] + 1);
    const attendu = suite.length - Math.max(...lg);
    if (m <= 2) { await p.waitForTimeout(2600); await vue(`on-retourne-${m}`, { attente: 0 }); }
    await p.waitForFunction(() => document.querySelector('.jeu')?.dataset.fini, null, { timeout: 45000 });
    ko((await p.locator('.linge[data-tombe]').count()) === attendu, `manche ${m} : ${attendu} faute(s), autant de pinces qui sautent`);
    const nombres = await p.evaluate(() => [...document.querySelectorAll('.fil .place')].sort((a, b) => Number(a.getAttribute('aria-label').match(/place (\d+)/)[1]) - Number(b.getAttribute('aria-label').match(/place (\d+)/)[1])).map((e) => Number(e.querySelector('.linge-dos .bac text').textContent)));
    ko(nombres.every((x, i) => i === 0 || x > nombres[i - 1]), `à la fin le linge est dans le bon ordre : ${nombres.join(' ')}`);
    const ap = await etat();
    const reste = Math.max(0, e.vies - attendu);
    ko(ap.vies === reste || ap.vies === reste + 1, `${e.vies} pinces, ${attendu} faute(s), il en reste ${ap.vies}`);
    await vue(`bilan-${m}`, { attente: 900 });
    await valider();
    await p.waitForFunction((x) => !document.querySelector('.jeu') || document.querySelector('.jeu').dataset.phase !== 'bilan' || !document.querySelector('.consigne')?.innerText.includes(x), 'zzz', { timeout: 8000 });
    for (let i = 0; i < 60 && (await p.phase()) === 'bilan'; i++) await p.waitForTimeout(50);
    continue;
  }
  await p.waitForTimeout(80);
}
exige((await p.phase()) === 'fin', `la partie n’est pas allée au bout (${await p.phase()})`);
await vue('fin', { attente: 700 });
await p.evaluate(() => { for (const e of document.querySelectorAll('.soiree,.ecran')) e.scrollTop = e.scrollHeight; scrollTo(0, 1e6); });
await vue('fin-bas');
ko((await p.locator('.soiree section').count()) === manches, `la fin montre les ${manches} manches (${((Date.now() - T0) / 1000).toFixed(0)} s)`);
await p.tape(p.but('Rejouer ensemble'));
await p.waitForSelector('.jeu', { timeout: 10000 });
ko((await etat()).manche === 1, 'on rejoue avec les mêmes personnes');
vue.erreurs();
await planche(vue.fichiers, `planche-local-${T}-${n}`, T.endsWith('t') && !T.startsWith('844') ? 844 : 560, T.endsWith('t') && !T.startsWith('844') ? 9 : 4);
bilan();
await b.close();
