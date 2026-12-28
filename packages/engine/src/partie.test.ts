import { describe, expect, it } from 'vitest';

import {
  DUREES,
  ErreurCentom,
  Hasard,
  JOUEURS_MAX,
  LINGE_MAX,
  OPTIONS_DEPART,
  attendus,
  changerSujet,
  derniere,
  forcer,
  jouer,
  juger,
  mancheSuivante,
  nouvellePartie,
  peutChanger,
  placer,
  programme,
  quitter,
  terminer,
  tirerNombres,
  veutChanger,
  viesDepart,
  vuePour,
  type Options,
  type Partie,
  type Sujet,
} from './index.js';

const NOMS = ['Léa', 'Karim', 'Jeanne', 'Marius', 'Inès', 'Théo', 'Nadia', 'Paul', 'Zoé', 'Hugo'];
const MOTS = 'chat oie loup ours paon rat cerf lama puma lynx orque morse'.split(' ');
const sujet = (id = 'betes.0'): Sujet => ({
  theme: { id, titre: 'Animaux', bas: 'inoffensif', haut: 'dangereux' },
  mains: Array.from({ length: LINGE_MAX }, (_, i) => ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((l) => `${MOTS[i]} ${l}`)),
});
const table = (n: number, o: Partial<Options> = {}, graine = 7): Partie =>
  nouvellePartie(NOMS.slice(0, n).map((nom, i) => ({ id: i + 1, nom, tissu: i })), { ...OPTIONS_DEPART, ...o }, sujet(), graine);
const nombre = (p: Partie, v: number) => p.manche.linge.find((x) => x.id === v)!.nombre;
/** La place où le ligne en attente devrait aller, si on connaît les nombres. */
const bienPlacer = (p: Partie, c: number): number | null => p.manche.fil.find((x) => nombre(p, x) > nombre(p, c)) ?? null;
/** Chaque votant applique son avis ; en cas de désaccord, le premier l'emporte. */
const voter = (p: Partie, avis: (p: Partie, c: number) => number | null = bienPlacer): Partie => {
  const c = p.manche.tour[0]!;
  for (const id of attendus(p)) p = jouer(p, id, { t: 'voter', avant: avis(p, c) });
  return p;
};
/** Tout le monde propose à son tour, et chaque proposition est votée. */
const toutJouer = (p: Partie, avis: (p: Partie, c: number) => number | null = bienPlacer): Partie => {
  while (p.phase === 'ecriture') {
    const v = p.manche.tour[0]!;
    p = jouer(p, p.manche.linge.find((x) => x.id === v)!.de, { t: 'ecrire', v, texte: MOTS[v]! });
    if (p.phase === 'vote') p = voter(p, avis);
  }
  return p;
};

describe('les nombres', () => {
  it('tous différents, dans les bornes, de plus en plus serrés', () => {
    const h = new Hasard(3);
    for (const tirage of ['etale', 'libre', 'serre'] as const)
      for (let k = 2; k <= LINGE_MAX; k++)
        for (let i = 0; i < 60; i++) {
          const { nombres, bornes } = tirerNombres(h, k, tirage);
          expect(new Set(nombres).size).toBe(k);
          expect(nombres[0]).toBeGreaterThanOrEqual(bornes[0]);
          expect(nombres.at(-1)).toBeLessThanOrEqual(bornes[1]);
          expect(bornes[0]).toBeGreaterThanOrEqual(1);
          expect(bornes[1]).toBeLessThanOrEqual(100);
          expect(bornes[1] - bornes[0]).toBe(tirage === 'serre' ? Math.max(45, k * 4) - 1 : 99);
        }
  });
  it('le programme se corse sans jamais dépasser le fil', () => {
    for (let n = 2; n <= JOUEURS_MAX; n++)
      for (const manches of [1, 3, 5, 7])
        for (const parPersonne of [0, 1, 4]) {
          const o = { ...OPTIONS_DEPART, manches, parPersonne };
          const l = Array.from({ length: manches }, (_, i) => programme(o, n, i + 1));
          for (const x of l) expect(n * x.chacun).toBeLessThanOrEqual(LINGE_MAX);
          if (manches > 1) expect([l[0]!.tirage, l.at(-1)!.tirage]).toEqual(['etale', 'serre']);
          expect(l.at(-1)!.chacun).toBeGreaterThanOrEqual(l[0]!.chacun);
          expect(viesDepart(o, n)).toBeGreaterThanOrEqual(2);
        }
    expect(programme(OPTIONS_DEPART, 2, 1).chacun).toBe(3);
    expect(programme(OPTIONS_DEPART, 6, 3)).toEqual({ chacun: 2, tirage: 'serre' });
    expect(programme({ ...OPTIONS_DEPART, corse: false }, 6, 3)).toEqual({ chacun: 1, tirage: 'libre' });
  });
});

