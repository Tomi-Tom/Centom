/**
 * Un vêtement sur le fil : devant, l'exemple ; au dos, l'étiquette de lavage avec le nombre.
 * Il est dessiné à ses vraies dimensions, pour que coutures et motifs ne s'étirent jamais.
 */
import { useId, useMemo, type CSSProperties, type ReactNode } from 'react';

import { ajuster, large, lignes } from '../lib/tendre.js';
import { motif, tissu } from '../lib/tissus.js';

export type Coupe = 'torchon' | 'drap' | 'tee' | 'debardeur' | 'short';
const COUPES: readonly Coupe[] = ['tee', 'torchon', 'debardeur', 'short', 'drap'];
const PLATES: readonly Coupe[] = ['torchon', 'drap'];

export function coupeDe(id: number, w: number, h: number): Coupe {
  const l = h < 92 || w / h > 1.7 ? PLATES : COUPES;
  return l[id % l.length]!;
}

interface Patron {
  contour: string;
  /** Les pièces taillées dans le motif. */
  pieces: string[];
  /** Coutures. */
  fils: string[];
  /** Où l'on écrit : x, y, largeur, hauteur. */
  zone: [number, number, number, number];
  pinces: [number, number];
}
const H = 12;

function patron(c: Coupe, w: number, h: number): Patron {
  const [g, d, b] = [3, w - 3, h - 5];
  const l = d - g;
  const t = b - H;
  const x = (k: number) => +(g + l * k).toFixed(1);
  const y = (k: number) => +(H + t * k).toFixed(1);
  const rect = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
  switch (c) {
    case 'torchon': {
      const large = w / h > 1.5;
      const bande = large ? Math.max(9, Math.min(l * 0.08, 20)) : Math.max(9, t * 0.17);
      return {
        contour: `M${g} ${H} Q${x(0.5)} ${H + 5} ${d} ${H} L${d - 1} ${b} Q${x(0.75)} ${b + 4} ${x(0.5)} ${b} T${g + 1} ${b} Z`,
        pieces: large ? [rect(0, 0, g + bande, h), rect(d - bande, 0, w, h)] : [rect(0, b - bande, w, h)],
        fils: large ? [`M${g + bande + 3} ${H}V${b}M${d - bande - 3} ${H}V${b}`] : [`M${g} ${b - bande - 3}H${d}`],
        zone: large ? [g + bande + 6, H + 6, l - 2 * bande - 12, t - 8] : [g + 9, H + 7, l - 18, t - bande - 12],
        pinces: [0.12, 0.88],
      };
    }
    case 'drap': {
      const bande = Math.max(8, t * 0.15);
      return {
        contour: `M${g} ${H} Q${x(0.5)} ${H + 4} ${d} ${H} L${d} ${b - 2} Q${x(0.86)} ${b + 4} ${x(0.7)} ${b} T${x(0.36)} ${b} T${g} ${b - 1} Z`,
        pieces: [rect(0, 0, w, H + bande)],
        fils: [`M${g} ${H + bande + 3}H${d}`],
        zone: [g + 7, H + bande + 4, l - 14, t - bande - 7],
        pinces: [0.08, 0.92],
      };
    }
    case 'tee':
      return {
        contour: `M${x(0.33)} ${H} Q${x(0.5)} ${y(0.17)} ${x(0.67)} ${H} L${x(0.84)} ${y(0.03)} L${d} ${y(0.27)} L${x(0.88)} ${y(0.38)} L${x(0.84)} ${y(0.33)} L${x(0.85)} ${b} Q${x(0.5)} ${b + 4} ${x(0.15)} ${b} L${x(0.16)} ${y(0.33)} L${x(0.12)} ${y(0.38)} L${g} ${y(0.27)} L${x(0.16)} ${y(0.03)} Z`,
        pieces: [`M0 0H${x(0.16)}V${y(0.45)}H0Z`, `M${x(0.84)} 0H${w}V${y(0.45)}H${x(0.84)}Z`],
        fils: [`M${x(0.29)} ${H + 1} Q${x(0.5)} ${y(0.24)} ${x(0.71)} ${H + 1}`, `M${x(0.15)} ${b - 6}H${x(0.85)}`],
        zone: [x(0.17), y(0.2), l * 0.66, t * 0.72],
        pinces: [0.24, 0.76],
      };
    case 'debardeur': {
      const bande = Math.max(9, t * 0.12);
      return {
        contour: `M${x(0.2)} ${H} L${x(0.33)} ${H} Q${x(0.36)} ${y(0.3)} ${x(0.5)} ${y(0.3)} Q${x(0.64)} ${y(0.3)} ${x(0.67)} ${H} L${x(0.8)} ${H} Q${x(0.8)} ${y(0.3)} ${x(0.96)} ${y(0.36)} L${x(0.97)} ${b} Q${x(0.5)} ${b + 5} ${x(0.03)} ${b} L${x(0.04)} ${y(0.36)} Q${x(0.2)} ${y(0.3)} ${x(0.2)} ${H} Z`,
        pieces: [rect(0, b - bande, w, h)],
        fils: [`M${g} ${b - bande - 3}H${d}`],
        zone: [x(0.08), y(0.35), l * 0.84, t * 0.63 - bande],
        pinces: [0.265, 0.735],
      };
    }
    case 'short': {
      const bande = Math.max(10, t * 0.15);
      return {
        contour: `M${x(0.07)} ${H} L${x(0.93)} ${H} L${d} ${b} L${x(0.56)} ${b + 1} L${x(0.5)} ${y(0.76)} L${x(0.44)} ${b + 1} L${g} ${b} Z`,
        pieces: [rect(0, 0, w, H + bande)],
        fils: [`M${g} ${H + bande + 3}H${d}`, `M${x(0.02)} ${b - 6}H${x(0.44)}M${x(0.56)} ${b - 6}H${x(0.98)}`],
        zone: [x(0.09), H + bande + 5, l * 0.82, t * 0.74 - bande - 4],
        pinces: [0.13, 0.87],
      };
    }
  }
}

