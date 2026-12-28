/**
 * Les règles de Centom, sans réseau ni horloge : `jouer(partie, joueur, action)` rend une
 * nouvelle partie, ou lève une `ErreurCentom` avec un message prêt à afficher.
 *
 * Le déroulé d'une manche : `ecriture` (chacun donne un exemple à la hauteur de son nombre),
 * parfois `pose` (chacun étend le sien, l'un après l'autre), `rangement` (tout le monde
 * déplace et dit « d'accord »), `bilan` (on retourne les étiquettes), et `fin`.
 *
 * Tout ce qui part vers un joueur passe par `vuePour` : c'est le seul filtre des secrets.
 */
import { Hasard } from './rng.js';
import { EXEMPLE_MAX, NOM_MAX, cleNom, ditUnNombre, nettoyer } from './texte.js';

// Partout où le moteur tourne (navigateur, Node, Cloudflare), sans demander les types du DOM.
declare function structuredClone<T>(valeur: T): T;

export const JOUEURS_MIN = 2;
export const JOUEURS_MAX = 10;
/** Au-delà, un fil ne se lit plus sur un petit téléphone. */
export const LINGE_MAX = 12;
export const PAR_PERSONNE_MAX = 5;
/** Mots proposés d'un coup à chaque vêtement. */
export const MOTS_PAR_PAGE = 5;

export type Phase = 'ecriture' | 'pose' | 'rangement' | 'bilan' | 'fin';

export interface Options {
  manches: number;
  /** Pinces au départ ; 0 : selon le nombre de personnes et de manches. */
  vies: number;
  /** Nombres par personne ; 0 : selon le nombre de personnes. */
  parPersonne: number;
  /** Les manches se corsent : un nombre de plus, puis des nombres serrés. */
  corse: boolean;
  /** Un fil sans faute rend une pince perdue. */
  regain: boolean;
  reponses: 'libres' | 'mots';
  /** `ensemble` : on écrit tous, puis on range. `tour` : chacun étend le sien à son tour. */
  pose: 'ensemble' | 'tour';
  temps: 'libre' | 'tranquille' | 'vif';
  /** Familles et univers cochés ; vide : ceux de départ. */
  sujets: string[];
}

export const OPTIONS_DEPART: Options = {
  manches: 3,
  vies: 0,
  parPersonne: 0,
  corse: true,
  regain: true,
  reponses: 'libres',
  pose: 'ensemble',
  temps: 'libre',
  sujets: [],
};
export const MANCHES_POSSIBLES = [1, 3, 5, 7] as const;
export const VIES_POSSIBLES = [0, 1, 3, 5, 8] as const;
/** Secondes pour écrire un exemple, le poser à son tour, et ranger ensemble. */
export const DUREES = {
  tranquille: { ecriture: 90, pose: 45, rangement: 180 },
  vif: { ecriture: 40, pose: 20, rangement: 75 },
} as const;

