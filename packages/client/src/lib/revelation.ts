/**
 * La fin de manche, en scène : on retourne le linge un par un, de gauche à droite ; à chaque
 * faute une pince saute ; puis le linge se remet dans le bon ordre.
 */
import type { VuePartie } from '@centom/engine';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { mouvementReduit, vibrer } from './ecran.js';
import { sons } from './sons.js';

export interface Scene {
  /** Combien de vêtements retournés, dans l'ordre du fil. */
  vus: number;
  tombes: readonly number[];
  /** Le linge a repris le bon ordre. */
  rangee: boolean;
  fini: boolean;
}
interface Pas {
  scene: Scene;
  /** L'attente avant ce pas. */
  apres: number;
  bruit?: () => void;
}
const DEBUT: Scene = { vus: 0, tombes: [], rangee: false, fini: false };

export function decouper(v: VuePartie): Pas[] {
  const b = v.bilan;
  if (!b) return [];
  const nombre = (id: number) => v.linge.find((l) => l.id === id)?.nombre ?? 0;
  const pas: Pas[] = [];
  const cadence = Math.max(640, Math.min(1150, 8600 / Math.max(1, v.fil.length)));
  let tombes: number[] = [];
  let attente = 1000;
  v.fil.forEach((id, i) => {
    pas.push({ scene: { vus: i + 1, tombes, rangee: false, fini: false }, apres: attente, bruit: () => sons.retourner(nombre(id)) });
    attente = cadence;
    for (const f of b.fautes.filter((x) => x.rang === i)) {
      tombes = [...tombes, f.v];
      pas.push({
        scene: { vus: i + 1, tombes, rangee: false, fini: false },
        apres: 520,
        bruit: () => {
          sons.saute();
          vibrer([40, 30, 90]);
        },
      });
      attente = 1250;
    }
  });
  const vus = v.fil.length;
  if (b.fautes.length > 0) pas.push({ scene: { vus, tombes, rangee: true, fini: false }, apres: 1300, bruit: () => sons.etendre() });
  pas.push({ scene: { vus, tombes, rangee: b.fautes.length > 0, fini: true }, apres: b.fautes.length > 0 ? 800 : 650, bruit: () => (b.fautes.length === 0 ? sons.vent() : v.vies === 0 ? sons.perdu() : undefined) });
  return pas;
}

export function useRevelation(v: VuePartie): Scene & { avancer: () => void } {
  const cle = v.bilan ? `${v.manche}` : '';
  const pas = useMemo(() => decouper(v), [cle]);
  // Page ouverte alors que tout est déjà retourné : on ne rejoue pas la scène.
  const [ou, setOu] = useState({ cle, n: pas.length });
  const n = ou.cle === cle ? ou.n : 0;
  const avancer = useCallback(() => setOu((o) => ({ cle, n: Math.min(pas.length, (o.cle === cle ? o.n : 0) + 1) })), [cle, pas]);
  useEffect(() => {
    if (!cle || n >= pas.length) return;
    const suivant = pas[n]!;
    const t = window.setTimeout(avancer, mouvementReduit() ? Math.min(420, suivant.apres) : suivant.apres);
    return () => window.clearTimeout(t);
  }, [cle, n, pas, avancer]);
  const entendu = useRef(n);
  useEffect(() => {
    if (cle && n > 0 && entendu.current !== n) pas[n - 1]?.bruit?.();
    entendu.current = n;
  }, [n, cle]);
  return { ...(n === 0 ? DEBUT : (pas[n - 1]?.scene ?? DEBUT)), avancer };
}