describe('les fautes', () => {
  it('un vêtement très mal placé ne coûte qu’une pince, là où on s’en aperçoit', () => {
    expect(juger([1, 2, 3])).toEqual([]);
    expect(juger([80, 12, 25, 40])).toEqual([{ i: 0, rang: 1 }]);
    expect(juger([12, 25, 40, 3])).toEqual([{ i: 3, rang: 3 }]);
    expect(juger([30, 20])).toEqual([{ i: 1, rang: 1 }]);
    expect(juger([5, 4, 3, 2, 1])).toHaveLength(4);
    expect(juger([])).toEqual([]);
  });
  it('ce qui reste est toujours en ordre, et la faute se voit sur du linge déjà retourné', () => {
    const h = new Hasard(11);
    for (let k = 0; k < 400; k++) {
      const l = h.melanger(Array.from({ length: 2 + h.entier(11) }, (_, i) => i * 7 + 1));
      const f = juger(l);
      const reste = l.filter((_, i) => !f.some((x) => x.i === i));
      expect([...reste].sort((a, b) => a - b)).toEqual(reste);
      for (const { i, rang } of f) {
        expect(rang).toBeGreaterThanOrEqual(i);
        const autres = l.slice(0, rang + 1);
        expect(autres.some((x, j) => j !== i && (j < i ? x > l[i]! : x < l[i]!))).toBe(true);
      }
    }
  });
});