export interface Joueur {
  id: number;
  nom: string;
  /** De 0 à 9 : son tissu. */
  tissu: number;
  parti: boolean;
}
export interface Theme {
  id: string;
  titre: string;
  /** À 1, puis à 100. */
  bas: string;
  haut: string;
  /** Aucun rayon de mots ne va avec : les idées proposées viennent d'ailleurs. */
  hasard?: true;
}
/** Ce qu'on tire pour une manche : un thème, et des mots de la réserve pour chaque vêtement. */
export interface Sujet {
  theme: Theme;
  mains: string[][];
}
export interface Vetement {
  id: number;
  de: number;
  nombre: number;
  /** `null` : pas encore écrit. Vide : le temps a manqué, le linge reste blanc. */
  texte: string | null;
  mots: string[];
  page: number;
}
export interface Bilan {
  /** Le linge du plus petit au plus grand nombre. */
  ordre: number[];
  /**
   * Les vêtements à la mauvaise place, et à quel rang du fil on s'en aperçoit : c'est là
   * que la pince saute.
   */
  fautes: { v: number; rang: number }[];
  perdues: number;
  regagnee: boolean;
}
export interface Souvenir {
  theme: Theme;
  /** Dans l'ordre où la table l'avait rangé. */
  fil: { de: number; texte: string; nombre: number; faute: boolean }[];
}
export type Tirage = 'etale' | 'libre' | 'serre';
export interface Manche {
  numero: number;
  theme: Theme;
  tirage: Tirage;
  /** Entre quoi et quoi sont tous les nombres ; se dit à voix haute quand c'est serré. */
  bornes: [number, number];
  participants: number[];
  linge: Vetement[];
  /** Les vêtements étendus, de gauche à droite. */
  fil: number[];
  /** `pose: 'tour'` : les vêtements, dans l'ordre où on les étend. */
  tour: number[];
  /** Chaque accord vaut pour l'ordre du fil au moment où on l'a donné. */
  accords: { id: number; fil: string }[];
  /** Ceux que ce thème n'inspire pas. */
  envies: number[];
  /** Ceux qui ont ouvert leur étiquette : la table voit qui réfléchit déjà. */
  lus: number[];
  bilan: Bilan | null;
}
export interface Partie {
  version: 1;
  joueurs: Joueur[];
  options: Options;
  phase: Phase;
  manche: Manche;
  vies: number;
  viesMax: number;
  /** Les thèmes et les mots déjà sortis ce soir. */
  sortis: string[];
  histoire: Souvenir[];
  rng: number;
}

export type Action =
  | { t: 'ecrire'; v: number; texte: string }
  /** D'autres mots de la réserve pour ce vêtement. */
  | { t: 'autres'; v: number }
  /** Pose le vêtement juste avant un autre ; `null` : au bout du fil. */
  | { t: 'deplacer'; v: number; avant: number | null }
  /** À son tour : le vêtement est bien là. */
  | { t: 'poser' }
  | { t: 'accord'; oui: boolean }
  /** Ce thème ne m'inspire pas. */
  | { t: 'envie'; oui: boolean }
  /** J'ai lu mon nombre. */
  | { t: 'lire' };

/** Une faute que le joueur peut lire. */
export class ErreurCentom extends Error {}
const refuser = (message: string): never => {
  throw new ErreurCentom(message);
};

const dans = <T>(liste: readonly T[], v: unknown, defaut: T): T => (liste.includes(v as T) ? (v as T) : defaut);
const oui = (v: unknown, defaut: boolean): boolean => (typeof v === 'boolean' ? v : defaut);

/** Relit des réglages venus du stockage ou du réseau : tout ce qui est étrange reprend sa valeur de départ. */
export function relireOptions(brut: unknown, estSujet: (id: string) => boolean = () => true): Options {
  const o = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>;
  const d = OPTIONS_DEPART;
  const sujets = Array.isArray(o.sujets) ? [...new Set(o.sujets.filter((t): t is string => typeof t === 'string' && t.length < 50 && estSujet(t)))] : [];
  return {
    manches: dans(MANCHES_POSSIBLES as readonly number[], o.manches, d.manches),
    vies: dans(VIES_POSSIBLES as readonly number[], o.vies, d.vies),
    parPersonne: dans([0, 1, 2, 3, 4], o.parPersonne, d.parPersonne),
    corse: oui(o.corse, d.corse),
    regain: oui(o.regain, d.regain),
    reponses: dans(['libres', 'mots'] as const, o.reponses, d.reponses),
    pose: dans(['ensemble', 'tour'] as const, o.pose, d.pose),
    temps: dans(['libre', 'tranquille', 'vif'] as const, o.temps, d.temps),
    sujets: sujets.slice(0, 700),
  };
}

// ─── La difficulté : combien de nombres, et à quel point ils se ressemblent ──

/** Le plus de nombres par personne sans dépasser un fil lisible. */
export const parPersonneMax = (joueurs: number): number => Math.max(1, Math.min(PAR_PERSONNE_MAX, Math.floor(LINGE_MAX / Math.max(1, joueurs))));
/** À peu de monde, plusieurs nombres chacun, pour qu'il y ait quelque chose à ranger. */
const parPersonneDepart = (joueurs: number): number => (joueurs <= 2 ? 3 : joueurs <= 4 ? 2 : 1);

