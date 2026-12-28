/**
 * Le fil : tout le linge, et le geste du jeu, ranger. Trois façons de déplacer un vêtement :
 * le glisser, le toucher puis toucher sa place, ou les flèches. Dans les trois cas le linge
 * voisin s'écarte tout de suite : on voit l'ordre avant de lâcher.
 */
import type { LingeVu } from '@centom/engine';
import type { Tenue } from '@centom/server/protocole';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as PointeurReact } from 'react';

import { useTaille, vibrer, type Forme } from '../lib/ecran.js';
import { sons } from '../lib/sons.js';
import { plusProche, tendre } from '../lib/tendre.js';
import { typo } from '../lib/textes.js';
import { Echantillon } from './Echantillon.js';
import { Linge } from './Linge.js';

/** En dessous, c'est un appui, pas un glissé. */
const SEUIL = 7;

export interface FilProps {
  linge: readonly LingeVu[];
  /** L'ordre à montrer, déplacement en cours compris. */
  ordre: readonly number[];
  forme: Forme;
  nomDe: (id: number) => string;
  tissuDe: (id: number) => number;
  /** Peut-on déplacer celui-ci ? */
  mobile: (v: number) => boolean;
  /** Celui que j'ai en main, glissé ou choisi. */
  main: number | null;
  /** Ceux que les autres tiennent. */
  tenues?: readonly Tenue[];
  /** `glisse` : au doigt ou à la souris ; sinon, choisi d'un appui. Rend faux si c'est impossible. */
  surPrendre: (v: number, glisse: boolean) => boolean;
  surDeplacer: (v: number, avant: number | null) => void;
  surLacher: () => void;
  retournes?: ReadonlySet<number>;
  tombes?: ReadonlySet<number>;
  /** Le vent passe dans tout le linge. */
  vent?: boolean;
  legende: string;
}