describe('une manche', () => {
  it('chacun propose à son tour, la table vote la place, on retourne', () => {
    let p = table(5);
    expect(p.phase).toBe('ecriture');
    expect(attendus(p)).toEqual([p.manche.linge.find((x) => x.id === p.manche.tour[0])!.de]);
    p = toutJouer(p);
    expect(p.phase).toBe('bilan');
    expect([...p.manche.fil].sort()).toEqual(p.manche.linge.map((v) => v.id));
    expect(p.manche.bilan).toMatchObject({ fautes: [], perdues: 0, regagnee: false });
    expect(p.histoire[0]!.fil.map((v) => v.nombre)).toEqual([...p.histoire[0]!.fil.map((v) => v.nombre)].sort((a, b) => a - b));
  });
  it('le vote se fait en direct : le proposant ne vote pas, la majorité gagne, le premier avis départage', () => {
    let p = table(4, { parPersonne: 1 });
    // Le premier linge n'a qu'une place possible : pas de vote.
    p = jouer(p, 1, { t: 'ecrire', v: p.manche.tour[0]!, texte: 'Chat' });
    expect(p.phase).toBe('ecriture');
    // Le second se fait voter ; le proposant (2) n'a pas le droit de voter.
    const v2 = p.manche.tour[0]!;
    p = jouer(p, 2, { t: 'ecrire', v: v2, texte: 'Oie' });
    expect(p.phase).toBe('vote');
    expect(attendus(p)).toEqual([1, 3, 4]);
    expect(() => jouer(p, 2, { t: 'voter', avant: null })).toThrow(ErreurCentom);
    expect(() => jouer(p, 1, { t: 'voter', avant: 99 })).toThrow(ErreurCentom);
    expect(() => jouer(p, 1, { t: 'ecrire', v: p.manche.tour[1]!, texte: 'Loup' })).toThrow(ErreurCentom);
    // On peut changer d'avis tant que le vote n'est pas clos.
    p = jouer(p, 1, { t: 'voter', avant: null });
    expect(p.manche.votes).toEqual([{ id: 1, avant: null }]);
    // Deux voix pour la même place : elle gagne, le dernier vote ne compte plus.
    const bonne = bienPlacer(p, v2);
    p = jouer(p, 3, { t: 'voter', avant: bonne });
    p = jouer(p, 4, { t: 'voter', avant: null });
    expect(p.phase).toBe('ecriture');
    expect(p.manche.fil.at(-1)).toBe(v2);
    // Égalité : le premier avis gagne, le fil suit.
    const v3 = p.manche.tour[0]!;
    p = jouer(p, 3, { t: 'ecrire', v: v3, texte: 'Loup' });
    p = jouer(p, 1, { t: 'voter', avant: null });
    p = jouer(p, 2, { t: 'voter', avant: p.manche.fil[0]! });
    p = jouer(p, 4, { t: 'voter', avant: p.manche.fil[1]! });
    expect(p.manche.fil.at(-1)).toBe(v3);
  });
  it('les pinces : une par faute, un fil parfait en rend une, à zéro c’est fini', () => {
    let p = toutJouer(table(4, { parPersonne: 1, vies: 3, corse: false }), () => null);
    expect(p.manche.bilan!.fautes.length).toBeGreaterThan(0);
    expect(p.vies).toBe(3 - p.manche.bilan!.perdues);
    p = toutJouer(mancheSuivante(p, sujet('b')));
    expect([p.vies, p.manche.bilan!.regagnee]).toEqual([Math.min(3, p.vies + 1), true]);
    p = toutJouer(mancheSuivante(p, sujet('c')), (q, c) => q.manche.fil[0] ?? null);
    expect(p.manche.bilan!.fautes.length).toBeGreaterThan(0);
    expect([p.vies <= 0, derniere(p)]).toEqual([p.vies <= 0, true]);
    expect(() => mancheSuivante(p, sujet())).toThrow(ErreurCentom);
    expect(terminer(p).phase).toBe('fin');
  });
  it('refuse les chiffres, le vide, le linge des autres, et ce qui vient trop tôt', () => {
    const p = table(3, { parPersonne: 1 });
    const v = p.manche.linge.find((x) => x.de === 1)!.id;
    for (const texte of ['42', 'quarante deux', '  ']) expect(() => jouer(p, 1, { t: 'ecrire', v, texte })).toThrow(ErreurCentom);
    expect(() => jouer(p, 2, { t: 'ecrire', v, texte: 'Chat' })).toThrow('Ce n’est pas ton linge.');
    expect(() => jouer(p, 1, { t: 'voter', avant: null })).toThrow(ErreurCentom);
    expect(() => jouer(p, 9, { t: 'voter', avant: null })).toThrow(ErreurCentom);
    // Tant que les autres n'ont pas voté, le mot est déjà sur le fil et se voit.
    const p2 = jouer(p, 1, { t: 'ecrire', v, texte: 'Chat' });
    expect(p2.phase).toBe('ecriture');
    expect(vuePour(p2, 2).linge.find((x) => x.id === v)!.texte).toBe('Chat');
  });
  it('avec les mots de la réserve, on ne joue que ceux de sa main, et on peut en voir d’autres', () => {
    let p = table(3, { reponses: 'mots', parPersonne: 1 });
    const v = p.manche.linge.find((x) => x.de === 1)!;
    expect(() => jouer(p, 1, { t: 'ecrire', v: v.id, texte: 'Dragon' })).toThrow('Choisis un des mots proposés.');
    const avant = vuePour(p, 1).moi!.linge[0]!.mots;
    p = jouer(p, 1, { t: 'autres', v: v.id });
    expect(vuePour(p, 1).moi!.linge[0]!.mots).not.toEqual(avant);
    p = jouer(jouer(p, 1, { t: 'autres', v: v.id }), 1, { t: 'ecrire', v: v.id, texte: v.mots[0]! });
    expect(attendus(p)).toEqual([2]);
  });
  it('la table sait qui a lu son nombre, jamais lequel', () => {
    const p = jouer(jouer(table(3), 2, { t: 'lire' }), 2, { t: 'lire' });
    expect(vuePour(p, 1).lus).toEqual([2]);
    expect(vuePour(p, 1).linge.every((v) => v.nombre === null)).toBe(true);
  });
  it('on change de thème si la moitié de la table le veut, avant d’étendre', () => {
    let p = table(5);
    p = jouer(p, 1, { t: 'envie', oui: true });
    p = jouer(p, 2, { t: 'envie', oui: true });
    expect(veutChanger(p)).toBe(false);
    p = jouer(p, 3, { t: 'envie', oui: true });
    expect(veutChanger(p)).toBe(true);
    const nombres = p.manche.linge.map((v) => v.nombre);
    p = changerSujet(p, sujet('autre'));
    expect([p.manche.theme.id, p.manche.envies, p.manche.linge.map((v) => v.nombre)]).toEqual(['autre', [], nombres]);
    p = toutJouer(p);
    expect(peutChanger(p)).toBe(false);
    expect(() => changerSujet(p, sujet())).toThrow(ErreurCentom);
  });
});

