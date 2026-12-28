// Une partie en ligne, plusieurs appareils mélangés : enligne.mjs <tailles, séparées par des virgules> <joueurs> [option=valeur …]
// Chacun joue sur sa page. Une personne recharge, une autre disparaît puis revient. Tout ce que reçoit chaque page est relu à la fin.
import { ADRESSE, NOMS, album, appareil, bilan, exemple, exige, glisser, ko, lire, mettre, ouvrir, planche, pose, surLeFil } from './outils.mjs';

const [T, N, ...regles] = process.argv.slice(2);
const n = Number(N);
const tailles = T.split(',');
const o = Object.fromEntries(regles.map((r) => { const [k, v] = r.split('='); return [k, /^-?\d+$/.test(v) ? Number(v) : v === 'true' ? true : v === 'false' ? false : v]; }));
const b = await ouvrir();
const T0 = Date.now();
const dit = (x) => console.log(`   ${((Date.now() - T0) / 1000).toFixed(0)} s, ${x}`);

const pages = [];
const etat = (p) => { for (let i = p.trames.length - 1; i >= 0; i--) if (p.trames[i].startsWith('{"t":"etat"')) return JSON.parse(p.trames[i]).vue; return null; };
const jusqua = async (quoi, f, ms = 15000) => { for (let i = 0; i < ms / 50; i++) { if (await f()) return; await hote.waitForTimeout(50); } console.log(await hote.constat('jusqua')); exige(false, `attendu en vain : ${quoi}`); };
const entrer = async (i, code) => {
  const t = tailles[i % tailles.length];
  // Une personne sur deux passe par le lien d'invitation, les autres tapent le code.
  const p = await appareil(b, t, { options: i === 0 ? { manches: 3, ...o } : null, depart: code && i % 2 ? `?salon=${code}` : '' });
  p.nom = NOMS[i];
  p.vue = album(p, `enligne-${p.taille}-${n}-${p.nom}`);
  if (!(await p.locator('.porte').count())) await p.tape(p.but('Chacun le sien'));
  await p.locator('[name=prenom]').fill(p.nom);
  if (i === 1) await p.vue('invite');
  if (code === null) await p.tape(p.but('Ouvrir une partie'));
  else {
    if (!(i % 2)) await p.locator('[name=code]').fill(code.toLowerCase());
    await p.tape(p.but('Rejoindre'));
  }
  await p.waitForSelector('.salle.en-ligne', { timeout: 15000 });
  pages.push(p);
  return p;
};

const hote = await entrer(0, null);
const code = etat(hote).code;
for (let i = 1; i < n; i++) await entrer(i, code);
await hote.waitForFunction((k) => document.querySelectorAll('.assis li').length === k, n);
// On photographie un appareil de chaque taille.
const photos = tailles.map((t) => pages.find((p) => p.taille === t)).filter((p, i, l) => p && l.indexOf(p) === i);
const partout = async (nom, opt) => { for (const p of photos) await p.vue(nom, opt); };
await partout('salle');
await hote.tape(hote.but('Tendre le fil'));
await jusqua('la partie commence', () => etat(hote).partie);

/** Ce que chacun a lu sous son doigt. */
const lus = new Map();
const partie = () => etat(hote).partie;
const mien = (p) => etat(p).partie.moi;
const nomDe = (id) => partie().joueurs.find((j) => j.id === id).nom;
let recharge = false, disparu = false, echange = false, dispute = false, ecrit = 0, main = 0;

const ecrire = async (p) => {
  await p.waitForFunction(() => document.querySelector('.jeu')?.dataset.phase === 'ecrire', null, { timeout: 15000 });
  if (photos.includes(p)) await p.vue('ecrire');
  const [x] = await lire(p, photos.includes(p) ? () => p.vue('nombre', { attente: 60 }) : null);
  const v = mien(p).linge.find((l) => l.nombre === x);
  exige(v, `${p.nom} lit ${x}, qui n’est pas à lui`);
  lus.set(`${partie().manche}|${v.id}`, x);
  if (partie().options.reponses === 'mots') await p.tape(p.locator('.mot:not(.autres)').nth(ecrit++ % 5));
  else await p.locator('[name=exemple]').fill(exemple());
  await p.tape(p.but('Étendre mon linge'));
  await jusqua(`l’exemple de ${p.nom} est pris`, () => { const q = etat(p).partie; return q.phase !== 'ecriture' || q.courant !== null && q.courant !== v.id || q.moi.linge.find((l) => l.id === v.id)?.texte != null; });
};
const ordreVoulu = (m, l) => [...l].sort((x, y) => lus.get(`${m}|${x}`) - lus.get(`${m}|${y}`));