export function Fil(p: FilProps) {
  const { linge, ordre, forme, main, mobile, surPrendre, surDeplacer, surLacher } = p;
  const [boite, W, H] = useTaille<HTMLDivElement>();
  // Le linge que quelqu'un étend à son tour n'ajoute pas un fil à chaque fois : on tend pour tout le monde.
  const tendu = useMemo(() => tendre(Math.max(ordre.length, 2), W, H, forme), [ordre.length, W, H, forme]);
  const { places, cordes, colonnes } = tendu;

  const boutons = useRef(new Map<number, HTMLButtonElement>());
  const [glisse, setGlisse] = useState<number | null>(null);
  const geste = useRef<{ v: number; id: number; x0: number; y0: number; dx: number; dy: number; leve: number; parti: boolean; libre: boolean } | null>(null);
  /** Le « click » qui suit un glissé ou un appui déjà compté ne compte pas une seconde fois. */
  const muet = useRef(0);
  /** Après un simple appui, seul l'écho sur le même linge est muet : l'appui suivant sur une place passe. */
  const muetV = useRef<number | null>(null);
  const appuiRef = useRef<(v: number) => void>(() => undefined);
  const [annonce, setAnnonce] = useState('');

  const ordreRef = useRef(ordre);
  ordreRef.current = ordre;
  const placesRef = useRef(places);
  placesRef.current = places;

  const mettreA = useCallback(
    (v: number, i: number) => {
      const l = ordreRef.current.filter((x) => x !== v);
      const k = Math.max(0, Math.min(l.length, i));
      if (ordreRef.current.indexOf(v) === k) return;
      sons.glisser(k / Math.max(1, l.length));
      surDeplacer(v, l[k] ?? null);
      setAnnonce(`Place ${k + 1} sur ${l.length + 1}`);
    },
    [surDeplacer],
  );

  const suivre = useCallback(
    (v: number, clientX: number, clientY: number) => {
      const g = geste.current;
      const e = boutons.current.get(v);
      const b = boite.current;
      if (!g || !e || !b) return;
      const r = b.getBoundingClientRect();
      const pl = placesRef.current[0]!;
      const x = clientX - r.left - g.dx;
      const y = clientY - r.top - g.dy - g.leve;
      e.style.setProperty('--gx', `${x}px`);
      e.style.setProperty('--gy', `${y}px`);
      mettreA(v, plusProche(placesRef.current.slice(0, ordreRef.current.length), x + pl.w / 2, y + pl.h / 2));
    },
    [mettreA],
  );

  const finir = useCallback(
    (lacher: boolean) => {
      const g = geste.current;
      geste.current = null;
      if (!g?.parti) return;
      muet.current = Date.now();
      muetV.current = null;
      setGlisse(null);
      if (lacher) {
        sons.pincer();
        surLacher();
      }
    },
    [surLacher],
  );

  useEffect(() => {
    const bouge = (e: PointerEvent) => {
      const g = geste.current;
      if (!g || e.pointerId !== g.id) return;
      if (!g.parti) {
        if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < SEUIL) return;
        if (!g.libre || !surPrendre(g.v, true)) {
          geste.current = null;
          return;
        }
        g.parti = true;
        setGlisse(g.v);
        sons.attraper();
        vibrer(12);
      }
      suivre(g.v, e.clientX, e.clientY);
    };
    const haut = (e: PointerEvent) => {
      const g = geste.current;
      if (g?.id !== e.pointerId) return;
      if (g.parti || e.type === 'pointercancel') return finir(true);
      geste.current = null;
      muet.current = Date.now();
      muetV.current = g.v;
      appuiRef.current(g.v);
    };
    window.addEventListener('pointermove', bouge);
    window.addEventListener('pointerup', haut);
    window.addEventListener('pointercancel', haut);
    return () => {
      window.removeEventListener('pointermove', bouge);
      window.removeEventListener('pointerup', haut);
      window.removeEventListener('pointercancel', haut);
    };
  }, [suivre, finir, surPrendre]);
  // Au doigt, le navigateur n'a rien à deviner sur le linge (défilement, élan, double appui) :
  // sans cela, il croit la page lancée après un glissé et avale l'appui suivant, même sur un bouton.
  useEffect(() => {
    const b = boite.current;
    if (!b) return;
    const seul = (e: TouchEvent) => {
      if (e.cancelable && (e.target as Element).closest(b.dataset.main ? '.place' : '.place:not([data-fixe])')) e.preventDefault();
    };
    b.addEventListener('touchstart', seul, { passive: false });
    return () => b.removeEventListener('touchstart', seul);
  }, [boite]);
  // Quelqu'un l'a attrapé avant moi, ou la partie a avancé : la main s'ouvre.
  useEffect(() => {
    if (glisse !== null && main !== glisse) finir(false);
  }, [main, glisse, finir]);

  const bas = (e: PointeurReact, v: number) => {
    if (e.button !== 0 || e.isPrimary === false || geste.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    // Au doigt, le linge monte au-dessus de la main : on voit ce qu'on tient.
    const leve = e.pointerType === 'mouse' ? 0 : Math.min(r.height * 0.5, 64);
    geste.current = { v, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, leve, parti: false, libre: mobile(v) && !tenuPar(v) };
  };
  const tenuPar = (v: number): Tenue | undefined => p.tenues?.find((t) => t.v === v);

  const appui = (v: number) => {
    console.log('DBG appui', v, 'main', main, 'ordre', ordreRef.current.join(','));
    if (main !== null && main !== v) {
      // Toucher une place : le vêtement choisi va juste avant ce linge.
      surDeplacer(main, v);
      sons.pincer();
      surLacher();
      return;
    }
    if (main === v) {
      sons.pincer();
      surLacher();
    } else if (mobile(v) && !tenuPar(v) && surPrendre(v, false)) {
      sons.attraper();
      vibrer(12);
    }
  };

  appuiRef.current = appui;

  const touche = (e: KeyboardEvent, v: number) => {
    const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -colonnes, ArrowDown: colonnes }[e.key];
    if (e.key === 'Escape' && main !== null) {
      e.preventDefault();
      e.stopPropagation();
      surLacher();
      return;
    }
    if (pas === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const i = ordre.indexOf(main ?? v) + pas;
    if (i < 0 || i >= ordre.length) return;
    if (main !== null) mettreA(main, i);
    else boutons.current.get(ordre[i]!)?.focus();
  };
  // Une flèche sans rien de choisi : on entre dans le fil par le premier vêtement.
  useEffect(() => {
    const entrer = (e: globalThis.KeyboardEvent) => {
      if (!e.key.startsWith('Arrow') || e.defaultPrevented || document.querySelector('[role="dialog"]')) return;
      const a = document.activeElement;
      if (a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement || boite.current?.contains(a)) return;
      const premier = ordreRef.current.find((v) => mobile(v));
      if (premier === undefined) return;
      e.preventDefault();
      boutons.current.get(main ?? premier)?.focus();
    };
    window.addEventListener('keydown', entrer);
    return () => window.removeEventListener('keydown', entrer);
  }, [mobile, main]);

  const mini = forme === 'table' ? 16 : 14;
  // L'ordre du document reste celui des numéros : rien ne saute quand on range.
  const stables = [...linge].filter((l) => ordre.includes(l.id)).sort((a, b) => a.id - b.id);
  return (
    <div className="fil" ref={boite} data-main={main !== null || undefined} data-glisse={glisse !== null || undefined} data-vent={p.vent || undefined} data-rangs={cordes.length} role="group" aria-label={p.legende} onClick={(e) => e.target === e.currentTarget && main !== null && Date.now() - muet.current > 500 && surLacher()}>
      {W > 0 && <Cordes W={W} H={H} cordes={cordes} />}
      {W > 0 &&
        stables.map((l) => {
          const i = ordre.indexOf(l.id);
          const pl = places[i];
          if (!pl) return null;
          const autre = tenuPar(l.id);
          const enMain = main === l.id;
          const retourne = p.retournes?.has(l.id) ?? false;
          const nom = p.nomDe(l.de);
          return (
            <button
              key={l.id}
              type="button"
              ref={(e) => {
                if (e) boutons.current.set(l.id, e);
                else boutons.current.delete(l.id);
              }}
              className="place"
              data-linge={l.id}
              data-main={enMain || undefined}
              data-glisse={glisse === l.id || undefined}
              data-tenu={autre ? true : undefined}
              data-fixe={!mobile(l.id) || undefined}
              tabIndex={mobile(l.id) || main !== null ? 0 : -1}
              aria-pressed={enMain}
              aria-label={typo(`${l.texte || 'Rien d’écrit'}, de ${nom}, place ${i + 1} sur ${ordre.length}${retourne && l.nombre !== null ? `, ${l.nombre}` : ''}${autre ? `, tenu par ${p.nomDe(autre.de)}` : ''}`)}
              style={{ width: pl.w, height: pl.h, '--x': `${pl.x}px`, '--y': `${pl.y}px`, '--i': i } as CSSProperties}
              onPointerDown={(e) => bas(e, l.id)}
              onClick={() => !(Date.now() - muet.current <= 500 && (muetV.current === null || muetV.current === l.id)) && appui(l.id)}
              onKeyDown={(e) => touche(e, l.id)}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
            >
              <Linge id={l.id} t={p.tissuDe(l.de)} w={pl.w} h={pl.h} texte={l.texte} nombre={l.nombre} retourne={retourne} tombe={p.tombes?.has(l.id) ?? false} mini={mini} nom={nom} />
              {autre && (
                <span className="tenu-par">
                  <Echantillon t={p.tissuDe(autre.de)} />
                  {p.nomDe(autre.de)}
                </span>
              )}
            </button>
          );
        })}
      <span className="sr-only" aria-live="assertive">
        {annonce}
      </span>
    </div>
  );
}