describe('le temps, les absents, les départs', () => {
  it('temps écoulé : le linge reste blanc ; absent : il est retiré ; vote en attente : au bout du fil', () => {
    let p = table(4, { parPersonne: 1 });
    p = forcer(p, 1);
    p = forcer(p, 2, true);
    expect(p.manche.linge).toHaveLength(3);
    for (const id of [3, 4]) {
      const v = p.manche.tour[0]!;
      p = jouer(p, id, { t: 'ecrire', v, texte: 'Chat' });
      if (p.phase === 'vote') for (const x of attendus(p)) p = forcer(p, x);
    }
    expect(p.manche.linge.find((v) => v.de === 1)!.texte).toBe('');
    for (let garde = 0; p.phase !== 'bilan' && garde < 20; garde++) p = forcer(p, attendus(p)[0]!);
    expect(p.phase).toBe('bilan');
    expect(DUREES.vif.vote).toBeGreaterThan(20);
  });
  it('à son tour, un absent ne bloque pas le fil', () => {
    let p = table(3, { parPersonne: 1 });
    p = jouer(p, 1, { t: 'ecrire', v: p.manche.tour[0]!, texte: 'Chat' });
    const v = p.manche.tour[0]!;
    p = jouer(p, 2, { t: 'ecrire', v, texte: 'Oie' });
    for (const id of attendus(p)) p = forcer(p, id);
    expect([p.phase, attendus(p)]).toEqual(['ecriture', [3]]);
    p = forcer(p, 3, true);
    expect([p.phase, p.manche.fil.length]).toEqual(['bilan', 2]);
  });
  it('quelqu’un s’en va avec son linge, à chaque étape', () => {
    for (let etapes = 0; etapes < 14; etapes++) {
      let p = table(4, { parPersonne: 1 });
      for (let i = 0; i < etapes && p.phase !== 'bilan'; i++) {
        const de = attendus(p)[0]!;
        if (p.phase === 'ecriture') p = jouer(p, de, { t: 'ecrire', v: p.manche.tour[0]!, texte: MOTS[i]! });
        else p = voter(p, () => null);
      }
      const etendu = p.manche.fil.length > 0;
      p = quitter(p, 2);
      if (p.phase !== 'bilan') expect(p.manche.linge.some((v) => v.de === 2)).toBe(false);
      for (let garde = 0; p.phase !== 'bilan' && garde < 20; garde++) p = forcer(p, attendus(p)[0]!);
      expect([p.phase, etendu]).toEqual(['bilan', etendu]);
      p = mancheSuivante(p, sujet('x'), [{ id: 9, nom: 'Zed', tissu: 7 }]);
      expect(p.joueurs.map((j) => j.id)).toEqual([1, 3, 4, 9]);
      p = quitter(quitter(quitter(p, 1), 3), 4);
      expect(p.phase).toBe('fin');
    }
  });
});

describe('les secrets', () => {
  it('avant le bilan, une vue ne contient que mes nombres, mes mots, et aucun exemple pas encore étendu', () => {
    let p = table(4);
    const voir = () => {
      for (const id of [1, 2, 3, 4, null]) {
        const v = vuePour(p, id);
        for (const x of v.linge) expect(x.nombre).toBeNull();
        for (const x of v.linge) if (!v.fil.includes(x.id)) expect(x.texte).toBeNull();
        const brut = JSON.stringify(v);
        for (const x of p.manche.linge) if (x.de !== id) for (const m of x.mots) expect(brut.includes(m)).toBe(false);
        expect(v.moi?.linge.every((x) => p.manche.linge.find((y) => y.id === x.id)!.de === id) ?? id === null).toBe(true);
        expect(brut.includes('"rng"') || brut.includes('"sortis"')).toBe(false);
        // Les places votées restent secrètes : on voit qui a voté, pas quoi.
        expect(brut.includes('"avant"')).toBe(false);
      }
    };
    while (p.phase !== 'bilan') {
      voir();
      const de = attendus(p)[0]!;
      if (p.phase === 'ecriture') p = jouer(p, de, { t: 'ecrire', v: p.manche.tour[0]!, texte: 'Zut' });
      else p = voter(p, () => null);
    }
    expect(vuePour(p, 1).linge.every((x) => x.nombre !== null)).toBe(true);
  });
  it('refuse les tables impossibles', () => {
    expect(() => table(1)).toThrow(ErreurCentom);
    expect(() => nouvellePartie([{ id: 1, nom: 'Léa', tissu: 0 }, { id: 2, nom: 'lea', tissu: 1 }], OPTIONS_DEPART, sujet(), 1)).toThrow('change un des deux');
    expect(placer([1, 2, 3], 3, 1)).toEqual([3, 1, 2]);
    expect(placer([1, 2, 3], 1, null)).toEqual([2, 3, 1]);
    expect(placer([1, 2, 3], 2, 2)).toEqual([1, 2, 3]);
  });
});
