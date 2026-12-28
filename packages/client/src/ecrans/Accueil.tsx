/**
 * L'accueil : le nom du jeu taillé dans six tissus et pendu au fil. Dessous, le jeu en trois
 * vêtements : d'abord les exemples, puis le vent les retourne et l'on voit les nombres.
 */
import { LienArcade } from '@tombp/arcade';
import { useEffect, useState } from 'react';

import { Bouton } from '../composants/Bouton.js';
import { Bout } from '../composants/Bouts.js';
import { Cadre } from '../composants/Cadre.js';
import { Cordes } from '../composants/Fil.js';
import { Linge, Pince } from '../composants/Linge.js';
import { Porte, type Entree } from '../composants/Porte.js';
import { mouvementReduit, useForme, useTaille } from '../lib/ecran.js';
import { sons } from '../lib/sons.js';
import { motif, tissu } from '../lib/tissus.js';
import { typo } from '../lib/textes.js';

export interface Reprise {
  titre: string;
  detail: string;
  reprendre: () => void;
}

const LETTRES = [
  ['C', 1],
  ['e', 2],
  ['n', 5],
  ['t', 4],
  ['o', 3],
  ['m', 6],
] as const;

const EXEMPLES = [
  { texte: 'Hamster', nombre: 4, t: 4 },
  { texte: 'Oie vexée', nombre: 38, t: 0 },
  { texte: 'Sanglier', nombre: 67, t: 2 },
  { texte: 'Hippopotame', nombre: 96, t: 1 },
] as const;

export function Accueil({ reprises, surLocal, surEnLigne, surRegles, surThemes }: { reprises: Reprise[]; surLocal: () => void; surEnLigne: (e: Entree | null) => void; surRegles: () => void; surThemes: () => void }) {
  const table = useForme() === 'table';
  return (
    <Cadre className="accueil" gauche={<LienArcade id="TBP-017" />}>
      <main>
        <h1 className="enseigne" aria-label="Centom">
          <Enseigne />
        </h1>
        <Demonstration nombre={table ? 4 : 3} />
        <div className="menu-accueil">
          <p className="pitch">{typo('Chacun a un nombre secret, de 1 à 100. Donnez un exemple à sa hauteur, sans dire de chiffre, puis rangez tout sur le fil.')}</p>
          {reprises.map((r) => (
            <button key={r.titre} type="button" className="reprise" onClick={r.reprendre}>
              <strong>{r.titre}</strong>
              <span>{r.detail}</span>
            </button>
          ))}
          {table ? (
            <div className="deux-voies">
              <section>
                <h2>Autour de cet écran</h2>
                <p>De 2 à 10, on se passe la souris pour lire son nombre et on range tous ensemble.</p>
                <Bouton onClick={surLocal}>Jouer ici</Bouton>
              </section>
              <section>
                <h2>Chacun le sien</h2>
                <Porte surEntrer={surEnLigne} />
              </section>
            </div>
          ) : (
            <div className="deux-voies">
              <Bouton onClick={surLocal}>Sur un seul téléphone</Bouton>
              <Bouton t={5} onClick={() => surEnLigne(null)}>
                Chacun le sien
              </Bouton>
            </div>
          )}
          <nav>
            <button type="button" className="lien" onClick={surRegles}>
              Comment on joue
            </button>
            <button type="button" className="lien" onClick={surThemes}>
              Les thèmes
            </button>
          </nav>
        </div>
      </main>
    </Cadre>
  );
}

/** Six lettres de tissu, chacune tenue par sa pince. */
const Enseigne = () => (
  <svg viewBox="0 0 640 210" aria-hidden="true">
    <path d="M-900 22 Q320 50 1540 22" fill="none" stroke="#17334a" strokeOpacity=".3" strokeWidth="7" />
    <path d="M-900 21 Q320 49 1540 21" fill="none" stroke="#fff8e8" strokeWidth="4" />
    {LETTRES.map(([l, t], i) => {
      const x = [74, 183, 282, 372, 455, 567][i]!;
      const y = 33 + [0, 2, 3, 3, 2, 0][i]!;
      return (
        <g key={l} className="lettre" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.12}s` }}>
          <text x={x} y={y + 138} textAnchor="middle" fontSize={l === 'C' ? 178 : 170} fill={motif(t)} stroke={tissu(t).fil} strokeWidth="3" strokeLinejoin="round" paintOrder="stroke">
            {l}
          </text>
          <g transform={`translate(${x - (l === 't' ? 4 : 0)} ${y - 12 + (l === 'C' ? 0 : l === 't' ? 4 : 26)}) scale(1.35)`}>
            <Pince x={0} />
          </g>
        </g>
      );
    })}
  </svg>
);

function Demonstration({ nombre }: { nombre: number }) {
  const [boite, W, H] = useTaille<HTMLDivElement>();
  const l = nombre === 4 ? EXEMPLES : EXEMPLES.filter((e) => e.texte !== 'Sanglier');
  const [tournes, setTournes] = useState<ReadonlySet<number>>(new Set());
  useEffect(() => {
    // Une seule fois, l'un après l'autre : l'exemple d'abord, le nombre ensuite.
    const minuteurs = EXEMPLES.map((_, i) => window.setTimeout(() => setTournes((s) => new Set([...s, i])), (mouvementReduit() ? 0 : 1700) + i * 420));
    return () => minuteurs.forEach((m) => window.clearTimeout(m));
  }, []);
  const cw = W / l.length;
  const w = Math.floor(Math.min(cw - 10, 230, H * 1.35));
  const h = Math.floor(Math.min(H - 12, w * 0.95));
  return (
    <div className="demo">
      <p className="demo-titre">Animaux</p>
      <Bout texte="le plus inoffensif" />
      <Bout cent texte="le plus dangereux" />
      <div className="demo-fil" ref={boite}>
        {W > 0 && <Cordes W={W} H={H} cordes={[{ y: 9, creux: 5 }]} />}
        {w > 0 &&
          h > 30 &&
          l.map((e, i) => (
            <button
              key={e.texte}
              type="button"
              className="place"
              style={{ width: w, height: h, transform: `translate(${cw * i + (cw - w) / 2}px, ${[0, 4, 4, 0][i]}px)` }}
              aria-label={`${e.texte}, ${e.nombre}`}
              onClick={() => {
                sons.retourner(e.nombre);
                setTournes((s) => {
                  const t = new Set(s);
                  if (!t.delete(i)) t.add(i);
                  return t;
                });
              }}
            >
              <Linge id={i} t={e.t} w={w} h={h} texte={e.texte} nombre={e.nombre} retourne={tournes.has(i)} mini={14} coupe={h < 92 ? 'torchon' : (['tee', 'torchon', 'debardeur', 'drap'] as const)[i]!} />
            </button>
          ))}
      </div>
    </div>
  );
}