export const Pince = ({ x, k = 1, saute = false }: { x: number; k?: number; saute?: boolean }) => (
  <g className={saute ? 'pince saute' : 'pince'} transform={`translate(${x} ${10 - 10 * k}) scale(${k})`}>
    <g className="pince-corps">
      <path d="M-4.2 0 H-0.5 L-0.8 23 L-3.2 23 Z" fill="#e9b872" stroke="#8a5a22" strokeWidth=".9" />
      <path d="M4.2 0 H0.5 L0.8 23 L3.2 23 Z" fill="#d69a4e" stroke="#8a5a22" strokeWidth=".9" />
      <rect x="-4.6" y="9" width="9.2" height="3" rx="1" fill="#7e8b96" />
    </g>
  </g>
);

/** Le bac de lavage des étiquettes, et la température dedans : c'est le nombre. */
export function Bac({ n, taille }: { n: number | string; taille: number }) {
  return (
    <svg className="bac" width={taille * 1.75} height={taille * 1.32} viewBox="0 0 70 53" aria-hidden="true">
      <path d="M3 9 C8 4 12 4 16 9 S25 13 29 9 M41 9 C45 13 50 13 54 9 S62 4 67 9 M3 9 L10 49 H60 L67 9" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="35" y="39" textAnchor="middle" fontSize={String(n).length > 2 ? 27 : 31}>
        {n}
      </text>
    </svg>
  );
}

/**
 * Au dos, le nombre et l'exemple : côte à côte ou l'un sous l'autre, dans les tailles qui les
 * laissent grands tous les deux.
 */
function dos(texte: string, zw: number, zh: number, w: number, mini: number): { cote: boolean; chiffre: number; taille: number } {
  const maxTexte = Math.min(Math.max(28, w * 0.1), w * 0.16);
  let mieux = { cote: false, chiffre: 18, taille: mini };
  let note = -1;
  for (const cote of [false, true]) {
    const maxi = cote ? Math.min(zh * 0.72, 48) : Math.min(zh * 0.46, zw * 0.42, Math.max(64, w * 0.24));
    for (let c = Math.floor(maxi); c >= 18; c -= 2) {
      const [pw, ph] = cote ? [zw - c * 1.8 - 8, zh] : [zw - 2, zh - c * 1.36];
      const taille = ajuster(texte, pw, ph, mini, maxTexte);
      const tient = lignes(texte, taille, pw) * taille * 1.06 <= ph;
      const n = tient ? 1000 + Math.min(c, taille * 1.7) + (cote ? 0 : 1) : (Number.isFinite(lignes(texte, taille, pw)) ? 500 : 0) + pw / 10 - c;
      if (n > note) [note, mieux] = [n, { cote, chiffre: c, taille }];
    }
  }
  return mieux;
}

export interface LingeProps {
  id: number;
  t: number;
  w: number;
  h: number;
  /** `null` : un linge sans rien d'écrit. */
  texte: string | null;
  nombre?: number | null;
  retourne?: boolean;
  tombe?: boolean;
  mini: number;
  nom?: string | undefined;
  coupe?: Coupe;
  /** À la place du texte : de quoi écrire. */
  children?: ReactNode;
}

