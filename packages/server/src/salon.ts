/**
 * Un salon : une partie et l'autorité. Il fait tourner le moteur, n'envoie à chacun que sa
 * vue, dit qui tient quel vêtement, et garde la place de qui perd le réseau.
 */
import {
  DUREES,
  ErreurCentom,
  JOUEURS_MAX,
  JOUEURS_MIN,
  NOM_MAX,
  OPTIONS_DEPART,
  attendus,
  changerSujet,
  cleNom,
  forcer,
  jouer,
  mancheSuivante,
  nettoyer,
  nouvellePartie,
  quitter,
  relireOptions,
  terminer,
  veutChanger,
  vuePour,
  type Action,
  type Options,
  type Partie,
} from '@centom/engine';
import { estSujet, tirerSujet } from '@centom/engine/mots';

import { VERSION_PROTOCOLE, type CodeErreurSalon, type MessageServeur, type VueSalon } from './protocole.js';

/** Absent depuis si longtemps, on joue sans lui. */
export const ABSENCE_MS = 20_000;
/** Un geste attendu depuis si longtemps : l'hôte peut passer. */
export const PATIENCE_MS = 40_000;
/** Un vêtement qu'on tient sans le bouger revient à tout le monde. */
export const TENUE_MS = 12_000;
export const CONNEXIONS_MAX = 40;
/** Le temps du voyage : on ne coupe pas quelqu'un qui a répondu à la dernière seconde. */
const MARGE_MS = 900;
const TEXTE_BRUT_MAX = 200;

export interface Siege {
  id: number;
  nom: string;
  tissu: number;
  jeton: string;
  cx: string | null;
  /** Depuis quand il est déconnecté. */
  depuis: number | null;
}

export interface EtatSalon {
  version: 1;
  code: string;
  sieges: Siege[];
  hote: number;
  suivant: number;
  options: Options;
  partie: Partie | null;
  /** Les thèmes et les mots de la soirée, d'une partie à l'autre. */
  sortis: string[];
  /** Depuis quand on attend le geste en cours. */
  attente: number;
  echeance: number | null;
  vuVivant: number;
}

export interface OptionsSalon {
  maintenant?: () => number;
  graine?: () => number;
  jeton?: () => string;
}

type Envoi = (m: MessageServeur) => void;

class Refus extends Error {
  constructor(
    readonly code: CodeErreurSalon,
    message: string,
  ) {
    super(message);
  }
}

const jetonAleatoire = (): string =>
  [...crypto.getRandomValues(new Uint8Array(18))].map((o) => o.toString(16).padStart(2, '0')).join('');
const graineAleatoire = (): number => crypto.getRandomValues(new Uint32Array(1))[0]!;

const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const illisible = (): never => {
  throw new Refus('message', 'Message illisible.');
};

const entier = (x: unknown): number => (Number.isInteger(x) ? (x as number) : illisible());

/** Relit une action venue du réseau champ par champ : rien d'autre ne passe. */
function lireAction(x: unknown): Action {
  if (!estObjet(x)) return illisible();
  switch (x.t) {
    case 'poser':
    case 'lire':
      return { t: x.t };
    case 'ecrire':
      return typeof x.texte === 'string' && x.texte.length <= TEXTE_BRUT_MAX ? { t: 'ecrire', v: entier(x.v), texte: x.texte } : illisible();
    case 'autres':
      return { t: 'autres', v: entier(x.v) };
    case 'deplacer':
      return { t: 'deplacer', v: entier(x.v), avant: x.avant === null ? null : entier(x.avant) };
    case 'accord':
    case 'envie':
      return typeof x.oui === 'boolean' ? { t: x.t, oui: x.oui } : illisible();
    default:
      return illisible();
  }
}

export class Salon {
  private etat: EtatSalon;
  private readonly maintenant: () => number;
  private readonly connexions = new Map<string, Envoi>();
  /** Qui tient quoi, et depuis quand sans bouger. Ne survit pas à une coupure. */
  private tenues: { v: number; de: number; vu: number }[] = [];
  /** Appelé après chaque changement (le Worker y écrit son stockage). */
  surChangement: (() => void) | null = null;

  constructor(
    code: string,
    private readonly options: OptionsSalon = {},
    reprise?: EtatSalon,
  ) {
    this.maintenant = options.maintenant ?? Date.now;
    const t = this.maintenant();
    if (reprise) {
      this.etat = structuredClone(reprise);
      // Au réveil, plus aucune connexion ne tient.
      for (const s of this.etat.sieges) Object.assign(s, { cx: null, depuis: t });
    } else {
      this.etat = {
        version: 1,
        code,
        sieges: [],
        hote: 0,
        suivant: 1,
        options: relireOptions(OPTIONS_DEPART),
        partie: null,
        sortis: [],
        attente: t,
        echeance: null,
        vuVivant: t,
      };
    }
  }

