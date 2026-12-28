import { describe, expect, it, vi } from 'vitest';

import { OPTIONS_DEPART, attendus, type Options, type Partie } from '@centom/engine';

import { Garde, RAFALE_MAX } from './garde.js';
import { TAILLE_MESSAGE_MAX, genererCode, normaliserCode, type MessageServeur, type VueSalon } from './protocole.js';
import { ABSENCE_MS, PATIENCE_MS, Salon, TENUE_MS } from './salon.js';

let t = 1_000;
const neuf = (graine = 5) => new Salon('KZQB', { maintenant: () => t, graine: () => graine });
const NOMS = ['Léa', 'Karim', 'Jeanne', 'Marius', 'Inès', 'Théo', 'Nadia', 'Paul', 'Zoé', 'Hugo'];

let n = 0;
class Tel {
  recus: MessageServeur[] = [];
  bruts: string[] = [];
  cx = `t${++n}`;
  constructor(readonly s: Salon) {
    s.connecter(this.cx, (m) => {
      const brut = JSON.stringify(m);
      this.bruts.push(brut);
      this.recus.push(JSON.parse(brut) as MessageServeur);
    });
  }
  dire(m: unknown) {
    this.s.recevoir(this.cx, m);
    return this;
  }
  jouer(action: unknown) {
    return this.dire({ t: 'jouer', action });
  }
  couper() {
    this.s.deconnecter(this.cx);
  }
  get vue(): VueSalon {
    const e = this.recus.filter((m) => m.t === 'etat').at(-1);
    if (e?.t !== 'etat') throw new Error('pas de vue');
    return e.vue;
  }
  get partie() {
    return this.vue.partie!;
  }
  get jeton() {
    const b = this.recus.find((m) => m.t === 'bienvenue');
    return b?.t === 'bienvenue' ? b.jeton : '';
  }
  /** La dernière erreur, une fois lue elle est oubliée. */
  get erreur() {
    const e = this.recus.filter((m) => m.t === 'erreur').at(-1);
    this.recus = this.recus.filter((m) => m.t !== 'erreur');
    return e?.t === 'erreur' ? e.code : null;
  }
  ecrire() {
    for (const v of this.partie.moi?.linge ?? []) this.jouer({ t: 'ecrire', v: v.id, texte: this.partie.options.reponses === 'mots' ? v.mots[0] : `Idée de ${this.vue.moi === 1 ? 'Léa' : 'quelqu’un'}` });
  }
}
const asseoir = (combien: number, o: Partial<Options> = {}, s = neuf()) => {
  const tels = NOMS.slice(0, combien).map((nom) => new Tel(s).dire({ t: 'entrer', nom }));
  tels[0]!.dire({ t: 'options', options: { ...OPTIONS_DEPART, ...o } });
  return { s, tels, hote: tels[0]!, de: (id: number) => tels.find((x) => x.vue.moi === id)! };
};
const lancer = (combien: number, o: Partial<Options> = {}, graine = 5) => {
  const r = asseoir(combien, o, neuf(graine));
  r.hote.dire({ t: 'commencer' });
  return r;
};
const etendre = (r: ReturnType<typeof lancer>) => {
  for (const x of r.tels) x.ecrire();
  return r;
};
const partie = (s: Salon): Partie => s.partie!;

