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

/** Lettre, tissu, taille, milieu, et hauteur de la ligne du bas sous le fil : les six pendent du même fil. */
const LETTRES = [
  ['C', 1, 188, 72, 150],
  ['e', 2, 215, 195, 124],
  ['n', 5, 215, 314, 124],
  ['t', 4, 192, 424, 140],
  ['o', 3, 215, 535, 124],
  ['m', 6, 215, 689, 124],
] as const;

const EXEMPLES = [
  { texte: 'Hamster', nombre: 4, t: 4 },
  { texte: 'Oie vexée', nombre: 38, t: 0 },
  { texte: 'Sanglier', nombre: 67, t: 2 },
  { texte: 'Requin', nombre: 96, t: 1 },
] as const;

export function Accueil({ reprises, surLocal, surEnLigne, surRegles, surThemes }: { reprises: Reprise[]; surLocal: () => void; surEnLigne: (e: Entree | null) => void; surRegles: () => void; surThemes: () => void }) {
  const table = useForme() === 'table';
  return (
    <Cadre className="accueil" gauche={<LienArcade id="TBP-017" />}>
      <main>
        <h1 className="enseigne" aria-label="Centom">
          <Enseigne />
        </h1>
        <Demonstration />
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
                <p>De 2 à 10. Chacun lit son nombre à son tour devant l’écran, puis on range tous ensemble.</p>
                <Bouton onClick={surLocal}>Jouer ici</Bouton>
              </section>
              <section>
                <h2>Chacun le sien</h2>
                <Porte surEntrer={surEnLigne} />
              </section>
            </div>
          ) : (
            <div className="deux-voies">
              <Bouton onClick={surLocal}>Sur un seul appareil</Bouton>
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
  <svg viewBox="0 0 784 196" aria-hidden="true">
    <path d="M-1400 14 Q392 38 2184 14" fill="none" stroke="#17334a" strokeOpacity=".3" strokeWidth="8" />
    <path d="M-1400 13 Q392 37 2184 13" fill="none" stroke="#fff8e8" strokeWidth="5" />
    {LETTRES.map(([l, t, taille, x, bas], i) => (
      <g key={l} className="lettre" style={{ transformOrigin: `${x}px 26px`, animationDelay: `${i * 0.12}s` }}>
        <text x={x} y={32 + bas} textAnchor="middle" fontSize={taille} fill={motif(t)} stroke={tissu(t).fil} strokeWidth="3" strokeLinejoin="round" paintOrder="stroke">
          {l}
        </text>
        <g transform={`translate(${l === 'n' || l === 'm' ? x - 34 : l === 't' ? x - 6 : x} 9) scale(1.6)`}>
          <Pince x={0} />
        </g>
      </g>
    ))}
  </svg>
);

function Demonstration() {
  const [boite, W, H] = useTaille<HTMLDivElement>();
  const forme = useForme();
  // Debout et assez haut : deux fils de deux, comme dans la partie. Sinon un seul fil.
  const rangs = forme === 'poche' && H > W * 0.62 ? 2 : 1;
  const l = rangs === 2 || forme === 'table' ? EXEMPLES : EXEMPLES.filter((e) => e.texte !== 'Sanglier' && (W > 340 || e.texte !== 'Oie vexée'));
  const colonnes = l.length / rangs;
  const [tournes, setTournes] = useState<ReadonlySet<number>>(new Set());
  useEffect(() => {
    // Une seule fois, l'un après l'autre : l'exemple d'abord, le nombre ensuite.
    const minuteurs = EXEMPLES.map((_, i) => window.setTimeout(() => setTournes((s) => new Set([...s, i])), (mouvementReduit() ? 0 : 1700) + i * 420));
    return () => minuteurs.forEach((m) => window.clearTimeout(m));
  }, []);
  const [cw, ch] = [W / colonnes, H / rangs];
  const w = Math.floor(Math.min(cw - 10, Math.max(230, W * 0.23), ch * 1.35));
  const h = Math.floor(Math.min(ch - 12, w * 0.95));
  return (
    <div className="demo">
      <p className="demo-titre">Un animal plus ou moins dangereux</p>
      <Bout texte="inoffensif" />
      <Bout cent texte="très dangereux" />
      <div className="demo-fil" ref={boite}>
        {W > 0 && <Cordes W={W} H={H} cordes={Array.from({ length: rangs }, (_, r) => ({ y: 9 + ch * r, creux: 5 }))} />}
        {w > 0 &&
          h > 30 &&
          l.map((e, i) => (
            <button
              key={e.texte}
              type="button"
              className="place"
              style={{ width: w, height: h, transform: `translate(${cw * (i % colonnes) + (cw - w) / 2}px, ${ch * Math.floor(i / colonnes) + 4}px)` }}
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
              <Linge id={i} t={e.t} w={w} h={h} texte={e.texte} nombre={e.nombre} retourne={tournes.has(i)} mini={forme === 'table' ? 16 : 14} coupe={h < 92 ? 'torchon' : (['tee', 'torchon', 'debardeur', 'drap'] as const)[i]!} />
            </button>
          ))}
      </div>
    </div>
  );
}