  get code(): string {
    return this.etat.code;
  }
  get sieges(): readonly Siege[] {
    return this.etat.sieges;
  }
  get partie(): Partie | null {
    return this.etat.partie;
  }
  get nombreConnexions(): number {
    return this.connexions.size;
  }
  serialiser(): EtatSalon {
    return structuredClone(this.etat);
  }
  inactifDepuis(): number {
    return this.sieges.some((s) => s.cx !== null) ? 0 : this.maintenant() - this.etat.vuVivant;
  }

  connecter(cx: string, envoyer: Envoi): boolean {
    if (this.connexions.size >= CONNEXIONS_MAX) {
      envoyer({ t: 'erreur', code: 'salon-plein', message: 'Trop de monde à cette porte. Réessaie dans un moment.' });
      return false;
    }
    this.connexions.set(cx, envoyer);
    return true;
  }

  deconnecter(cx: string): void {
    this.connexions.delete(cx);
    const s = this.siegeDe(cx);
    if (!s) return;
    s.cx = null;
    s.depuis = this.maintenant();
    this.etat.vuVivant = this.maintenant();
    this.lacher(s.id);
    this.diffuser();
  }

  private siegeDe(cx: string): Siege | undefined {
    return this.etat.sieges.find((s) => s.cx === cx);
  }

  recevoir(cx: string, m: unknown): void {
    const envoyer = this.connexions.get(cx);
    if (!envoyer) return;
    try {
      if (!estObjet(m)) return illisible();
      if (m.t === 'ping') {
        envoyer({ t: 'pong' });
        return;
      }
      if (m.t === 'entrer') {
        this.entrer(cx, envoyer, m);
        this.diffuser();
        return;
      }
      const s = this.siegeDe(cx);
      if (!s) throw new Refus('pas-assis', 'Entre d’abord dans la partie.');
      this.agir(s, m);
      this.diffuser();
    } catch (e) {
      if (e instanceof Refus) envoyer({ t: 'erreur', code: e.code, message: e.message });
      else if (e instanceof ErreurCentom) envoyer({ t: 'erreur', code: 'moteur', message: e.message });
      else {
        console.error('Salon', this.etat.code, e);
        envoyer({ t: 'erreur', code: 'message', message: 'Quelque chose a coincé. Réessaie.' });
      }
    }
  }

  private entrer(cx: string, envoyer: Envoi, m: Record<string, unknown>): void {
    if (typeof m.v === 'number' && m.v !== VERSION_PROTOCOLE) throw new Refus('version', 'Le jeu a été mis à jour : recharge la page.');
    if (this.siegeDe(cx)) return;
    if (typeof m.jeton === 'string' && m.jeton !== '') {
      const s = this.etat.sieges.find((x) => x.jeton === m.jeton);
      if (s) {
        if (s.cx) {
          this.connexions.get(s.cx)?.({ t: 'adieu', raison: 'remplace' });
          this.lacher(s.id);
        }
        s.cx = cx;
        s.depuis = null;
        this.accueillir(envoyer, s);
        return;
      }
      if (typeof m.nom !== 'string') throw new Refus('jeton-inconnu', 'Ta place n’est plus gardée. Entre à nouveau.');
    }
    const nom = typeof m.nom === 'string' ? nettoyer(m.nom.slice(0, 200), NOM_MAX) : '';
    if (nom === '') throw new Refus('nom', 'Il faut un prénom.');
    if (this.etat.sieges.length >= JOUEURS_MAX) throw new Refus('salon-plein', `C’est complet : ${JOUEURS_MAX} personnes.`);
    if (this.etat.sieges.some((s) => cleNom(s.nom) === cleNom(nom))) throw new Refus('nom', `Il y a déjà « ${nom} » ici. Un autre prénom ?`);
    const id = this.etat.suivant++;
    const pris = new Set([...this.etat.sieges.map((s) => s.tissu), ...(this.etat.partie?.joueurs ?? []).filter((j) => !j.parti).map((j) => j.tissu)]);
    let tissu = 0;
    while (pris.has(tissu)) tissu += 1;
    const siege: Siege = { id, nom, tissu: tissu % JOUEURS_MAX, jeton: (this.options.jeton ?? jetonAleatoire)(), cx, depuis: null };
    this.etat.sieges.push(siege);
    if (this.etat.sieges.length === 1) this.etat.hote = id;
    this.accueillir(envoyer, siege);
  }

  private accueillir(envoyer: Envoi, s: Siege): void {
    envoyer({ t: 'bienvenue', code: this.etat.code, jeton: s.jeton });
  }

  // ─── Qui tient quoi ───────────────────────────────────────────────────────