export function programme(o: Options, joueurs: number, numero: number): { chacun: number; tirage: Tirage } {
  const max = parPersonneMax(joueurs);
  const base = Math.min(max, o.parPersonne || parPersonneDepart(joueurs));
  if (!o.corse || o.manches === 1) return { chacun: base, tirage: 'libre' };
  if (numero === 1) return { chacun: base, tirage: 'etale' };
  const ou = Math.min(1, (numero - 1) / (o.manches - 1));
  const finale = ou === 1;
  // Une main plus fournie au milieu et à la fin ; une finale peut remplir tout le fil.
  const enPlus = (finale || (ou >= 0.5 && ou < 0.75)) && joueurs * (base + 1) <= (finale ? LINGE_MAX : 10) && base < max;
  const serre = finale || ou >= 0.75 || (ou > 0.34 && !enPlus);
  return { chacun: base + (enPlus ? 1 : 0), tirage: serre ? 'serre' : 'libre' };
}

/**
 * Les pinces de départ. Une table qui se comprend bien se trompe d'environ 0,027 × n² par
 * manche pour n vêtements : on en donne un peu moins que ce qu'il faudrait pour tout rater.
 */
export function viesDepart(o: Options, joueurs: number): number {
  if (o.vies) return o.vies;
  let attendu = 0;
  for (let i = 1; i <= o.manches; i++) attendu += 0.027 * (joueurs * programme(o, joueurs, i).chacun) ** 2;
  return Math.max(2, Math.min(12, Math.round(attendu)));
}

/** Des nombres tous différents entre 1 et 100, rangés du plus petit au plus grand. */
export function tirerNombres(h: Hasard, combien: number, tirage: Tirage): { nombres: number[]; bornes: [number, number] } {
  const largeur = tirage === 'serre' ? Math.max(45, combien * 4) : 100;
  const debut = tirage === 'serre' ? 1 + h.entier(101 - largeur) : 1;
  const ecart = tirage === 'etale' ? Math.max(2, Math.floor(100 / (combien + 1) / 1.6)) : tirage === 'libre' ? 2 : 1;
  const jeu = largeur - 1 - (combien - 1) * ecart;
  const nombres = Array.from({ length: combien }, () => h.entier(jeu + 1))
    .sort((a, b) => a - b)
    .map((x, i) => debut + x + i * ecart);
  return { nombres, bornes: [debut, debut + largeur - 1] };
}

/**
 * Qui est à la mauvaise place ? On garde le plus grand nombre possible de vêtements déjà
 * dans l'ordre, et les autres sont des fautes : un seul vêtement très mal placé coûte une
 * pince, pas une par voisin. `rang` : l'endroit du fil où la faute saute aux yeux.
 */
export function juger(nombres: readonly number[]): { i: number; rang: number }[] {
  const n = nombres.length;
  /** La plus longue suite en ordre qui commence là. */
  const suite = Array<number>(n).fill(1);
  for (let i = n - 1; i >= 0; i--) for (let j = i + 1; j < n; j++) if (nombres[j]! > nombres[i]!) suite[i] = Math.max(suite[i]!, suite[j]! + 1);
  const gardes: number[] = [];
  let reste = Math.max(0, ...suite);
  for (let i = 0; i < n && reste > 0; i++)
    if (suite[i] === reste && (gardes.length === 0 || nombres[i]! > nombres[gardes.at(-1)!]!)) {
      gardes.push(i);
      reste -= 1;
    }
  const fautes: { i: number; rang: number }[] = [];
  for (let i = 0; i < n; i++) {
    if (gardes.includes(i)) continue;
    const avant = gardes.some((g) => g < i && nombres[g]! > nombres[i]!);
    fautes.push({ i, rang: avant ? i : (gardes.find((g) => g > i && nombres[g]! < nombres[i]!) ?? i) });
  }
  return fautes;
}

// ─── Ouvrir, enchaîner ───────────────────────────────────────────────────────

export type Arrivant = { id: number; nom: string; tissu: number };