describe('entrer', () => {
  it('le premier mène, chacun a son tissu, et il faut être deux', () => {
    const { hote, tels, s } = asseoir(1);
    hote.dire({ t: 'commencer' });
    expect(hote.erreur).toBe('message');
    const deux = new Tel(s).dire({ t: 'entrer', nom: 'Karim' });
    expect(new Set(hote.vue.membres.map((m) => m.tissu)).size).toBe(2);
    expect(deux.dire({ t: 'commencer' }).erreur).toBe('message');
    expect(tels[0]!.dire({ t: 'commencer' }).partie.phase).toBe('ecriture');
  });
  it('refuse un prénom vide, déjà pris, une vieille version, et la onzième personne', () => {
    const { s } = asseoir(10);
    expect(new Tel(s).dire({ t: 'entrer', nom: 'Zed' }).erreur).toBe('salon-plein');
    const { s: autre } = asseoir(3);
    expect(new Tel(autre).dire({ t: 'entrer', nom: '  ' }).erreur).toBe('nom');
    expect(new Tel(autre).dire({ t: 'entrer', nom: 'LEA' }).erreur).toBe('nom');
    expect(new Tel(autre).dire({ t: 'entrer', nom: 'Zed', v: 99 }).erreur).toBe('version');
  });
  it('on change de tissu, sauf pour celui d’un autre ; seul le meneur règle et retire', () => {
    const { tels } = asseoir(4);
    tels[1]!.dire({ t: 'tissu', tissu: 9 });
    expect(tels[0]!.vue.membres[1]!.tissu).toBe(9);
    expect(tels[2]!.dire({ t: 'tissu', tissu: 9 }).erreur).toBe('message');
    for (const m of [{ t: 'options', options: { manches: 7 } }, { t: 'commencer' }, { t: 'expulser', id: 1 }]) expect(tels[1]!.dire(m).erreur).toBe('message');
    expect(tels[0]!.vue.options.manches).toBe(3);
    tels[0]!.dire({ t: 'expulser', id: tels[3]!.vue.moi });
    expect(tels[3]!.recus.at(-1)).toEqual({ t: 'adieu', raison: 'expulse' });
    expect(tels[0]!.vue.membres).toHaveLength(3);
  });
});

describe('des parties entières, sans fuite', () => {
  for (const [combien, o] of [[2, {}], [5, { reponses: 'mots' }], [6, { pose: 'tour' }], [10, {}]] as const)
    it(`${combien} joueurs ${JSON.stringify(o)} : aucun nombre d’un autre avant l’heure`, () => {
      const r = asseoir(combien, { ...o, vies: 8, manches: 3 }, neuf(combien * 13));
      r.hote.dire({ t: 'commencer' });
      for (let garde = 0; garde < 900 && partie(r.s).phase !== 'fin'; garde++) {
        const p = partie(r.s);
        if (p.phase === 'bilan') {
          r.hote.dire({ t: p.manche.numero >= 3 || p.vies === 0 ? 'terminer' : 'commencer' });
          continue;
        }
        const a = r.de(attendus(p)[0]!);
        if (p.phase === 'ecriture') {
          const v = p.manche.tour[0] ?? p.manche.linge.find((x) => x.de === a.vue.moi && x.texte === null)!.id;
          a.jouer({ t: 'ecrire', v, texte: a.partie.moi!.linge.find((x) => x.id === v)!.mots[0] });
        } else a.jouer(p.phase === 'pose' ? { t: 'poser' } : { t: 'accord', oui: true });
        expect(a.erreur).toBeNull();
      }
      expect(partie(r.s).phase).toBe('fin');
      let lues = 0;
      for (const x of r.tels)
        for (const m of x.recus) {
          if (m.t !== 'etat' || !m.vue.partie) continue;
          const v = m.vue.partie;
          if (v.bilan) continue;
          lues++;
          expect(v.linge.every((l) => l.nombre === null && (v.fil.includes(l.id) || l.texte === null))).toBe(true);
          expect(v.moi!.id).toBe(x.vue.moi);
          expect(v.linge.filter((l) => l.de === v.moi!.id).map((l) => l.id)).toEqual(v.moi!.linge.map((l) => l.id));
        }
      expect(lues).toBeGreaterThan(combien * 3);
      for (const x of r.tels) expect(x.bruts.some((b) => /"(rng|sortis|jeton)":/.test(b) && !b.startsWith('{"t":"bienvenue"'))).toBe(false);
    });
});