  /** Attrape un vêtement libre, et lâche celui qu'on tenait. Qui a du linge en main n'est plus « d'accord ». */
  private prendre(s: Siege, v: number): void {
    const p = this.etat.partie;
    if (!p || !p.manche.fil.includes(v) || (p.phase !== 'rangement' && p.phase !== 'pose')) throw new Refus('tenu', 'Ce linge ne bouge plus.');
    const autre = this.tenues.find((x) => x.v === v && x.de !== s.id);
    if (autre) throw new Refus('tenu', `${this.etat.sieges.find((x) => x.id === autre.de)?.nom ?? 'Quelqu’un'} le tient déjà.`);
    this.lacher(s.id);
    this.tenues.push({ v, de: s.id, vu: this.maintenant() });
    if (p.phase === 'rangement' && p.manche.accords.some((a) => a.id === s.id)) this.etat.partie = jouer(p, s.id, { t: 'accord', oui: false });
  }
  private lacher(id: number): void {
    this.tenues = this.tenues.filter((x) => x.de !== id);
  }

  // ─── La partie ────────────────────────────────────────────────────────────

  private agir(s: Siege, m: Record<string, unknown>): void {
    const partie = this.etat.partie;
    const enCours = partie !== null && partie.phase !== 'fin';
    const hote = (): void => {
      if (s.id !== this.etat.hote) throw new Refus('message', 'C’est à la personne qui a ouvert la partie de le faire.');
    };
    switch (m.t) {
      case 'options':
        hote();
        if (enCours && partie.phase !== 'bilan') throw new Refus('message', 'On règle la partie entre deux manches.');
        this.etat.options = relireOptions(m.options, estSujet);
        return;
      case 'tissu': {
        if (enCours) throw new Refus('message', 'On change de tissu avant la partie.');
        const tissu = m.tissu;
        if (!Number.isInteger(tissu) || (tissu as number) < 0 || (tissu as number) >= JOUEURS_MAX) return illisible();
        if (this.etat.sieges.some((x) => x.tissu === tissu && x !== s)) throw new Refus('message', 'Ce tissu est déjà pris.');
        s.tissu = tissu as number;
        return;
      }
      case 'commencer':
        hote();
        this.commencer();
        return;
      case 'terminer':
        hote();
        if (partie) this.poserPartie(terminer(partie));
        return;
      case 'passer':
        hote();
        if (!enCours || !this.peutPasser()) throw new Refus('message', 'Laisse encore un instant.');
        for (const id of attendus(partie)) this.sansLui(id, !this.etat.sieges.some((x) => x.id === id && x.cx));
        return;
      case 'prendre':
        this.prendre(s, entier(m.v));
        return;
      case 'lacher':
        this.lacher(s.id);
        return;
      case 'jouer': {
        const action = lireAction(m.action);
        if (!partie) throw new Refus('message', 'La partie n’a pas commencé.');
        // Déplacer, c'est tenir : on ne bouge jamais le linge qu'un autre a en main.
        if (action.t === 'deplacer') this.prendre(s, action.v);
        this.poserPartie(jouer(this.etat.partie!, s.id, action));
        if (veutChanger(this.etat.partie!)) this.poserPartie(changerSujet(this.etat.partie!, tirerSujet(this.etat.partie!.options, this.etat.partie!.sortis, this.graine())));
        return;
      }
      case 'expulser': {
        hote();
        const cible = this.etat.sieges.find((x) => x.id === m.id && x.id !== s.id);
        if (cible) this.retirer(cible, 'expulse');
        return;
      }
      case 'partir':
        this.retirer(s, 'parti');
        return;
      default:
        return illisible();
    }
  }

  private graine(): number {
    return (this.options.graine ?? graineAleatoire)();
  }

  private commencer(): void {
    const { partie, options } = this.etat;
    const joueur = ({ id, nom, tissu }: Siege) => ({ id, nom, tissu });
    if (partie && partie.phase !== 'fin' && partie.phase !== 'bilan') throw new Refus('message', 'La manche est en cours.');
    if (partie?.phase === 'bilan') {
      const assis = new Set(partie.joueurs.filter((j) => !j.parti).map((j) => j.id));
      const sujet = tirerSujet(partie.options, partie.sortis, this.graine());
      this.poserPartie(mancheSuivante(partie, sujet, this.etat.sieges.filter((x) => !assis.has(x.id) && x.cx).map(joueur)));
    } else {
      const presents = this.etat.sieges.filter((x) => x.cx);
      if (presents.length < JOUEURS_MIN) throw new Refus('message', `Il faut être au moins ${JOUEURS_MIN} pour commencer.`);
      const sujet = tirerSujet(options, this.etat.sortis, this.graine());
      this.poserPartie(nouvellePartie(presents.map(joueur), options, sujet, this.graine(), this.etat.sortis));
    }
  }