export function nouvellePartie(joueurs: readonly Arrivant[], options: Options, sujet: Sujet, graine: number, sortis: readonly string[] = []): Partie {
  const noms = joueurs.map((j) => nettoyer(j.nom, NOM_MAX));
  if (joueurs.length < JOUEURS_MIN) refuser(`Il faut être au moins ${JOUEURS_MIN}.`);
  if (joueurs.length > JOUEURS_MAX) refuser(`On joue à ${JOUEURS_MAX} au plus.`);
  if (noms.some((n) => n === '')) refuser('Il manque un prénom.');
  const cles = noms.map(cleNom);
  const double = cles.findIndex((c, i) => cles.indexOf(c) !== i);
  if (double >= 0) refuser(`Il y a deux « ${noms[double]} » : change un des deux prénoms.`);
  const vies = viesDepart(options, joueurs.length);
  const p: Partie = {
    version: 1,
    joueurs: joueurs.map((j, i) => ({ id: j.id, nom: noms[i]!, tissu: j.tissu, parti: false })),
    options,
    phase: 'ecriture',
    manche: null as unknown as Manche,
    vies,
    viesMax: vies,
    sortis: [...sortis],
    histoire: [],
    rng: graine >>> 0,
  };
  return distribuer(p, sujet, 1);
}

/** La manche suivante. `arrivants` : ceux qui sont entrés entre-temps. */
export function mancheSuivante(avant: Partie, sujet: Sujet, arrivants: readonly Arrivant[] = []): Partie {
  if (avant.phase !== 'bilan') refuser('La manche n’est pas finie.');
  if (derniere(avant)) refuser('C’était la dernière manche.');
  const p = structuredClone(avant);
  p.joueurs = [...p.joueurs.filter((j) => !j.parti), ...arrivants.map((j) => ({ ...j, parti: false }))].slice(0, JOUEURS_MAX);
  if (p.joueurs.length < JOUEURS_MIN) refuser(`Il faut être au moins ${JOUEURS_MIN}.`);
  return distribuer(p, sujet, p.manche.numero + 1);
}

function distribuer(p: Partie, sujet: Sujet, numero: number): Partie {
  const h = new Hasard(p.rng);
  const ids = p.joueurs.map((j) => j.id);
  const { chacun, tirage } = programme(p.options, ids.length, numero);
  const { nombres, bornes } = tirerNombres(h, ids.length * chacun, tirage);
  const pioche = h.melanger(nombres);
  // La personne qui commence change à chaque manche.
  const k = (numero - 1) % ids.length;
  const ordre = [...ids.slice(k), ...ids.slice(0, k)];
  const linge: Vetement[] = [];
  for (let c = 0; c < chacun; c++) for (const de of ordre) linge.push({ id: linge.length, de, nombre: pioche[linge.length]!, texte: null, mots: [], page: 0 });
  p.phase = 'ecriture';
  p.manche = {
    numero,
    theme: sujet.theme,
    tirage,
    bornes,
    participants: ids,
    linge,
    fil: [],
    tour: p.options.pose === 'tour' ? linge.map((v) => v.id) : [],
    accords: [],
    envies: [],
    lus: [],
    bilan: null,
  };
  p.rng = h.etat();
  mettreSujet(p, sujet);
  return p;
}

function mettreSujet(p: Partie, sujet: Sujet): void {
  p.manche.theme = sujet.theme;
  p.manche.envies = [];
  p.manche.linge.forEach((v, i) => Object.assign(v, { texte: null, mots: sujet.mains[i] ?? [], page: 0 }));
  p.sortis.push(sujet.theme.id);
}

/** Un autre thème, mêmes nombres. Seulement tant que rien n'est étendu. */
export function changerSujet(avant: Partie, sujet: Sujet): Partie {
  if (!peutChanger(avant)) refuser('Le linge est déjà étendu : on garde ce thème.');
  const p = structuredClone(avant);
  mettreSujet(p, sujet);
  return p;
}
export const peutChanger = (p: { phase: Phase; manche: { fil: readonly number[] } }): boolean => p.phase === 'ecriture' && p.manche.fil.length === 0;

const present = (p: Partie, id: number): boolean => p.joueurs.some((j) => j.id === id && !j.parti);
/** Ceux qui jouent cette manche et sont encore là. */
export const enJeu = (p: Partie): number[] => p.manche.participants.filter((id) => present(p, id));
const vetement = (p: Partie, v: number): Vetement => p.manche.linge.find((x) => x.id === v) ?? refuser('Ce vêtement n’est plus là.');
const cleFil = (m: Manche): string => m.fil.join(' ');