describe('ranger à plusieurs', () => {
  it('chaque vêtement n’a qu’une main ; tout le monde voit qui tient quoi', () => {
    const { tels } = etendre(lancer(4, { parPersonne: 1 }));
    const [a, b, c] = tels as [Tel, Tel, Tel];
    const fil = a.partie.fil;
    a.dire({ t: 'prendre', v: fil[0] });
    expect(c.vue.tenues).toEqual([{ v: fil[0], de: a.vue.moi }]);
    b.jouer({ t: 'deplacer', v: fil[0], avant: null });
    expect(b.erreur).toBe('tenu');
    expect(b.partie.fil).toEqual(fil);
    // Deux personnes, deux vêtements, en même temps.
    b.jouer({ t: 'deplacer', v: fil[1], avant: null });
    a.jouer({ t: 'deplacer', v: fil[0], avant: null });
    expect(c.partie.fil).toEqual([fil[2], fil[3], fil[1], fil[0]]);
    expect(c.vue.tenues).toHaveLength(2);
    a.dire({ t: 'lacher' });
    expect(c.vue.tenues).toEqual([{ v: fil[1], de: b.vue.moi }]);
    b.couper();
    expect(c.vue.tenues).toEqual([]);
  });
  it('attraper retire son accord ; un linge oublié en main revient à tous', () => {
    const { tels, s } = etendre(lancer(3, { parPersonne: 1 }));
    const [a, b, c] = tels as [Tel, Tel, Tel];
    a.jouer({ t: 'accord', oui: true });
    expect(c.partie.attendus).toEqual([b.vue.moi, c.vue.moi]);
    a.dire({ t: 'prendre', v: a.partie.fil[0] });
    expect(c.partie.attendus).toHaveLength(3);
    b.jouer({ t: 'accord', oui: true });
    c.jouer({ t: 'accord', oui: true });
    expect(partie(s).phase).toBe('rangement');
    t += TENUE_MS + 1;
    s.tic();
    expect(b.vue.tenues).toEqual([]);
    a.jouer({ t: 'accord', oui: true });
    expect(b.partie.bilan).not.toBeNull();
  });
  it('à la moitié des voix, un autre thème arrive', () => {
    const { tels, s } = lancer(4);
    const avant = partie(s).manche.theme.id;
    tels[1]!.jouer({ t: 'envie', oui: true });
    expect(partie(s).manche.theme.id).toBe(avant);
    s['options'].graine = () => 99;
    tels[2]!.jouer({ t: 'envie', oui: true });
    expect(partie(s).manche.theme.id).not.toBe(avant);
    expect(tels[3]!.partie.envies).toEqual([]);
  });
});