/** Les fils : bleu froid du côté de 1, rouge chaud du côté de 100, comme l'eau d'une lessive. */
export function Cordes({ W, H, cordes, bord = 40 }: { W: number; H: number; /** De combien le fil dépasse de chaque côté. */ bord?: number; cordes: readonly { y: number; creux: number }[] }) {
  const n = cordes.length;
  const teinte = (k: number) => `color-mix(in oklab, #1f5fb8, #d8321f ${Math.round(k * 100)}%)`;
  return (
    <svg className="cordes" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {cordes.map((c, r) => (
        <g key={r}>
          <linearGradient id={`corde-${n}-${r}`} gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2="0">
            <stop offset="0" style={{ stopColor: teinte(r / n) }} />
            <stop offset="1" style={{ stopColor: teinte((r + 1) / n) }} />
          </linearGradient>
          <path d={`M${-bord} ${c.y} L0 ${c.y} Q${W / 2} ${c.y + c.creux * 2} ${W} ${c.y} L${W + bord} ${c.y}`} fill="none" stroke="#17334a" strokeOpacity=".28" strokeWidth="5.4" />
          <path d={`M${-bord} ${c.y - 0.6} L0 ${c.y - 0.6} Q${W / 2} ${c.y - 0.6 + c.creux * 2} ${W} ${c.y - 0.6} L${W + bord} ${c.y - 0.6}`} fill="none" stroke={`url(#corde-${n}-${r})`} strokeWidth="3.2" />
        </g>
      ))}
    </svg>
  );
}