/** À partir de combien d'envies on change de thème : la moitié de la table. */
export const seuilEnvies = (p: Partie): number => Math.max(1, Math.ceil(enJeu(p).length / 2));
export const veutChanger = (p: Partie): boolean => peutChanger(p) && p.manche.envies.filter((id) => present(p, id)).length >= seuilEnvies(p);

/** `pose: 'tour'` : le vêtement qu'on est en train d'écrire ou de poser. */
export function courant(p: Partie): number | null {
  if (p.phase === 'pose') return p.manche.fil.find((v) => v === p.manche.tour[0]) ?? null;
  return p.phase === 'ecriture' ? (p.manche.tour[0] ?? null) : null;
}

/** Ceux dont on attend quelque chose. */
export function attendus(p: Partie): number[] {
  const m = p.manche;
  const c = courant(p);
  if (c !== null) return [vetement(p, c).de];
  if (p.phase === 'ecriture') return enJeu(p).filter((id) => m.linge.some((v) => v.de === id && v.texte === null));
  if (p.phase === 'rangement') return enJeu(p).filter((id) => !m.accords.some((a) => a.id === id && a.fil === cleFil(m)));
  return [];
}

// ─── Jouer ───────────────────────────────────────────────────────────────────

export function jouer(avant: Partie, id: number, action: Action): Partie {
  const p = structuredClone(avant);
  const m = p.manche;
  if (!enJeu(p).includes(id)) refuser('Tu joueras à la prochaine manche.');
  switch (action.t) {
    case 'ecrire': {
      const v = aMoi(p, id, action.v);
      const texte = nettoyer(action.texte, EXEMPLE_MAX);
      if (texte === '') refuser('Donne un exemple.');
      if (p.options.reponses === 'mots' ? !v.mots.includes(texte) : ditUnNombre(texte)) refuser(p.options.reponses === 'mots' ? 'Choisis un des mots proposés.' : 'Pas de chiffre ni de nombre !');
      v.texte = texte;
      m.envies = m.envies.filter((x) => x !== id);
      etendre(p, v);
      return p;
    }
    case 'autres': {
      const v = aMoi(p, id, action.v);
      v.page = (v.page + 1) % Math.max(1, Math.ceil(v.mots.length / MOTS_PAR_PAGE));
      return p;
    }
    case 'deplacer': {
      if (p.phase !== 'rangement' && !(p.phase === 'pose' && courant(p) === action.v && vetement(p, action.v).de === id)) refuser('Ce n’est pas le moment de déplacer ce linge.');
      if (!m.fil.includes(action.v)) refuser('Ce vêtement n’est plus là.');
      m.fil = placer(m.fil, action.v, action.avant);
      return p;
    }
    case 'poser':
      if (p.phase !== 'pose' || !attendus(p).includes(id)) refuser('Ce n’est pas ton tour.');
      suivant(p);
      return p;
    case 'accord': {
      if (p.phase !== 'rangement') return p;
      m.accords = m.accords.filter((a) => a.id !== id);
      if (action.oui) m.accords.push({ id, fil: cleFil(m) });
      if (attendus(p).length === 0) retourner(p);
      return p;
    }
    case 'envie':
      if (!peutChanger(p)) refuser('Le linge est déjà étendu : on garde ce thème.');
      m.envies = m.envies.filter((x) => x !== id);
      if (action.oui) m.envies.push(id);
      return p;
    case 'lire':
      if (!m.lus.includes(id)) m.lus.push(id);
      return p;
  }
}

function aMoi(p: Partie, id: number, v: number): Vetement {
  const x = vetement(p, v);
  if (p.phase !== 'ecriture' || x.de !== id) refuser('Ce n’est pas ton linge.');
  const c = courant(p);
  if (c !== null && c !== v) refuser('Ce n’est pas encore ton tour.');
  return x;
}