describe('le réseau', () => {
  it('on reprend sa place et son linge avec son jeton ; un second onglet remplace le premier', () => {
    const { s, tels } = lancer(3);
    const avant = tels[1]!.partie.moi;
    tels[1]!.couper();
    expect(tels[0]!.vue.membres[1]!.connecte).toBe(false);
    const retour = new Tel(s).dire({ t: 'entrer', jeton: tels[1]!.jeton });
    expect(retour.partie.moi).toEqual(avant);
    const encore = new Tel(s).dire({ t: 'entrer', jeton: tels[1]!.jeton });
    expect(retour.recus.at(-1)).toEqual({ t: 'adieu', raison: 'remplace' });
    expect(encore.vue.moi).toBe(tels[1]!.vue.moi);
    expect(new Tel(s).dire({ t: 'entrer', jeton: 'faux' }).erreur).toBe('jeton-inconnu');
  });
  it('un absent ne bloque rien : son linge est retiré, son accord est donné, et la main passe', () => {
    const { s, tels } = lancer(4, { parPersonne: 1 });
    tels[0]!.couper();
    for (const x of tels.slice(1)) x.ecrire();
    expect(partie(s).phase).toBe('ecriture');
    t += ABSENCE_MS;
    s.tic();
    expect(tels[1]!.vue.hote).toBe(tels[1]!.vue.moi);
    expect([partie(s).phase, partie(s).manche.linge.length]).toEqual(['rangement', 3]);
    for (const x of tels.slice(1)) x.jouer({ t: 'accord', oui: true });
    s.tic();
    expect(partie(s).phase).toBe('bilan');
  });
  it('le meneur peut passer, mais pas tout de suite ; le temps écoulé laisse le linge blanc', () => {
    const { s, tels, hote } = lancer(3, { parPersonne: 1 });
    hote.ecrire();
    tels[1]!.ecrire();
    expect(hote.dire({ t: 'passer' }).erreur).toBe('message');
    t += PATIENCE_MS;
    s.tic();
    expect(hote.vue.peutPasser).toBe(true);
    hote.dire({ t: 'passer' });
    expect(partie(s).phase).toBe('rangement');
    expect(partie(s).manche.linge.map((v) => v.texte)).toContain('');
    const vif = lancer(3, { temps: 'vif', parPersonne: 1 });
    expect(vif.hote.vue.reste).toBe(40_000);
    t += 41_000;
    vif.s.tic();
    expect(partie(vif.s).phase).toBe('rangement');
    t += 76_000;
    vif.s.tic();
    expect(partie(vif.s).phase).toBe('bilan');
    expect(vif.hote.vue.reste).toBeNull();
  });
  it('partir en pleine manche ; à un seul, la partie s’arrête ; un arrivant joue à la suivante', () => {
    const { s, tels } = lancer(3);
    const zed = new Tel(s).dire({ t: 'entrer', nom: 'Zed' });
    expect(zed.partie.moi).toBeNull();
    expect(zed.jouer({ t: 'envie', oui: true }).erreur).toBe('moteur');
    tels[2]!.dire({ t: 'partir' });
    expect(partie(s).manche.linge.some((v) => v.de === 3)).toBe(false);
    for (const x of tels.slice(0, 2)) x.ecrire();
    for (const x of tels.slice(0, 2)) x.jouer({ t: 'accord', oui: true });
    tels[0]!.dire({ t: 'commencer' });
    expect(zed.partie.moi).not.toBeNull();
    zed.dire({ t: 'partir' });
    tels[1]!.dire({ t: 'partir' });
    expect(partie(s).phase).toBe('fin');
  });
  it('un salon rangé puis réveillé reprend au même endroit', () => {
    const { s, tels } = etendre(lancer(4));
    const deux = new Salon('KZQB', { maintenant: () => t }, JSON.parse(JSON.stringify(s.serialiser())));
    const retour = new Tel(deux).dire({ t: 'entrer', jeton: tels[2]!.jeton });
    expect(retour.partie.fil).toEqual(tels[2]!.partie.fil);
  });
});

describe('les messages tordus', () => {
  it('rien d’illisible ne passe, et la partie ne bouge pas', () => {
    const { s, tels } = etendre(lancer(3));
    const avant = JSON.stringify(partie(s));
    const muet = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    for (const m of [null, 4, [], {}, { t: 'x' }, { t: 'jouer' }, { t: 'prendre', v: 'a' }, { t: 'prendre', v: 99 }, { t: 'jouer', action: { t: 'ecrire', v: 0, texte: 'x'.repeat(500) } }, { t: 'jouer', action: { t: 'deplacer', v: 1.5, avant: null } }, { t: 'jouer', action: { t: 'accord', oui: 'oui' } }, { t: 'jouer', action: { t: 'deplacer', v: 0 } }]) {
      tels[1]!.dire(m);
      expect(tels[1]!.erreur, JSON.stringify(m)).not.toBeNull();
    }
    expect(JSON.stringify(partie(s))).toBe(avant);
    expect(muet).not.toHaveBeenCalled();
    muet.mockRestore();
  });
  it('la garde : trop gros, trop vite, pas du JSON', () => {
    let h = 0;
    const g = new Garde(() => h);
    expect(g.examiner('x'.repeat(TAILLE_MESSAGE_MAX + 1))).toMatchObject({ ok: false, raison: 'taille' });
    expect(g.examiner('{')).toMatchObject({ ok: false, raison: 'json' });
    for (let i = 0; i < RAFALE_MAX; i++) g.examiner('{}');
    expect(g.examiner('{}')).toMatchObject({ ok: false, raison: 'debit' });
    h += 1000;
    expect(g.examiner('{}').ok).toBe(true);
  });
  it('les codes : quatre lettres, sans I ni O', () => {
    for (let i = 0; i < 200; i++) expect(genererCode()).toMatch(/^[A-HJ-NP-Z]{4}$/);
    expect(normaliserCode(' kz-qb ')).toBe('KZQB');
    expect(normaliserCode('KZQI')).toBeNull();
  });
});
