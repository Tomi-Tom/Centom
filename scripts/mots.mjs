/**
 * Fabrique `packages/engine/src/mots-donnees.ts` à partir de la réserve d'Undertom.
 *
 *   npm run mots                         (Undertom rangé à côté de Centom)
 *   npm run mots -- ../autre/Undertom
 *
 * Undertom range ses mots par paires ; ici un mot se pose seul sur un vêtement. Le script lit
 * toutes les paires et range chaque mot, une seule fois, dans chacun de ses rayons. On ne
 * laisse de côté que ce qui ne peut pas servir ici : un mot avec un chiffre (la seule règle du
 * jeu est de ne pas en dire) et un mot trop long pour un vêtement. Le résultat est enregistré
 * dans le dépôt : le jeu n'a jamais besoin d'Undertom pour tourner.
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const LONGUEUR_MAX = 28;
const undertom = path.resolve(process.argv[2] ?? '../Undertom');
const sortie = path.resolve('packages/engine/src/mots-donnees.ts');

const r = await build({ entryPoints: [path.join(undertom, 'packages/engine/src/mots.ts')], bundle: true, format: 'esm', write: false, logLevel: 'error' });
const u = await import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString('base64')}`);

const cle = (m) => m.normalize('NFC').toLowerCase().replace(/[’']/g, '’').replace(/[\s\u00a0-]+/g, ' ').trim();
/** « Crocodile (One Piece) » : la précision servait à Undertom, le rayon la donne déjà. */
const net = (m) => (m.replace(/\s*\([^)]*\)\s*/g, ' ').trim() || m).replace(/'/g, '’').replace(/\|/g, '/');

const rayons = new Map(u.CATEGORIES.map((c) => [c.id, new Map()]));
const [tous, chiffres, longs] = [new Set(), new Set(), new Set()];
let lus = 0;
for (const p of u.PAIRES)
  p.mots.forEach((brut, i) => {
    lus += 1;
    const mot = net(brut);
    const c = cle(mot);
    if (/\p{N}/u.test(mot)) return chiffres.add(c);
    if ([...mot].length > LONGUEUR_MAX) return longs.add(c);
    tous.add(c);
    const rayon = rayons.get(p.lien ? p.lien[i] : p.categorie);
    if (!rayon.has(c)) rayon.set(c, mot);
  });

const s = (x) => `'${x.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
let t = `/* Fabriqué par scripts/mots.mjs à partir des mots d'Undertom. Ne pas modifier à la main. */

/** Les mots de chaque rayon, séparés par des barres. */
export const MOTS_BRUTS: Readonly<Record<string, string>> = {
`;
for (const [id, mots] of rayons) t += `  ${s(id)}:\n    ${s([...mots.values()].join('|'))},\n`;
t += `};

/** Les rayons généraux. */
export const GENERAUX: readonly string[] = [${u.IDS_GENERALES.map(s).join(', ')}];

/** Les rayons de passionnés : [identifiant, nom, thèmes]. */
export const UNIVERS_BRUTS: readonly (readonly [string, string, readonly (readonly [string, string])[]])[] = [
${u.RAYONS.map((x) => `  [${s(x.id)}, ${s(x.nom)}, [\n${x.themes.map((th) => `    [${s(th.id)}, ${s(th.nom)}],\n`).join('')}  ]],\n`).join('')}];
`;
fs.writeFileSync(sortie, t);
const ranges = [...rayons.values()].reduce((n, m) => n + m.size, 0);
console.log(`${u.PAIRES.length} paires, ${lus} mots lus dans ${rayons.size} rayons.`);
console.log(`Gardés : ${tous.size} mots différents (${ranges} places dans les rayons). Laissés : ${chiffres.size} avec un chiffre, ${longs.size} trop longs.`);
console.log(`Fichier : ${Math.round(fs.statSync(sortie).size / 1024)} Ko.`);