/** Le fil, une fois `v` posé juste avant `avant` (au bout si `avant` n'y est pas). */
export function placer(fil: readonly number[], v: number, avant: number | null): number[] {
  const l = fil.filter((x) => x !== v);
  const i = avant === null || avant === v ? -1 : l.indexOf(avant);
  // « Avant lui-même » : on ne bouge pas.
  if (avant === v) return [...fil];
  l.splice(i < 0 ? l.length : i, 0, v);
  return l;
}

/** Un vêtement vient d'être écrit : on l'étend, ou on attend que tout le monde ait fini. */
function etendre(p: Partie, v: Vetement): void {
  const m = p.manche;
  if (m.tour.length > 0) {
    m.fil.push(v.id);
    // Le premier vêtement n'a pas à choisir sa place, un linge blanc non plus.
    if (m.fil.length > 1 && v.texte !== '') p.phase = 'pose';
    else suivant(p);
  } else if (attendus(p).length === 0) toutEtendre(p);
}
function suivant(p: Partie): void {
  p.manche.tour.shift();
  p.phase = 'ecriture';
  if (p.manche.tour.length === 0) ranger(p);
}
function toutEtendre(p: Partie): void {
  const h = new Hasard(p.rng);
  // Au hasard : l'ordre des réponses ne raconte rien.
  p.manche.fil = h.melanger(p.manche.linge.map((v) => v.id));
  p.rng = h.etat();
  ranger(p);
}
function ranger(p: Partie): void {
  p.phase = 'rangement';
  p.manche.accords = [];
  if (p.manche.fil.length < 2) retourner(p);
}

/** Tout le monde est d'accord : on retourne les étiquettes et on compte les pinces. */
function retourner(p: Partie): void {
  const m = p.manche;
  const fil = m.fil.map((v) => vetement(p, v));
  const fautes = juger(fil.map((v) => v.nombre)).map(({ i, rang }) => ({ v: m.fil[i]!, rang }));
  const perdues = Math.min(p.vies, fautes.length);
  const regagnee = p.options.regain && fautes.length === 0 && fil.length > 1 && p.vies < p.viesMax;
  p.vies += regagnee ? 1 : -perdues;
  m.bilan = { ordre: [...fil].sort((a, b) => a.nombre - b.nombre).map((v) => v.id), fautes, perdues, regagnee };
  p.histoire.push({ theme: m.theme, fil: fil.map((v) => ({ de: v.de, texte: v.texte ?? '', nombre: v.nombre, faute: fautes.some((f) => f.v === v.id) })) });
  // Un mot joué ne revient pas dans la soirée.
  p.sortis.push(...fil.map((v) => v.texte ?? '').filter(Boolean));
  p.phase = 'bilan';
}

/** Plus de pinces, ou dernière manche prévue. */
export const derniere = (p: { options: Options; vies: number; manche: { numero: number } }): boolean => p.vies <= 0 || p.manche.numero >= p.options.manches;

/** Après le dernier bilan, ou quand on décide de s'arrêter. */
export function terminer(avant: Partie): Partie {
  if (avant.phase !== 'bilan') refuser('La manche n’est pas finie.');
  return { ...structuredClone(avant), phase: 'fin' };
}

/**
 * Le geste attendu ne viendra pas. Temps écoulé : le linge reste blanc sur le fil, à placer
 * au jugé. Personne absente : son linge non écrit est retiré, la table n'a pas à en payer le prix.
 */
export function forcer(avant: Partie, id: number, absent = false): Partie {
  if (!attendus(avant).includes(id)) return avant;
  if (avant.phase === 'pose') return jouer(avant, id, { t: 'poser' });
  if (avant.phase === 'rangement') return jouer(avant, id, { t: 'accord', oui: true });
  const p = structuredClone(avant);
  const c = courant(p);
  const vides = p.manche.linge.filter((v) => v.de === id && v.texte === null && (c === null || v.id === c));
  if (absent) retirerLinge(p, vides.map((v) => v.id));
  else
    for (const v of vides) {
      v.texte = '';
      etendre(p, v);
    }
  return p;
}

