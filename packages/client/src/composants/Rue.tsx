/**
 * La rue : deux façades au soleil, la mer au bout. Sur grand écran on la voit en entier et
 * chacun a sa fenêtre ; sur téléphone il en reste le ciel, un bord de mur et le trottoir.
 */
import type { ReactNode } from 'react';

import { motif, tissu } from '../lib/tissus.js';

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

/** Où en est quelqu'un. `parti` : volets fermés ; `sorti` : la pièce sans personne, à l'accueil. */
export type Etat = 'sorti' | 'attend' | 'lit' | 'pense' | 'pret' | 'range' | 'parti';
export interface Voisin {
  id: number;
  nom: string;
  t: number;
  etat: Etat;
  /** Son état en un ou deux mots : l'image n'est jamais seule à le dire. */
  note: string;
  moi?: boolean;
}

export function Fenetre({ v }: { v: Voisin | null }) {
  if (!v) return <div className="fenetre vide" aria-hidden="true">{ouvrant}</div>;
  return (
    <div className="fenetre" data-voisin={v.nom} data-etat={v.etat}>
      {ouvrant}
      <span className="vitre">
        <Piece id={v.id} t={v.t} leve={v.etat === 'pret'} vide={v.etat === 'sorti'} />
        <Signe etat={v.etat} />
      </span>
      <span className="nom">{v.nom}</span>
      <span className="note">{v.note || (v.moi ? 'toi' : '')}</span>
    </div>
  );
}
const ouvrant = (
  <>
    <i className="volet g" />
    <i className="volet d" />
  </>
);

/** Au-dessus de la tête : une étiquette à lire, trois points, une pince, ou c'est fait. */
function Signe({ etat }: { etat: Etat }) {
  if (etat === 'pret') return <Coche />;
  if (etat === 'pense')
    return (
      <span className="points" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    );
  if (etat !== 'lit' && etat !== 'range') return null;
  return (
    <svg className="signe" viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="16" fill="#fff" stroke="#17334a" strokeWidth="2" />
      {etat === 'lit' ? (
        <path d="M8 13 q2.5 -3 5 0 t5 0 t5 0 t3 0 M9 13 L11.5 25 H22.5 L25 13" fill="none" stroke="#17334a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M13 7 L15.5 27 M21 7 L18.5 27 M12 16 H22" fill="none" stroke="#b06f1f" strokeWidth="4" strokeLinecap="round" />
      )}
    </svg>
  );
}

const PEAUX = ['#f0c29b', '#a87048', '#d99a6c', '#80503a'] as const;
const COIFFES = [
  'M21 58 a14 14 0 0 1 28 0 q-6 -7 -14 -7 t-14 7 z M35 45 a5.5 5.5 0 1 1 .1 0 z',
  'M20 72 V58 a15 15 0 0 1 30 0 V72 h-6 V58 h-18 V72 z',
  'M21 57 q-3 -7 4 -9 q2 -6 9 -4 q8 -3 11 4 q6 3 4 9 q-6 -5 -14 -5 t-14 5 z',
  'M19 56 h33 q4 0 4 3 h-9 v-3 a13 13 0 0 0 -26 0 z M22 55 a13 12 0 0 1 26 0 z',
] as const;

