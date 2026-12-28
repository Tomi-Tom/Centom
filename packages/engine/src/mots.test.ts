import { describe, expect, it } from 'vitest';

import { ETAGERES, FAMILLES_SOURCES, IDS_SOURCES, SOURCES_DEPART, compterMots, compterThemes, estRayon, motsDuRayon, sujetsChoisis, tirerSujet } from './mots.js';
import { EXEMPLE_MAX, LINGE_MAX, MOTS_PAR_PAGE, OPTIONS_DEPART, ditUnNombre, relireOptions } from './index.js';

const ECRITS = FAMILLES_SOURCES.flatMap((f) => f.themes);

describe('les thèmes', () => {
  it('au moins 300 thèmes écrits, tous différents, avec leurs deux bouts', () => {
    expect(ECRITS.length).toBeGreaterThanOrEqual(300);
    expect(new Set(ECRITS.map((t) => `${t.titre}|${t.bas}|${t.haut}`)).size).toBe(ECRITS.length);
    expect(new Set(ECRITS.map((t) => t.id)).size).toBe(ECRITS.length);
    for (const t of ECRITS) {
      expect(t.titre && t.bas && t.haut && t.bas !== t.haut, t.id).toBeTruthy();
      expect([...t.titre].length, t.titre).toBeLessThanOrEqual(46);
      expect([...t.bas].length, t.bas).toBeLessThanOrEqual(36);
      expect([...t.haut].length, t.haut).toBeLessThanOrEqual(36);
      expect(/\d/.test(t.titre + t.bas + t.haut), t.titre).toBe(false);
    }
  });
  it('le piquant n’est pas coché au départ, et chaque famille tient une soirée', () => {
    expect(SOURCES_DEPART).not.toContain('f:piquant');
    for (const f of FAMILLES_SOURCES) expect(f.themes.length, f.nom).toBeGreaterThanOrEqual(19);
    expect(compterThemes([])).toBeGreaterThan(280);
  });
  it('chaque rayon cité existe et a des mots', () => {
    for (const t of ECRITS) for (const r of t.rayons) expect(estRayon(r) && motsDuRayon(r).length > 10, `${t.titre} : ${r}`).toBe(true);
    expect(ECRITS.filter((t) => t.rayons.length > 0).length).toBeGreaterThan(200);
  });
  it('chaque univers de la réserve donne des thèmes', () => {
    const l = ETAGERES.flatMap((e) => e.sources);
    expect(l.length).toBeGreaterThan(500);
    for (const s of l) expect(s.themes.length).toBeGreaterThanOrEqual(3);
  });
});

describe('les mots', () => {
  it('toute la réserve, sans chiffre, et assez courte pour un vêtement', () => {
    expect(compterMots()).toBeGreaterThan(30_000);
    for (const id of IDS_SOURCES) if (id.startsWith('u:')) for (const m of motsDuRayon(id.slice(2))) expect([...m].length <= EXEMPLE_MAX && !/\d/.test(m), m).toBe(true);
  });
  it('un nombre se reconnaît, en chiffres ou en lettres', () => {
    for (const t of ['42', 'environ 7', 'quarante-deux', 'Neuf sur dix', 'cent', '½ pomme']) expect(ditUnNombre(t), t).toBe(true);
    for (const t of ['Un mille-feuille', 'Un', 'Cent ans de sommeil', 'Sept nains', 'Une souris']) expect(ditUnNombre(t), t).toBe(false);
  });
});

describe('le tirage', () => {
  it('aucun thème ne revient tant qu’il en reste, dans les sujets cochés seulement', () => {
    const o = { ...OPTIONS_DEPART, sujets: ['f:petits', 'u:volcans-geologie'] };
    const sortis: string[] = [];
    const total = compterThemes(o.sujets);
    for (let i = 0; i < total; i++) {
      const { theme } = tirerSujet(o, sortis, i * 977 + 3);
      expect(sortis).not.toContain(theme.id);
      expect(/^(petits|u:volcans-geologie)\./.test(theme.id)).toBe(true);
      sortis.push(theme.id);
    }
    // Tout est sorti : on reprend au début.
    expect(sortis).toContain(tirerSujet(o, sortis, 5).theme.id);
  });
  it('avec les mots de la réserve, chaque thème a les siens, sans doublon entre les mains', () => {
    for (let g = 0; g < 200; g++) {
      const { theme, mains } = tirerSujet({ ...OPTIONS_DEPART, reponses: 'mots' }, [], g * 7919);
      expect(theme.hasard).toBeUndefined();
      expect(mains).toHaveLength(LINGE_MAX);
      const tous = mains.flat();
      expect(new Set(tous).size).toBe(tous.length);
      for (const m of mains) expect(m.length).toBeGreaterThanOrEqual(MOTS_PAR_PAGE - 1);
    }
  });
  it('un mot déjà joué ne revient pas', () => {
    const o = { ...OPTIONS_DEPART, reponses: 'mots' as const, sujets: ['u:felins'] };
    const joue = tirerSujet(o, [], 1).mains[0]![0]!;
    for (let g = 0; g < 50; g++) expect(tirerSujet(o, [joue], g).mains.flat()).not.toContain(joue);
  });
  it('des réglages inconnus reviennent au départ', () => {
    expect(relireOptions({ manches: 99, vies: -1, sujets: ['f:betes', 'f:rien', 4], temps: 'jamais' }, (id) => IDS_SOURCES.includes(id))).toEqual({ ...OPTIONS_DEPART, sujets: ['f:betes'] });
    expect(sujetsChoisis(['f:rien'])).toEqual(SOURCES_DEPART);
  });
});