for (let tour = 0; tour < 300; tour++) {
  await hote.waitForTimeout(60);
  const q = partie();
  if (q.phase === 'fin') break;
  if (q.phase === 'ecriture') {
    if (!echange) {
      // La moitié de la table veut un autre thème : il change pour tout le monde.
      echange = true;
      const avant = q.theme.id;
      for (const p of pages.slice(0, q.seuil)) { if (partie().theme.id !== avant) break; await p.tape(p.but(/Autre thème/)); await p.waitForTimeout(200); }
      await jusqua('un autre thème', () => partie().theme.id !== avant);
      ko(true, `à ${q.seuil} sur ${n}, le thème change pour tout le monde`);
      continue;
    }
    const attendus = pages.filter((p) => partie().attendus.includes(etat(p).moi));
    const dernier = pages.at(-1);
    if (!disparu && n > 2 && partie().linge.find((l) => l.id === q.courant)?.de === etat(dernier).moi) {
      // Quelqu'un disparaît au moment d'écrire : on passe sans lui, il revient et reprend sa place.
      disparu = true;
      const temoin = photos.find((p) => p !== dernier) ?? hote;
      await dernier.goto('about:blank');
      await jusqua('on voit l’absent', () => etat(temoin).membres.find((m) => m.nom === dernier.nom).connecte === false);
      await jusqua('on peut passer', () => etat(hote).peutPasser, 12000);
      await hote.tape(hote.but(/Ne plus attendre/));
      await temoin.vue('absent');
      await dernier.goto(ADRESSE);
      dernier.cdp = await dernier.context().newCDPSession(dernier);
      await dernier.waitForSelector('.jeu', { timeout: 15000 });
      ko(!(await dernier.locator('.etiquette-dedans').count()) && etat(dernier).membres.find((m) => m.id === etat(dernier).moi).nom === dernier.nom, `${dernier.nom} disparaît, revient et retrouve sa place, sans nombre affiché`);
      continue;
    }
    if (q.courant !== null) { const a = pages.find((p) => q.attendus.includes(etat(p).moi)); if (a) await ecrire(a); await hote.waitForTimeout(150); continue; }
    await Promise.all(attendus.map(async (p) => { for (let i = 0; i < 6 && etat(p).partie.phase === 'ecriture' && etat(p).partie.attendus.includes(etat(p).moi); i++) await ecrire(p); if (photos.includes(p) && etat(p).partie.phase === 'ecriture') await p.vue('attendre', { attente: 100 }); }));
    continue;
  }
  if (q.phase === 'vote') {
    const m = q.manche;
    for (const p of pages) await p.waitForSelector('.fil .place', { timeout: 10000 });
    if (m === 1) await partout('vote');
    while (partie().phase === 'vote') {
      const q2 = partie();
      const attente = q2.courant;
      const bon = ordreVoulu(m, q2.fil);
      // Une faute exprès à la deuxième manche : tout le monde vote le début du fil, la majorité l'emporte.
      const voulu = m === 2 && bon.length > 2;
      const k = voulu ? 0 : bon.indexOf(attente);
      if (!dispute) {
        // Tout le monde peut viser le même linge en même temps.
        dispute = true;
        const a = pages[1], z = pages[0];
        const de = (await surLeFil(a)).find((x) => x.v === attente);
        await a.bas(de.x, de.y);
        await a.waitForTimeout(300);
        ko((await z.locator(`[data-linge="${attente}"][data-tenu]`).count()) === 1, `${z.nom} voit que ${a.nom} vise « ${de.texte} »`);
        const c = (await surLeFil(z)).find((x) => x.v === attente);
        await z.bas(c.x, c.y); await z.waitForTimeout(30); await z.haut(); await z.waitForTimeout(150);
        ko((await z.locator(`[data-linge="${attente}"][data-main]`).count()) === 1, `${z.nom} peut le viser aussi`);
        await z.keyboard.press('Escape');
        for (const p of photos) if (p !== a) await p.vue('tenu', { attente: 40 });
        await a.haut();
        await a.keyboard.press('Escape');
        if (!recharge) {
          recharge = true;
          await z.reload();
          await z.waitForSelector('.fil .place', { timeout: 15000 });
          ko(!(await z.locator('.etiquette-dedans,.linge-dos').count()), `${z.nom} recharge en plein vote et retrouve le fil, sans nombre affiché`);
        }
      }
      const a = pages.find((p) => partie().attendus.includes(etat(p).moi));
      const l = await surLeFil(a);
      if (l.find((x) => x.v === attente).place - 1 === k) await a.tape(a.but('Le laisser au bout'));
      else await mettre(a, attente, k, ['glisse', 'touche', 'boutons'][main++ % 3]);
      await jusqua('la voix suivante', () => { const q3 = partie(); return q3.phase !== 'vote' || !q3.attendus.includes(etat(a).moi); });
    }
    await jusqua('on retourne', () => partie().phase === 'bilan');
    const fautes = partie().bilan.fautes.length;
    ko((fautes > 0) === (m === 2 && n > 2), `manche ${m} : ${fautes} faute(s)`);
    for (const p of pages) await p.waitForFunction(() => document.querySelector('.jeu')?.dataset.fini, null, { timeout: 45000 });
    await partout(`bilan-${m}`);
    await hote.tape(hote.but(/Manche suivante|Voir le résultat/));
    await jusqua('la suite', () => partie().phase !== 'bilan');
    continue;
  }
}
exige(partie().phase === 'fin', 'la partie n’est pas allée au bout');
await partout('fin');

