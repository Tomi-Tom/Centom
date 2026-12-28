/** Où va chaque vêtement : combien de fils, combien par fil, et la taille du texte dessus. */
import type { Forme } from './ecran.js';

export interface Place {
  x: number;
  y: number;
  w: number;
  h: number;
  rang: number;
}
export interface Corde {
  y: number;
  creux: number;
}
export interface Tendu {
  places: Place[];
  cordes: Corde[];
  colonnes: number;
}

/**
 * On lit le linge comme un texte : de gauche à droite, puis le fil du dessous. Sur grand
 * écran, un seul fil tant que le linge reste assez large ; sur téléphone, autant de fils
 * qu'il en faut pour que chaque vêtement soit le plus grand possible.
 */
export function tendre(n: number, W: number, H: number, forme: Forme): Tendu {
  if (n === 0 || W <= 0 || H <= 0) return { places: [], cordes: [], colonnes: 1 };
  const mini = forme === 'table' ? Math.max(150, W * 0.135) : 116;
  let rangs = 1;
  let mieux = -1;
  for (let r = 1; r <= n; r++) {
    const c = Math.ceil(n / r);
    if (r > 1 && Math.ceil(n / (r - 1)) === c) continue;
    const [cw, ch] = [W / c, H / r];
    if (ch < 50) break;
    let note = Math.min(cw, ch * (forme === 'poche' ? 1.45 : 1.15));
    if (cw < mini) note *= 0.4 * (cw / mini);
    // À peine plus grand sur un fil de plus : on préfère moins de fils.
    if (forme === 'table') note *= 1 - 0.25 * (r - 1);
    // Le grand fil d'une façade à l'autre vaut mieux que du linge un peu plus grand.
    if (forme === 'table' && r === 1 && cw >= mini) note = 1e6;
    if (note > mieux) [mieux, rangs] = [note, r];
  }
  const colonnes = Math.ceil(n / rangs);
  const [cw, ch] = [W / colonnes, H / rangs];
  // Le linge grandit avec l'écran : un vêtement perdu au milieu d'un mur ne se lit pas de loin.
  const plafond = forme === 'table' ? Math.max(280, W * 0.2) : 300;
  const marge = forme === 'table' ? 14 : cw < 170 ? 5 : 10;
  const h0 = Math.min(ch - (forme === 'table' ? 22 : ch < 80 ? 4 : 10), forme === 'table' ? Math.max(330, W * 0.22) : 280);
  const w = Math.floor(Math.min(cw - marge, plafond, Math.max(h0 * 2.6, 130)));
  const h = Math.floor(Math.min(h0, w * 1.18));
  const pas = Math.min(ch, h + (forme === 'table' ? 60 : 46));
  const haut = Math.max(0, (H - pas * rangs) * (forme === 'table' ? 0.34 : 0.42));
  const creux = Math.max(3, forme === 'table' ? Math.min(20, pas - h - 14) : Math.min(9, pas - h - 2));
  const cordes = Array.from({ length: rangs }, (_, r) => ({ y: haut + r * pas + 9, creux }));
  const places = Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / colonnes);
    const c = i % colonnes;
    // Un dernier fil incomplet garde ses colonnes : la place suivante se voit.
    const x = cw * c + (cw - w) / 2;
    const t = (x + w / 2) / W;
    return { x: Math.round(x), y: Math.round(cordes[r]!.y - 9 + creux * 4 * t * (1 - t)), w, h, rang: r };
  });
  return { places, cordes, colonnes };
}

/** L'endroit le plus proche d'un point, en largeurs et hauteurs de vêtement. */
export function plusProche(places: readonly Place[], x: number, y: number): number {
  let mieux = 0;
  let d = Infinity;
  places.forEach((p, i) => {
    const e = ((x - p.x - p.w / 2) / p.w) ** 2 + ((y - p.y - p.h / 2) / p.h) ** 2;
    if (e < d) [d, mieux] = [e, i];
  });
  return mieux;
}

/** La largeur d'un mot, en tailles de lettre. */
export const large = (mot: string): number => [...mot].reduce((n, c) => n + (/[mwMWŒœ@]/.test(c) ? 0.68 : /[A-ZÀ-Ý]/.test(c) ? 0.53 : /[iljtfr'’.,! ]/.test(c) ? 0.28 : 0.45), 0);

/** Combien de lignes prend ce texte à cette taille ; `Infinity` si un mot ne tient pas. */
export function lignes(texte: string, taille: number, w: number): number {
  let n = 1;
  let ligne = 0;
  for (const mot of texte.split(/(?<=[ -])/)) {
    const l = large(mot) * taille;
    if (l > w) return Infinity;
    if (ligne + l > w) {
      n += 1;
      ligne = l;
    } else ligne += l;
  }
  return n;
}
/** La plus grande taille qui tient dans la boîte. */
export function ajuster(texte: string, w: number, h: number, mini: number, maxi: number): number {
  for (let t = Math.floor(maxi); t > mini; t--) if (lignes(texte, t, w) * t * 1.06 <= h) return t;
  return mini;
}
