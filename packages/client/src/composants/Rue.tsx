/**
 * La rue : deux façades au soleil, la mer au bout. Sur grand écran on la voit en entier et
 * chacun a sa fenêtre ; sur téléphone il en reste le ciel, un bord de mur et le trottoir.
 */
import type { ReactNode } from 'react';

import { tissu } from '../lib/tissus.js';

export function Rue({ gauche, droite, seuil = false }: { gauche?: ReactNode; droite?: ReactNode; seuil?: boolean }) {
  return (
    <div className="rue" data-seuil={seuil || undefined}>
      <Lointain />
      <div className="mur a">{gauche}</div>
      <div className="mur b">{droite}</div>
      <div className="trottoir" aria-hidden="true" />
    </div>
  );
}

/** La mer, l'autre rive, les toits. Dessiné large : les bords passent derrière les murs. */
const Lointain = () => (
  <svg className="lointain" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 214 L170 150 L330 190 L520 104 L700 182 L880 128 L1080 196 L1270 140 L1430 186 L1600 150 V420 H0 Z" fill="#7db6cf" />
    <rect y="206" width="1600" height="214" fill="#2f86ad" />
    <g stroke="#a9dcea" strokeWidth="3" strokeLinecap="round" opacity=".75">
      <path d="M420 226h70M560 240h110M760 222h60M900 238h130M1120 226h80M330 250h60M700 256h80M1040 256h60" />
    </g>
    <path d="M742 224 l26 -46 v46 z M772 224 v-40 l20 40 z M734 229 h66 l-9 12 h-48 z" fill="#fff8e8" />
    <g>
      <path d="M0 420 V262 h120 v-34 l60 -26 60 26 v60 h90 v132 z" fill="#d9825c" />
      <path d="M170 202 l70 -30 70 30 z" fill="#a8432f" />
      <path d="M300 420 V286 h150 v134 z" fill="#f6d9a4" />
      <path d="M288 288 l87 -34 87 34 z" fill="#b94a33" />
      <path d="M440 420 V318 h120 v102 z" fill="#efb6a0" />
      <path d="M430 320 h140 l-14 -22 h-112 z" fill="#a8432f" />
      <path d="M1600 420 V238 h-140 v182 z" fill="#f3c98a" />
      <path d="M1610 240 l-80 -36 -82 36 z" fill="#b94a33" />
      <path d="M1470 420 V300 h-150 v120 z" fill="#e58c78" />
      <path d="M1484 302 l-88 -30 -90 30 z" fill="#a8432f" />
      <path d="M1330 420 V326 h-150 v94 z" fill="#fbe6bf" />
      <path d="M1340 328 h-170 l16 -22 h138 z" fill="#b94a33" />
      {/* Le clocher. */}
      <path d="M1096 420 V214 h56 v206 z" fill="#fbe6bf" />
      <path d="M1090 216 q34 -56 68 0 z" fill="#2c7f86" />
      <path d="M1124 188 v-26 M1115 171 h18" stroke="#17334a" strokeWidth="3" />
      <path d="M1113 262 v-14 a11 11 0 0 1 22 0 v14 z" fill="#17334a" />
      <path d="M560 420 V346 h110 v74 z" fill="#d9825c" />
      <path d="M552 348 h126 l-12 -18 h-102 z" fill="#943a29" />
      <path d="M1090 420 V350 h-116 v70 z" fill="#efb6a0" />
      <path d="M1098 352 h-132 l12 -18 h108 z" fill="#943a29" />
    </g>
    <g fill="#17334a" opacity=".62">
      <path d="M60 300h26v36H60zM116 300h26v36h-26zM196 250h24v32h-24zM196 314h24v34h-24zM330 312h22v30h-22zM392 312h22v30h-22zM470 340h20v28h-20zM516 340h20v28h-20zM1496 276h26v36h-26zM1552 276h26v36h-26zM1350 326h22v30h-22zM1412 326h22v30h-22zM1212 348h20v28h-20zM1274 348h20v28h-20z" />
    </g>
  </svg>
);

/** Une fenêtre : quelqu'un, son rideau, et où il en est. Volets fermés : personne. */
export interface Voisin {
  id: number;
  nom: string;
  t: number;
  moi?: boolean;
  absent?: boolean;
  /** A fait ce qu'on attendait. */
  fait?: boolean;
  /** On attend quelque chose de lui. */
  attendu?: boolean;
  /** Ce qu'il est en train de faire, en deux mots. */
  note?: string | undefined;
}

export function Fenetre({ v }: { v: Voisin | null }) {
  if (!v) return <div className="fenetre vide" aria-hidden="true">{ouvrant}</div>;
  return (
    <div className="fenetre" data-voisin={v.nom} data-absent={v.absent || undefined} data-fait={v.fait || undefined} data-attendu={v.attendu || undefined}>
      {ouvrant}
      <span className="vitre" style={{ color: tissu(v.t).encre }}>
        <Rideau t={v.t} />
        {v.fait && !v.absent && <Coche />}
        {v.attendu && !v.absent && !v.fait && (
          <span className="points" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </span>
      <span className="nom">{v.nom}</span>
      <span className="note">{v.absent ? 'absent' : (v.note ?? (v.moi ? 'toi' : ''))}</span>
    </div>
  );
}
const ouvrant = (
  <>
    <i className="volet g" />
    <i className="volet d" />
  </>
);
const Rideau = ({ t }: { t: number }) => (
  <svg className="rideau" viewBox="0 0 100 90" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 0 H46 C40 34 22 52 10 90 H0 Z M100 0 H54 C60 34 78 52 90 90 H100 Z" fill={`url(#motif-${t})`} />
    <path d="M0 0 H46 C40 34 22 52 10 90 M100 0 H54 C60 34 78 52 90 90" fill="none" stroke={tissu(t).fil} strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
  </svg>
);
export const Coche = ({ className = '' }: { className?: string }) => (
  <svg className={`ok ${className}`} viewBox="0 0 34 34" aria-hidden="true">
    <circle cx="17" cy="17" r="16" fill="#fff" stroke="#17734a" strokeWidth="2" />
    <path d="M9 18 L15 24 L26 11" fill="none" stroke="#17734a" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Cinq étages de chaque côté : on remplit en alternant, du haut vers le bas. */
const ETAGES = 5;
export function repartir(l: readonly Voisin[]): [ReactNode, ReactNode] {
  const cote = (k: number) => {
    const ici = l.filter((_, i) => i % 2 === k);
    return Array.from({ length: ETAGES }, (_, i) => <Fenetre key={ici[i]?.id ?? `v${i}`} v={ici[i] ?? null} />);
  };
  return [cote(0), cote(1)];
}
