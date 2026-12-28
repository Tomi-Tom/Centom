/** Les bruits de la rue, fabriqués sur place : aucun fichier à charger. */
import { bus, contexte, lireVolume } from '@tombp/arcade';

let bruitBlanc: AudioBuffer | null = null;

interface Souffle {
  f: number;
  /** Où finit le filtre : un souffle qui monte ou qui descend. */
  vers?: number;
  q: number;
  duree: number;
  gain: number;
  retard?: number;
  /** Le temps de monter. */
  montee?: number;
}

function souffle(ctx: AudioContext, sortie: AudioNode, s: Souffle): void {
  if (!bruitBlanc) {
    bruitBlanc = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bruitBlanc.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + (s.retard ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = bruitBlanc;
  src.loop = true;
  const filtre = ctx.createBiquadFilter();
  filtre.type = 'bandpass';
  filtre.frequency.setValueAtTime(s.f, t);
  if (s.vers) filtre.frequency.exponentialRampToValueAtTime(s.vers, t + s.duree);
  filtre.Q.value = s.q;
  const env = ctx.createGain();
  const montee = s.montee ?? 0.004;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(s.gain, t + montee);
  env.gain.exponentialRampToValueAtTime(0.0001, t + s.duree);
  src.connect(filtre).connect(env).connect(sortie);
  src.start(t);
  src.stop(t + s.duree + 0.03);
}

function note(ctx: AudioContext, sortie: AudioNode, f: number, vers: number, duree: number, gain: number, retard = 0, type: OscillatorType = 'triangle'): void {
  const t = ctx.currentTime + retard;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(vers, t + duree);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(env).connect(sortie);
  o.start(t);
  o.stop(t + duree + 0.03);
}

function jouer(son: (ctx: AudioContext, sortie: AudioNode) => void): void {
  const ctx = contexte();
  const sortie = bus();
  if (!ctx || !sortie || lireVolume() <= 0) return;
  try {
    son(ctx, sortie);
  } catch {
    // Un son raté ne doit jamais arrêter la partie.
  }
}

/** Une gamme de cinq notes : bien rangé, le fil joue une montée. */
const GAMME = [0, 2, 4, 7, 9];
const hauteur = (k: number): number => {
  const i = Math.round(Math.max(0, Math.min(1, k)) * 14);
  return 220 * 2 ** ((Math.floor(i / 5) * 12 + GAMME[i % 5]!) / 12);
};
/** La corde qu'on pince. */
const corde = (c: AudioContext, s: AudioNode, k: number, gain = 0.2, retard = 0) => {
  const f = hauteur(k);
  note(c, s, f, f * 0.998, 0.55, gain, retard, 'triangle');
  note(c, s, f * 2.01, f * 2, 0.24, gain * 0.3, retard, 'sine');
};

export const sons = {
  /** On décroche un vêtement. */
  attraper: () =>
    jouer((c, s) => {
      souffle(c, s, { f: 900, vers: 2200, q: 0.8, duree: 0.09, gain: 0.16 });
      note(c, s, 620, 900, 0.04, 0.1, 0, 'square');
    }),
  /** Il passe devant un voisin : de 0 à 1, sa place sur le fil. */
  glisser: (k: number) => jouer((c, s) => corde(c, s, k, 0.07)),
  /** La pince se referme. */
  pincer: () =>
    jouer((c, s) => {
      note(c, s, 1500, 700, 0.03, 0.16, 0, 'square');
      souffle(c, s, { f: 2600, q: 2, duree: 0.03, gain: 0.2 });
      note(c, s, 1200, 620, 0.03, 0.1, 0.06, 'square');
    }),
  /** L'étiquette qu'on déplie. */
  etiquette: () => jouer((c, s) => souffle(c, s, { f: 3800, vers: 2400, q: 0.8, duree: 0.1, gain: 0.2 })),
  /** On étend un drap. */
  etendre: () =>
    jouer((c, s) => {
      souffle(c, s, { f: 420, vers: 1700, q: 0.7, duree: 0.2, gain: 0.4, montee: 0.05 });
      souffle(c, s, { f: 1500, q: 0.8, duree: 0.07, gain: 0.35, retard: 0.19 });
    }),
  /** Le linge se retourne, et la corde donne sa note : plus haute, plus grand le nombre. */
  retourner: (nombre: number) =>
    jouer((c, s) => {
      souffle(c, s, { f: 700, vers: 1500, q: 0.7, duree: 0.13, gain: 0.26, montee: 0.03 });
      corde(c, s, nombre / 100, 0.26, 0.11);
    }),
  /** Une pince saute. */
  saute: () =>
    jouer((c, s) => {
      note(c, s, 1900, 420, 0.05, 0.3, 0, 'square');
      note(c, s, 190, 95, 0.3, 0.3, 0.05, 'triangle');
      note(c, s, 980, 860, 0.05, 0.12, 0.34, 'square');
      note(c, s, 900, 800, 0.04, 0.07, 0.47, 'square');
    }),
  /** Le vent passe dans tout le linge. */
  vent: () =>
    jouer((c, s) => {
      souffle(c, s, { f: 300, vers: 1100, q: 0.6, duree: 1.7, gain: 0.4, montee: 0.7 });
      for (const [i, k] of [0.2, 0.42, 0.62, 0.84, 1].entries()) corde(c, s, k, 0.15, 0.12 + i * 0.1);
    }),
  /** Tout est perdu. */
  perdu: () => jouer((c, s) => [0.5, 0.32, 0.14].forEach((k, i) => corde(c, s, k, 0.2, i * 0.22))),
  /** C'est à toi. */
  toi: () =>
    jouer((c, s) => {
      corde(c, s, 0.55, 0.16);
      corde(c, s, 0.8, 0.16, 0.11);
    }),
  tic: () => jouer((c, s) => note(c, s, 1100, 900, 0.03, 0.12, 0, 'square')),
};