  /** Range la nouvelle partie, et relance l'horloge si on a changé d'étape. */
  private poserPartie(p: Partie): void {
    const avant = this.etat.partie;
    const etape = (x: Partie | null) => (x ? `${x.manche.numero} ${x.phase} ${x.manche.theme.id} ${x.manche.tour.length}` : '');
    this.etat.partie = p;
    this.etat.sortis = p.sortis.slice(-4000);
    this.etat.attente = this.maintenant();
    this.passable = false;
    this.tenues = this.tenues.filter((x) => p.manche.fil.includes(x.v) && (p.phase === 'rangement' || p.phase === 'pose'));
    if (etape(avant) === etape(p) && avant?.phase !== 'fin') return;
    this.tenues = [];
    const { temps, pose } = p.options;
    const duree = temps === 'libre' || p.phase === 'bilan' || p.phase === 'fin' ? 0 : DUREES[temps][p.phase];
    // Quand on écrit tous en même temps, celui qui a plusieurs nombres a plusieurs fois le temps.
    const fois = p.phase === 'ecriture' && pose === 'ensemble' ? Math.max(1, Math.round(p.manche.linge.length / p.manche.participants.length)) : 1;
    this.etat.echeance = duree ? this.maintenant() + duree * fois * 1000 + MARGE_MS : null;
  }

  private sansLui(id: number, absent: boolean): void {
    const p = this.etat.partie;
    if (p) this.poserPartie(forcer(p, id, absent));
  }

  private retirer(s: Siege, raison: 'expulse' | 'parti'): void {
    if (s.cx) this.connexions.get(s.cx)?.({ t: 'adieu', raison });
    this.etat.sieges = this.etat.sieges.filter((x) => x !== s);
    this.lacher(s.id);
    if (this.etat.partie) this.poserPartie(quitter(this.etat.partie, s.id));
    if (this.etat.hote === s.id) this.passerLaMain();
    this.etat.vuVivant = this.maintenant();
  }

  private passerLaMain(): boolean {
    const suivant = this.etat.sieges.find((s) => s.cx && s.id !== this.etat.hote) ?? (this.etat.sieges.some((s) => s.id === this.etat.hote) ? undefined : this.etat.sieges[0]);
    if (!suivant) return false;
    this.etat.hote = suivant.id;
    return true;
  }

  private peutPasser(): boolean {
    const p = this.etat.partie;
    return p !== null && attendus(p).length > 0 && this.maintenant() - this.etat.attente >= PATIENCE_MS;
  }

  // ─── Les vues ─────────────────────────────────────────────────────────────

  private vue(s: Siege): VueSalon {
    const { partie, echeance } = this.etat;
    return {
      code: this.etat.code,
      moi: s.id,
      hote: this.etat.hote,
      membres: this.etat.sieges.map(({ id, nom, tissu, cx }) => ({ id, nom, tissu, connecte: cx !== null })),
      options: this.etat.options,
      partie: partie && vuePour(partie, s.id),
      tenues: this.tenues.map(({ v, de }) => ({ v, de })),
      reste: echeance === null ? null : Math.max(0, echeance - MARGE_MS - this.maintenant()),
      peutPasser: s.id === this.etat.hote && this.peutPasser(),
    };
  }

  private envoyerVues(): void {
    for (const s of this.etat.sieges) if (s.cx) this.connexions.get(s.cx)?.({ t: 'etat', vue: this.vue(s) });
  }

  private diffuser(): void {
    this.envoyerVues();
    this.surChangement?.();
  }

  private passable = false;
  /** Chaque seconde : le temps qui file, le linge oublié en main, les absents, et la partie qui change de meneur. */
  tic(): void {
    if (!this.etat.sieges.some((s) => s.cx)) return;
    const t = this.maintenant();
    let change = false;
    const absent = (id: number) => {
      const s = this.etat.sieges.find((x) => x.id === id);
      return !s || (s.cx === null && t - (s.depuis ?? t) >= ABSENCE_MS);
    };
    if (absent(this.etat.hote)) change = this.passerLaMain() || change;
    const oubliees = this.tenues.filter((x) => t - x.vu >= TENUE_MS);
    if (oubliees.length > 0) {
      this.tenues = this.tenues.filter((x) => !oubliees.includes(x));
      change = true;
    }
    const p = this.etat.partie;
    if (p) {
      const tard = this.etat.echeance !== null && t >= this.etat.echeance;
      for (const id of attendus(p))
        if (tard || absent(id)) {
          this.sansLui(id, absent(id));
          change = true;
        }
    }
    if (change) this.diffuser();
    else if (this.peutPasser() !== this.passable) {
      this.passable = this.peutPasser();
      this.envoyerVues();
    }
  }

  fermer(): void {
    for (const envoyer of this.connexions.values()) envoyer({ t: 'adieu', raison: 'ferme' });
    this.connexions.clear();
  }
}
