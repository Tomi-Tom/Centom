/** Un seul appareil : un nombre ne se voit que sous le doigt de la bonne personne. */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { OPTIONS_DEPART, attendus, type Options, type Partie } from '@centom/engine';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../App.js';
import { finesse, malentendu } from '../ecrans/Fin.js';
import { plusProche, tendre } from '../lib/tendre.js';

const partie = () => JSON.parse(localStorage.getItem('centom.partie')!) as Partie;
const nom = (p: Partie, id: number) => p.joueurs.find((j) => j.id === id)!.nom;
const prise = () => document.querySelector<HTMLElement>('.etiquette-prise')!;
const secret = () => document.querySelectorAll('.etiquette-dedans, .etiquette-nombre, .linge-dos').length;
const regler = (o: Partial<Options>) => localStorage.setItem('centom.options', JSON.stringify({ ...OPTIONS_DEPART, parPersonne: 1, ...o }));
const EXEMPLES = ['Un hamster', 'Une oie', 'Un requin', 'Un taureau', 'Un chaton', 'Un tigre'];

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  sessionStorage.setItem('centom.ecran', '"local"');
  localStorage.setItem('centom.convives', JSON.stringify([{ nom: 'Léa', tissu: 0 }, { nom: 'Karim', tissu: 1 }, { nom: 'Jeanne', tissu: 2 }]));
  regler({});
});

const commencer = async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Tendre le fil' }));
  await waitFor(() => expect(screen.getByRole('button', { name: /C’est moi/ })).toBeTruthy(), { timeout: 20_000 });
};
const lire = () => {
  fireEvent.pointerDown(prise(), { button: 0 });
  const n = Number(document.querySelector('.etiquette-nombre')!.textContent);
  fireEvent.pointerUp(window);
  return n;
};
const ecrire = (texte: string) => {
  fireEvent.change(document.querySelector('[name=exemple]')!, { target: { value: texte } });
  fireEvent.click(screen.getByRole('button', { name: 'Étendre mon linge' }));
};
const toutEcrire = () => {
  for (let i = 0; partie().phase === 'ecriture' && i < 6; i++) {
    fireEvent.click(screen.getByRole('button', { name: /C’est moi/ }));
    ecrire(EXEMPLES[i]!);
  }
};