/** Une vraie pièce, éclairée, et quelqu'un dedans qui porte son tissu. Chaque maison a la sienne. */
const Piece = ({ id, t, leve, vide }: { id: number; t: number; leve: boolean; vide: boolean }) => {
  const s = tissu(t);
  const mur = ['#ffe7ae', '#ffdcb8', '#e9efc4', '#ffe0cf'][id % 4]!;
  return (
    <svg className="piece" viewBox="0 0 70 108" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect y="-60" x="-60" width="190" height="170" fill={mur} />
      <path d="M-60 88 H130 V110 H-60 Z" fill="#c98d55" />
      <ellipse cx="35" cy="42" rx="33" ry="38" fill="#fffbe6" opacity=".75" />
      {id % 2 ? (
        <g>
          <path d="M49 45 h14 v17 h-14 z" fill="#fff" stroke="#a8632b" strokeWidth="2" />
          <path d="M50 60 l4 -7 3 4 2 -3 3 6 z" fill="#2c7f86" />
        </g>
      ) : (
        <path d="M46 62 H64 M48 62 V52 h3 v10 M53 62 V49 h4 v13 M59 62 l1 -11 3 .4 -1 10.6" fill="none" stroke="#a8432f" strokeWidth="2.4" />
      )}
      {!vide && <g>
        {leve && <path d="M20 88 Q8 78 11 64 M50 88 Q62 78 59 64" fill="none" stroke={s.fil} strokeWidth="9" strokeLinecap="round" />}
        {leve && <path d="M20 88 Q8 78 11 64 M50 88 Q62 78 59 64" fill="none" stroke={s.corps} strokeWidth="6.5" strokeLinecap="round" />}
        <path d="M10 110 Q10 81 28 78 H42 Q60 81 60 110 Z" fill={s.corps} />
        <path d="M10 110 Q10 81 28 78 H42 Q60 81 60 110 Z" fill={motif(t)} stroke={s.fil} strokeWidth="1.6" />
        <path d="M30 72 h10 v7 q-5 5 -10 0 z" fill={PEAUX[(id * 3) % 4]} />
        <circle cx="35" cy="61" r="12.5" fill={PEAUX[(id * 3) % 4]} />
        <path d={COIFFES[(id * 3 + 1) % 4]} fill="#3b2a2a" />
        <path d="M30.5 61.5 v1.5 M39.5 61.5 v1.5" stroke="#2a1c1c" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M31.5 67 q3.5 3 7 0" fill="none" stroke="#2a1c1c" strokeWidth="1.6" strokeLinecap="round" />
      </g>}
      {/* Sur le rebord : un pot de fleurs, un chat, ou une tasse. */}
      {id % 3 === 0 ? (
        <g>
          <path d="M53 108 l-2 -12 h15 l-2 12 z" fill="#c4532f" />
          <path d="M58 96 V86 M58 92 l-5 -6 M59 92 l6 -7" stroke="#17734a" strokeWidth="2" />
          <g fill="#d6267f">
            <circle cx="58" cy="84" r="4" />
            <circle cx="52" cy="86" r="3.4" />
            <circle cx="65" cy="84" r="3.4" />
          </g>
        </g>
      ) : id % 3 === 1 ? (
        <path d="M3 108 V95 l1 -8 4 4 h4 l4 -4 1 8 q5 5 5 13 z M22 108 q8 -2 5 -10" fill="#2b2f3a" stroke="#2b2f3a" strokeWidth="1.5" />
      ) : (
        <g fill="none" stroke="#2f86ad" strokeWidth="2.4">
          <path d="M53 99 h10 v9 h-10 z" fill="#fff" />
          <path d="M63 101 q5 0 4 3 t-4 2" />
        </g>
      )}
      {/* Les rideaux, tirés de chaque côté. */}
      <g fill={motif(t)} stroke={s.fil} strokeWidth="1.2">
        <path d="M-60 -60 H14 C14 20 12 40 3 66 L0 110 H-60 Z" />
        <path d="M130 -60 H56 C56 20 58 40 67 66 L70 110 H130 Z" />
      </g>
    </svg>
  );
};
export const Coche = ({ className = '' }: { className?: string }) => (
  <svg className={`ok ${className}`} viewBox="0 0 34 34" aria-hidden="true">
    <circle cx="17" cy="17" r="16" fill="#fff" stroke="#17734a" strokeWidth="2" />
    <path d="M9 18 L15 24 L26 11" fill="none" stroke="#17734a" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Cinq étages de chaque côté : on remplit en alternant, du haut vers le bas. */
const ETAGES = 5;
export function repartir(l: readonly (Voisin | null)[]): [ReactNode, ReactNode] {
  const cote = (k: number) => {
    const ici = l.filter((_, i) => i % 2 === k);
    return Array.from({ length: ETAGES }, (_, i) => <Fenetre key={ici[i]?.id ?? `v${i}`} v={ici[i] ?? null} />);
  };
  return [cote(0), cote(1)];
}
