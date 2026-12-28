/** Chacun le sien : le fil qui se rouvre, et une page branchée sur un vrai salon. */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { OPTIONS_DEPART } from '@centom/engine';
import type { MessageServeur } from '@centom/server/protocole';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CanalSalon, type EtatCanal } from '../en-ligne/canal.js';
import { EnLigne } from '../en-ligne/EnLigne.js';
import { lirePlace } from '../en-ligne/memoire.js';
import { FauxWS, brancher, dernier } from './faux-salon.js';

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  FauxWS.tous = [];
  FauxWS.surOuverture = null;
  vi.stubGlobal('WebSocket', FauxWS);
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('le fil', () => {
  const ouvrir = (demande: ConstructorParameters<typeof CanalSalon>[1]) => {
    const vu: { etat: EtatCanal | null } = { etat: null };
    return { canal: new CanalSalon('ws://salon/ws', demande, (e) => (vu.etat = e)), vu };
  };

  it('ouvre une partie, garde la place, et revient avec le jeton après une coupure', () => {
    const { canal } = ouvrir({ creer: true, nom: 'Léa' });
    expect(dernier().url).toBe('ws://salon/ws?creer=1');
    dernier().ouvrir();
    expect(dernier().envoyes[0]).toMatchObject({ t: 'entrer', nom: 'Léa' });
    dernier().recevoir({ t: 'bienvenue', code: 'KZQB', jeton: 'secret' });
    expect(lirePlace()).toEqual({ code: 'KZQB', jeton: 'secret' });
    dernier().close();
    vi.advanceTimersByTime(600);
    expect(dernier().url).toBe('ws://salon/ws?code=KZQB');
    dernier().ouvrir();
    expect(dernier().envoyes[0]).toMatchObject({ t: 'entrer', jeton: 'secret' });
    canal.arreter();
  });

  it('une ligne morte qui se croit ouverte est rouverte', () => {
    const { canal } = ouvrir({ creer: true, nom: 'Léa' });
    dernier().ouvrir();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(dernier().envoyes.at(-1)).toEqual({ t: 'ping' });
    vi.advanceTimersByTime(7000);
    expect(FauxWS.tous).toHaveLength(2);
    canal.arreter();
  });

  it('une partie inconnue arrête les tentatives et oublie la place', () => {
    localStorage.setItem('centom.salon', JSON.stringify({ code: 'ZZZZ', jeton: 'x' }));
    const { vu } = ouvrir({ creer: false, code: 'ZZZZ', jeton: 'x' });
    dernier().ouvrir();
    dernier().recevoir({ t: 'erreur', code: 'salon-inconnu', message: 'Aucune partie.' });
    vi.advanceTimersByTime(20_000);
    expect(FauxWS.tous).toHaveLength(1);
    expect(vu.etat?.fin?.message).toBe('Aucune partie.');
    expect(lirePlace()).toBeNull();
  });
});

describe('une page sur un vrai salon', () => {
  const passer = (ms = 100) => act(() => vi.advanceTimersByTimeAsync(ms));

  const ouvrir = async () => {
    localStorage.setItem('centom.options', JSON.stringify({ ...OPTIONS_DEPART, parPersonne: 1 }));
    const salon = brancher();
    const autres = ['Karim', 'Jeanne'].map((nom, i) => ({ nom, cx: `autre${i}`, recus: [] as MessageServeur[] }));
    render(<EnLigne entree={{ nom: 'Léa', code: null }} surAccueil={() => undefined} surLocal={() => undefined} adresse="ws://salon/ws" />);
    await passer();
    for (const a of autres) {
      salon.connecter(a.cx, (m) => a.recus.push(structuredClone(m)));
      act(() => salon.recevoir(a.cx, { t: 'entrer', nom: a.nom }));
    }
    await passer();
    expect(document.body.textContent).toContain('Karim');
    // Les thèmes et les mots arrivent à la demande : le salon peut prendre un moment.
    fireEvent.click(screen.getByRole('button', { name: 'Tendre le fil' }));
    await passer();
    return { salon, autres };
  };
  const vue = (l: MessageServeur[]) => l.filter((m) => m.t === 'etat').at(-1)!.vue.partie!;
  const miens = () => dernier().recus.map((m) => JSON.parse(m) as MessageServeur);

  it('je ne reçois que mon nombre, et il n’est lisible que sous le doigt', async () => {
    const { autres } = await ouvrir();
    const tous = [vue(miens()), ...autres.map((a) => vue(a.recus))];
    for (const v of tous) {
      expect(v.linge.every((l) => l.nombre === null)).toBe(true);
      expect(v.moi!.linge).toHaveLength(1);
    }
    expect(new Set(tous.map((v) => v.moi!.linge[0]!.nombre)).size).toBe(3);
    expect(document.querySelectorAll('.etiquette-dedans, .etiquette-nombre')).toHaveLength(0);
    fireEvent.pointerDown(document.querySelector('.etiquette-prise')!, { button: 0 });
    expect(document.querySelector('.etiquette-nombre')!.textContent).toBe(String(tous[0]!.moi!.linge[0]!.nombre));
    fireEvent.pointerUp(window);
    expect(document.querySelectorAll('.etiquette-dedans, .etiquette-nombre')).toHaveLength(0);
    // Rien de secret n'est rangé dans l'appareil.
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/nombre/);
  }, 30_000);

  it('un linge en attente se voit, se vise, et sa place se vote', async () => {
    const { salon, autres } = await ouvrir();
    fireEvent.change(document.querySelector('[name=exemple]')!, { target: { value: 'Un hamster' } });
    fireEvent.click(screen.getByRole('button', { name: 'Étendre mon linge' }));
    await passer();
    // Karim écrit : son linge attend au bout du fil, Léa et Jeanne votent sa place.
    const kv = vue(autres[0]!.recus);
    act(() => salon.recevoir('autre0', { t: 'jouer', action: { t: 'ecrire', v: kv.moi!.linge[0]!.id, texte: 'Une oie' } }));
    await passer();
    expect(vue(miens()).phase).toBe('vote');
    const v = vue(miens()).fil[1]!;
    act(() => salon.recevoir('autre0', { t: 'prendre', v }));
    await passer();
    const linge = document.querySelector<HTMLElement>(`[data-linge="${v}"]`)!;
    expect(linge).toHaveAttribute('data-tenu');
    expect(linge).toHaveTextContent('Karim');
    // Léa vote « au bout », Jeanne aussi : le linge de Karim reste là, et on passe à son tour.
    fireEvent.click(screen.getByRole('button', { name: 'Le laisser au bout' }));
    act(() => salon.recevoir('autre1', { t: 'jouer', action: { t: 'voter', avant: null } }));
    await passer();
    expect(vue(miens()).phase).toBe('ecriture');
    expect(vue(miens()).fil[1]).toBe(v);
  }, 30_000);
});
