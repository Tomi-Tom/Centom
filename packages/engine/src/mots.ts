/**
 * Les thèmes et les mots : ce qu'on coche, ce qui existe, et le tirage d'une manche.
 * Les thèmes sont écrits dans `themes.ts`, les mots viennent de `scripts/mots.mjs`.
 */
import { GENERAUX, MOTS_BRUTS, UNIVERS_BRUTS } from './mots-donnees.js';
import { LINGE_MAX, MOTS_PAR_PAGE, type Options, type Sujet, type Theme } from './partie.js';
import { Hasard } from './rng.js';
import { aplatir } from './texte.js';
import { AXES, FAMILLES, GROUPES } from './themes.js';

/** Combien de mots pour chaque vêtement : trois poignées. */
const MOTS_PAR_VETEMENT = MOTS_PAR_PAGE * 3;

export interface ThemeRange extends Theme {
  /** Les rayons de mots qui vont avec ; vide : pas de mots pour ce thème. */
  rayons: readonly string[];
}
/** Une chose à cocher : une famille de thèmes écrits, ou un univers. */
export interface Source {
  /** `f:betes` ou `u:one-piece`. */
  id: string;
  nom: string;
  aide: string;
  depart: boolean;
  themes: readonly ThemeRange[];
}
export interface Etagere {
  id: string;
  nom: string;
  sources: readonly Source[];
}

const deplier = (brut: string): string[] => [...new Set(brut.split(' ').filter(Boolean).flatMap((r) => (r.startsWith('@') ? (GROUPES[r.slice(1)] ?? []) : [r])))];

export const FAMILLES_SOURCES: readonly Source[] = FAMILLES.map((f) => ({
  id: `f:${f.id}`,
  nom: f.nom,
  aide: f.aide,
  depart: f.depart,
  themes: f.lignes
    .trim()
    .split('\n')
    .map((l, i) => {
      const [titre = '', bas = '', haut = '', rayons = ''] = l.split('|');
      return { id: `${f.id}.${i}`, titre, bas, haut, rayons: deplier(rayons) };
    }),
}));

type Genre = keyof typeof AXES;
const GENRES: Record<string, Genre> = { musique: 'musique', sport: 'sport', 'livres-arts': 'savoir', 'histoire-geo': 'savoir', 'nature-sciences': 'savoir', passions: 'savoir' };
/** Des gens qui existent ou ont existé : on ne classe que ce qu'on en sait. */
const PERSONNES = new Set(
  'rap-francais rap-us rap-pop-feminin rap-belge-suisse legendes-du-sport entraineurs-foot medias-commentateurs-sport equipe-de-france-foot youtubeurs humoristes-francais animateurs-tele telerealite-francaise philosophes peintres-celebres mangakas-auteurs-bd grandes-femmes-histoire grands-scientifiques rois-reines-de-france louis-de-funes'.split(' '),
);
const DELICES = /^(cuisine|patisserie|chocolat|cafe|epices|petit-dejeuner|fromages|barbecue|street-food|desserts|glaces)/;

const lies = (id: string, nom: string, genre: Genre): ThemeRange[] => AXES[genre].map(([quoi, bas, haut], i) => ({ id: `${id}.${i}`, titre: `${nom} : ${quoi}`, bas, haut, rayons: [id] }));

export const ETAGERES: readonly Etagere[] = UNIVERS_BRUTS.map(([rayon, nom, themes]) => ({
  id: rayon,
  nom,
  sources: themes.map(([id, n]) => ({
    id: `u:${id}`,
    nom: n,
    aide: '',
    depart: false,
    themes: lies(id, n, PERSONNES.has(id) ? 'personnes' : rayon === 'passions' && DELICES.test(id) ? 'delices' : (GENRES[rayon] ?? 'univers')),
  })),
}));

const SOURCES = new Map<string, Source>([...FAMILLES_SOURCES, ...ETAGERES.flatMap((e) => e.sources)].map((s) => [s.id, s]));
export const IDS_SOURCES: readonly string[] = [...SOURCES.keys()];
export const SOURCES_DEPART: readonly string[] = FAMILLES_SOURCES.filter((f) => f.depart).map((f) => f.id);
export const estSujet = (id: string): boolean => SOURCES.has(id);

/** `[]` veut dire « les familles de départ » : c'est le réglage de base, et il ne pèse rien sur le fil. */
export const sujetsChoisis = (sujets: readonly string[]): readonly string[] => {
  const connus = sujets.filter(estSujet);
  return connus.length ? connus : SOURCES_DEPART;
};
export const compterThemes = (sujets: readonly string[], avecMots = false): number =>
  sujetsChoisis(sujets).reduce((n, id) => n + SOURCES.get(id)!.themes.filter((t) => !avecMots || t.rayons.length > 0).length, 0);

const listes = new Map<string, readonly string[]>();
export function motsDuRayon(id: string): readonly string[] {
  let l = listes.get(id);
  if (!l) listes.set(id, (l = (MOTS_BRUTS[id] ?? '').split('|').filter(Boolean)));
  return l;
}
export const estRayon = (id: string): boolean => id in MOTS_BRUTS;
export const compterMots = (): number => new Set(Object.keys(MOTS_BRUTS).flatMap((r) => motsDuRayon(r).map(aplatir))).size;

const cle = (mot: string): string => aplatir(mot) || mot;

/** Des poignées de mots, un rayon au hasard puis un mot dedans : un gros rayon n'écrase pas les petits. */
function distribuerMots(h: Hasard, rayons: readonly string[], sortis: ReadonlySet<string>): string[][] {
  const pris = new Set<string>();
  const piles = rayons.map((r) => h.melanger(motsDuRayon(r)));
  const mains: string[][] = Array.from({ length: LINGE_MAX }, () => []);
  const tirer = (neufs: boolean): string | null => {
    while (piles.some((p) => p.length > 0)) {
      const p = h.choisir(piles.filter((x) => x.length > 0));
      const mot = p.pop()!;
      if (pris.has(cle(mot)) || (neufs && sortis.has(cle(mot)))) continue;
      pris.add(cle(mot));
      return mot;
    }
    return null;
  };
  // Un mot chacun à tour de rôle : si le rayon est maigre, tout le monde a la même poignée.
  for (let k = 0; k < MOTS_PAR_VETEMENT; k++) for (const main of mains) {
    const mot = tirer(true);
    if (mot !== null) main.push(mot);
  }
  return mains;
}

/** Tire le thème d'une manche et ses mots. `sortis` : ce qui a déjà servi ce soir. */
export function tirerSujet(o: Options, sortis: readonly string[], graine: number): Sujet {
  const h = new Hasard(graine);
  const deja = new Set(sortis);
  const mots = o.reponses === 'mots';
  const reserve = (ids: readonly string[], neufs: boolean) =>
    ids.map((id) => SOURCES.get(id)!.themes.filter((t) => (!mots || t.rayons.length > 0) && !(neufs && deja.has(t.id)))).filter((l) => l.length > 0);
  const ids = sujetsChoisis(o.sujets);
  let l = reserve(ids, true);
  // Tout est sorti : on reprend au début plutôt que de glisser un thème que personne n'a coché.
  if (l.length === 0) l = reserve(ids, false);
  if (l.length === 0) l = reserve(SOURCES_DEPART, false);
  const { rayons, ...theme } = h.choisir(h.choisir(l));
  const joues = new Set(sortis.map(cle));
  return { theme: rayons.length ? theme : { ...theme, hasard: true }, mains: distribuerMots(h, rayons.length ? rayons : GENERAUX, joues) };
}