// ─── Tout ce qui est passé sur le fil ───
const vrais = {};
for (const p of pages) for (const m of p.trames) if (m.startsWith('{"t":"etat"')) { const q = JSON.parse(m).vue.partie; if (q?.bilan) vrais[q.manche] = Object.fromEntries(q.linge.map((l) => [l.id, l])); }
let lues = 0, fuites = 0;
for (const p of pages)
  for (const m of p.trames) {
    if (!m.startsWith('{"t":"etat"')) { if (/nombre|"mots"/.test(m)) fuites++; continue; }
    const v = JSON.parse(m).vue, q = v.partie;
    if (!q || q.phase === 'bilan' || q.phase === 'fin') continue;
    lues++;
    if (q.linge.some((l) => l.nombre !== null)) fuites++;
    if (q.histoire?.some?.((h) => h.manche === q.manche)) fuites++;
    const a = new Set(q.linge.filter((l) => l.de === v.moi).map((l) => l.id));
    if (q.moi?.linge.some((l) => !a.has(l.id))) fuites++;
    // Le mot « nombre » suivi d'un chiffre ne peut désigner que les miens.
    if ((m.match(/"nombre":\d/g) ?? []).length !== (q.moi?.linge.length ?? 0)) fuites++;
  }
exige(fuites === 0, `${fuites} fuite(s) dans les messages reçus`);
ko(Object.keys(vrais).length > 0 && [...lus].every(([k, x]) => { const [m, v] = k.split('|'); return !vrais[m] || vrais[m][v].nombre === x; }), 'les nombres montrés à la fin sont ceux que chacun a lus');
ko(true, `${lues} messages relus chez ${n} personnes : personne n’a reçu le nombre d’un autre avant l’heure`);
dit(`noms : ${partie().joueurs.map((j) => nomDe(j.id)).join(', ')}`);
await hote.tape(hote.but('Rejouer ensemble'));
await jusqua('on rejoue', () => partie()?.phase === 'ecriture');
for (const p of pages) p.vue.erreurs();
for (const p of photos) await planche(p.vue.fichiers, `planche-enligne-${p.taille}-${n}-${p.nom}`, p.taille.endsWith('t') && !p.taille.startsWith('844') ? 844 : 560, p.taille.endsWith('t') && !p.taille.startsWith('844') ? 9 : 4);
bilan();
await b.close();
