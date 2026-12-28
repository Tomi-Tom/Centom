/**
 * Ce qui passe entre un appareil et le salon. L'appareil envoie des intentions, le salon
 * répond par une vue déjà filtrée. Quand on range, chaque vêtement a une seule main à la
 * fois : on l'attrape (`prendre`), il suit (`jouer` / `deplacer`), on le lâche.
 */
import type { Action, Options, VuePartie } from '@centom/engine';

export const VERSION_PROTOCOLE = 1;
export const CHEMIN_CANAL = '/ws';
/** La liste complète des sujets cochés est le plus gros message honnête. */
export const TAILLE_MESSAGE_MAX = 14_000;

/** 24 lettres : ni I ni O, qu'on confond avec 1 et 0 à voix haute. */
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const LONGUEUR_CODE = 4;

export function genererCode(aleatoire: () => number = Math.random): string {
  let c = '';
  for (let i = 0; i < LONGUEUR_CODE; i++) c += LETTRES[Math.floor(aleatoire() * LETTRES.length)];
  return c;
}

/** Tolère les minuscules, espaces et tirets ; `null` si ce n'est pas un code. */
export function normaliserCode(brut: string): string | null {
  const c = brut.toUpperCase().replace(/[\s-]+/g, '');
  return c.length === LONGUEUR_CODE && [...c].every((l) => LETTRES.includes(l)) ? c : null;
}

export type MessageClient =
  | { t: 'entrer'; nom?: string; jeton?: string; v?: number }
  /** Celui qui mène : réglages, départ de la manche, fin de partie. */
  | { t: 'options'; options: Options }
  | { t: 'commencer' }
  | { t: 'terminer' }
  /** Ne plus attendre ceux qu'on attend. */
  | { t: 'passer' }
  | { t: 'expulser'; id: number }
  | { t: 'tissu'; tissu: number }
  | { t: 'jouer'; action: Action }
  /** J'attrape ce vêtement : tant que je le tiens, personne d'autre ne le bouge. */
  | { t: 'prendre'; v: number }
  | { t: 'lacher' }
  | { t: 'partir' }
  | { t: 'ping' };

export interface MembreVue {
  id: number;
  nom: string;
  tissu: number;
  connecte: boolean;
}
/** Qui tient quel vêtement, en ce moment. */
export interface Tenue {
  v: number;
  de: number;
}

export interface VueSalon {
  code: string;
  moi: number;
  hote: number;
  membres: MembreVue[];
  options: Options;
  partie: VuePartie | null;
  tenues: Tenue[];
  /** Millisecondes qui restent pour cette étape. */
  reste: number | null;
  /** Ça fait longtemps qu'on attend quelqu'un : on peut passer. */
  peutPasser: boolean;
}

export type CodeErreurSalon = 'salon-inconnu' | 'salon-plein' | 'jeton-inconnu' | 'nom' | 'pas-assis' | 'message' | 'debit' | 'version' | 'tenu' | 'moteur';

export type MessageServeur =
  | { t: 'bienvenue'; code: string; jeton: string }
  | { t: 'etat'; vue: VueSalon }
  | { t: 'erreur'; message: string; code?: CodeErreurSalon }
  | { t: 'adieu'; raison: 'expulse' | 'parti' | 'remplace' | 'ferme' }
  | { t: 'pong' };