export function Linge({ id, t, w, h, texte, nombre = null, retourne = false, tombe = false, mini, nom, coupe, children }: LingeProps) {
  let c = coupe ?? coupeDe(id, w, h);
  // Le prénom se lit toujours en entier entre les deux pinces : sinon, un autre patron.
  if (nom && !coupe && (c === 'tee' || c === 'debardeur') && large(nom) * 16 + 26 > w * (c === 'tee' ? 0.52 : 0.47)) c = 'torchon';
  const p = patron(c, w, h);
  const s = tissu(t);
  const cle = `l${useId().replace(/\W/g, '')}`;
  const [zx, zy, zw, zh] = p.zone;
  // Un linge très bas : au dos, ni bande ni motif, toute la place va au nombre et au texte.
  const bas = h < 92;
  const [dx, dy, dw, dh] = bas ? [9, H + 6, w - 18, h - H - 13] : p.zone;
  const dit = texte || 'rien d’écrit';
  const visible = nombre !== null;
  const envers = useMemo(() => (visible ? dos(dit, dw, dh, w, mini) : null), [visible, dit, dw, dh, w, mini]);
  const boite = (x: number, y: number, bw: number, bh: number): CSSProperties => ({ left: x, top: y, width: bw, height: bh });
  const toile = (dos: boolean) => (
    <svg width={w} height={h + 8} viewBox={`0 0 ${w} ${h + 8}`} aria-hidden="true">
      <clipPath id={`${cle}-${dos ? 'd' : 'f'}`}>
        <path d={p.contour} />
      </clipPath>
      <path d={p.contour} fill={s.corps} />
      <g clipPath={`url(#${cle}-${dos ? 'd' : 'f'})`}>
        {(dos && bas ? [] : p.pieces).map((d) => (
          <path key={d} d={d} fill={motif(t)} opacity={dos ? 0.55 : 1} />
        ))}
        {/* Les plis partent des pinces. */}
        {p.pinces.map((k, i) => (
          <path key={i} d={`M${w * k} ${H} L${w * k - w * 0.07} ${h} L${w * k + w * 0.02} ${h} Z`} fill="#0b2338" opacity=".09" />
        ))}
        <path d={`M${w * 0.5} ${H} L${w * 0.44} ${h} L${w * 0.53} ${h} Z`} fill="#fff" opacity=".12" />
      </g>
      {(dos && bas ? [] : p.fils).map((d) => (
        <path key={d} d={d} fill="none" stroke={s.fil} strokeWidth="1.2" strokeDasharray="4 3" opacity=".8" clipPath={`url(#${cle}-${dos ? 'd' : 'f'})`} />
      ))}
      <path d={p.contour} fill="none" stroke={s.fil} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
  return (
    <span className="linge" data-coupe={c} data-retourne={retourne || undefined} data-tombe={tombe || undefined} style={{ width: w, height: h, color: s.encre, '--pivot': `${p.pinces[0] * 100}%`, '--chute': bas ? '4deg' : '10deg' } as CSSProperties}>
      <span className="linge-tourne">
        <span className="linge-face">
          {toile(false)}
          <span className="linge-zone" style={boite(zx, zy, zw, zh)}>
            {children ?? (
              <span className={texte ? 'linge-texte' : 'linge-texte vide'} style={{ fontSize: ajuster(dit, zw - 2, zh, mini, Math.min(Math.max(34, w * 0.14), w * 0.2)) }}>
                {dit}
              </span>
            )}
          </span>
        </span>
        {envers && (
          <span className="linge-dos">
            {toile(true)}
            <span className="linge-zone" data-cote={envers.cote || undefined} style={boite(dx, dy, dw, dh)}>
              <span className="linge-nombre">
                <Bac n={nombre!} taille={envers.chiffre} />
              </span>
              <span className={texte ? 'linge-texte' : 'linge-texte vide'} style={{ fontSize: envers.taille }}>
                {dit}
              </span>
            </span>
          </span>
        )}
      </span>
      <svg className="pinces" width={w} height="26" viewBox={`0 0 ${w} 26`} aria-hidden="true">
        {/* Sur un grand linge, de grandes pinces ; elles mordent toujours au même endroit du fil. */}
        <Pince x={w * p.pinces[0]} k={Math.max(1, w / 260)} />
        <Pince x={w * p.pinces[1]} k={Math.max(1, w / 260)} saute={tombe} />
      </svg>
      {/* À qui il est : un bout de coton pincé sur le fil, au même endroit sur chaque vêtement et des deux côtés. */}
      {nom && <span className="linge-nom" data-grand={!bas || undefined}>{nom}</span>}
    </span>
  );
}