describe('un seul appareil', () => {
  it('le nombre n’est dans la page que pendant qu’on maintient, et jamais celui d’un autre', async () => {
    await commencer();
    const lus: number[] = [];
    for (let i = 0; i < 3; i++) {
      const p = partie();
      const moi = attendus(p)[0]!;
      // L'écran de passage : rien de la personne d'avant, rien de celle qui arrive.
      expect(secret()).toBe(0);
      expect(prise()).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`C’est moi, ${nom(p, moi)}`) }));
      expect(secret()).toBe(0);
      const n = lire();
      expect(n).toBe(p.manche.linge.find((l) => l.de === moi)!.nombre);
      expect(secret()).toBe(0);
      lus.push(n);
      ecrire(EXEMPLES[i]!);
    }
    expect(new Set(lus).size).toBe(3);
    expect(partie().phase).toBe('rangement');
    // Tout le linge est là, face visible seulement.
    expect(document.querySelectorAll('.place')).toHaveLength(3);
    expect(secret()).toBe(0);
  }, 30_000);

  it.each(['blur', 'resize', 'orientationchange', 'pagehide'])('l’étiquette se referme sur « %s »', async (evt) => {
    await commencer();
    fireEvent.click(screen.getByRole('button', { name: /C’est moi/ }));
    fireEvent.pointerDown(prise(), { button: 0 });
    expect(secret()).toBeGreaterThan(0);
    act(() => void window.dispatchEvent(new Event(evt)));
    expect(secret()).toBe(0);
  }, 30_000);

  it('page rechargée pendant la lecture : la partie revient, à l’écran de passage', async () => {
    await commencer();
    fireEvent.click(screen.getByRole('button', { name: /C’est moi/ }));
    fireEvent.pointerDown(prise(), { button: 0 });
    const avant = partie();
    cleanup();
    render(<App />);
    expect(secret()).toBe(0);
    expect(screen.getByRole('button', { name: /C’est moi/ })).toBeTruthy();
    expect(partie().manche.linge).toEqual(avant.manche.linge);
  }, 30_000);

  it('un chiffre ou un nombre écrit en lettres est refusé', async () => {
    await commencer();
    fireEvent.click(screen.getByRole('button', { name: /C’est moi/ }));
    for (const x of ['8 chats', 'quarante-deux']) {
      ecrire(x);
      expect(screen.getByRole('alert')).toHaveTextContent('Pas de chiffre');
    }
    ecrire('Un hamster');
    expect(partie().manche.linge.filter((l) => l.texte)).toHaveLength(1);
  }, 30_000);

  it('on range aux flèches et en touchant une place ; bien rangé, aucune pince ne saute', async () => {
    await commencer();
    toutEcrire();
    const linge = (v: number) => document.querySelector<HTMLElement>(`[data-linge="${v}"]`)!;
    const bon = [...partie().manche.linge].sort((a, b) => a.nombre - b.nombre).map((l) => l.id);
    // Toucher un vêtement puis une place.
    fireEvent.click(linge(bon[0]!));
    const premier = partie().manche.fil[0]!;
    if (premier !== bon[0]) fireEvent.click(linge(premier));
    else fireEvent.click(linge(bon[0]!));
    expect(partie().manche.fil[0]).toBe(bon[0]);
    // Les flèches du clavier pour le dernier.
    fireEvent.click(linge(bon[2]!));
    for (let i = 0; i < 2 && partie().manche.fil[2] !== bon[2]; i++) fireEvent.keyDown(linge(bon[2]!), { key: 'ArrowRight' });
    fireEvent.click(linge(bon[2]!));
    expect(partie().manche.fil).toEqual(bon);
    const vies = partie().vies;
    // Le doigt vient de poser un linge : le bouton ne répond pas tout de suite.
    const daccord = screen.getByRole('button', { name: /On est tous d’accord/ });
    fireEvent.click(daccord);
    expect(partie().phase).toBe('rangement');
    await waitFor(() => expect(daccord).not.toHaveAttribute('data-frais'));
    fireEvent.click(daccord);
    expect(partie().phase).toBe('bilan');
    expect(partie().vies).toBe(vies);
    await waitFor(() => expect(document.querySelectorAll('.linge[data-retourne]')).toHaveLength(3), { timeout: 15_000 });
    await waitFor(() => expect(document.querySelector('.consigne')).toHaveTextContent('Fil parfait'), { timeout: 5000 });
  }, 40_000);

  it('avec les mots de la réserve : cinq mots, rien à taper', async () => {
    regler({ reponses: 'mots' });
    await commencer();
    fireEvent.click(screen.getByRole('button', { name: /C’est moi/ }));
    expect(document.querySelector('[name=exemple]')).toBeNull();
    const mots = [...document.querySelectorAll('.mot:not(.autres)')].map((e) => e.textContent!);
    expect(new Set(mots).size).toBe(5);
    fireEvent.click(screen.getByRole('button', { name: mots[2]! }));
    fireEvent.click(screen.getByRole('button', { name: 'Étendre mon linge' }));
    expect(partie().manche.linge.map((l) => l.texte)).toContain(mots[2]);
  }, 30_000);

  it('un autre thème garde les nombres', async () => {
    await commencer();
    const avant = partie().manche;
    fireEvent.click(screen.getByRole('button', { name: 'Autre thème' }));
    await waitFor(() => expect(partie().manche.theme.id).not.toBe(avant.theme.id));
    expect(partie().manche.linge.map((l) => l.nombre)).toEqual(avant.linge.map((l) => l.nombre));
  }, 30_000);

  it('le temps écoulé passe au suivant avec un linge sans exemple', async () => {
    regler({ temps: 'vif' });
    await commencer();
    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole('button', { name: /C’est moi/ }));
      const moi = attendus(partie())[0];
      act(() => void vi.advanceTimersByTime(41_000));
      expect(attendus(partie())[0]).not.toBe(moi);
    } finally {
      vi.useRealTimers();
    }
  }, 30_000);
});

describe('tendre le fil', () => {
  const TAILLES = [[366, 520, 'poche'], [296, 330, 'poche'], [800, 220, 'couche'], [900, 420, 'table'], [1900, 900, 'table']] as const;
  it('le linge tient toujours dans la scène, sans se chevaucher', () => {
    for (const [W, H, f] of TAILLES)
      for (let n = 2; n <= 12; n++) {
        const { places } = tendre(n, W, H, f);
        expect(places).toHaveLength(n);
        for (const [i, a] of places.entries()) {
          expect(a.x, `${n} sur ${W}x${H}`).toBeGreaterThanOrEqual(0);
          expect(a.x + a.w).toBeLessThanOrEqual(W);
          expect(a.y + a.h, `${n} sur ${W}x${H}`).toBeLessThanOrEqual(H + 1);
          expect(a.h).toBeGreaterThanOrEqual(44);
          expect(a.w).toBeGreaterThanOrEqual(44);
          expect(plusProche(places, a.x + a.w / 2, a.y + a.h / 2)).toBe(i);
          for (const b of places.slice(i + 1)) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
        }
      }
  });
});

it('la fin trouve le plus beau malentendu et le rangement au millimètre', () => {
  const theme = { id: 'x', titre: 'T', bas: 'b', haut: 'h' } as never;
  const h = [
    { manche: 1, theme, fil: [{ v: 0, de: 0, texte: 'a', nombre: 10, faute: false }, { v: 1, de: 1, texte: 'b', nombre: 12, faute: false }, { v: 2, de: 2, texte: 'c', nombre: 5, faute: true }] },
  ] as never;
  expect(malentendu(h)).toMatchObject({ i: 2, ecart: 2 });
  expect(finesse(h)!.map((x) => x.nombre)).toEqual([10, 12]);
});