function retirerLinge(p: Partie, ids: readonly number[]): void {
  const m = p.manche;
  const enMain = courant(p);
  m.linge = m.linge.filter((v) => !ids.includes(v.id));
  m.fil = m.fil.filter((v) => !ids.includes(v));
  if (m.tour.length > 0) {
    m.tour = m.tour.filter((v) => !ids.includes(v));
    if (p.phase === 'pose' && enMain !== null && ids.includes(enMain)) p.phase = 'ecriture';
    if (m.tour.length === 0) ranger(p);
  } else if (p.phase === 'ecriture' && attendus(p).length === 0) toutEtendre(p);
  else if (p.phase === 'rangement' && m.fil.length < 2) retourner(p);
}

/** Quelqu'un s'en va pour de bon, avec son linge. Seul, on ne joue plus. */
export function quitter(avant: Partie, id: number): Partie {
  const p = structuredClone(avant);
  const j = p.joueurs.find((x) => x.id === id);
  if (!j || j.parti) return avant;
  j.parti = true;
  if (p.phase === 'fin') return p;
  if (p.joueurs.filter((x) => !x.parti).length < JOUEURS_MIN) {
    p.phase = 'fin';
    return p;
  }
  if (p.phase === 'bilan' || !p.manche.participants.includes(id)) return p;
  p.manche.envies = p.manche.envies.filter((x) => x !== id);
  retirerLinge(p, p.manche.linge.filter((v) => v.de === id).map((v) => v.id));
  if ((p.phase as Phase) === 'rangement' && attendus(p).length === 0) retourner(p);
  return p;
}

// ─── Ce que chacun a le droit de voir ────────────────────────────────────────

export interface LingeVu {
  id: number;
  de: number;
  ecrit: boolean;
  /** `null` tant qu'il n'est pas étendu. */
  texte: string | null;
  /** `null` tant qu'on n'a pas retourné les étiquettes. */
  nombre: number | null;
}
export interface MonLinge {
  id: number;
  nombre: number;
  texte: string | null;
  mots: string[];
  /** D'autres mots attendent. */
  autres: boolean;
}
export interface VuePartie {
  phase: Phase;
  joueurs: Joueur[];
  options: Options;
  manche: number;
  derniere: boolean;
  theme: Theme;
  tirage: Tirage;
  bornes: [number, number];
  vies: number;
  viesMax: number;
  participants: number[];
  linge: LingeVu[];
  fil: number[];
  /** Le vêtement en cours, quand on étend chacun son tour. */
  courant: number | null;
  /** Ce qu'il reste à étendre, chacun son tour. */
  tour: number[];
  attendus: number[];
  envies: number[];
  lus: number[];
  seuil: number;
  bilan: Bilan | null;
  /** Rien qu'à la fin de la partie. */
  histoire: Souvenir[];
  /** `null` : je regarde sans jouer. */
  moi: { id: number; linge: MonLinge[] } | null;
}

export function vuePour(p: Partie, id: number | null): VuePartie {
  const m = p.manche;
  const fini = m.bilan !== null;
  const joue = id !== null && m.participants.includes(id);
  return structuredClone({
    phase: p.phase,
    joueurs: p.joueurs,
    options: p.options,
    manche: m.numero,
    derniere: derniere(p),
    theme: m.theme,
    tirage: m.tirage,
    bornes: m.bornes,
    vies: p.vies,
    viesMax: p.viesMax,
    participants: m.participants,
    linge: m.linge.map((v) => ({ id: v.id, de: v.de, ecrit: v.texte !== null, texte: fini || m.fil.includes(v.id) ? v.texte : null, nombre: fini ? v.nombre : null })),
    fil: m.fil,
    courant: courant(p),
    tour: m.tour,
    attendus: attendus(p),
    envies: m.envies,
    lus: m.lus,
    seuil: seuilEnvies(p),
    bilan: m.bilan,
    histoire: p.phase === 'fin' ? p.histoire : [],
    moi: joue
      ? {
          id,
          linge: m.linge
            .filter((v) => v.de === id)
            .map((v) => ({ id: v.id, nombre: v.nombre, texte: v.texte, mots: v.mots.slice(v.page * MOTS_PAR_PAGE, (v.page + 1) * MOTS_PAR_PAGE), autres: v.mots.length > MOTS_PAR_PAGE })),
        }
      : null,
  });
}
