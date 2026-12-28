/**
 * L'étiquette de lavage : le nombre secret est dessus, comme une température. Repliée, elle
 * ne contient rien dans la page ; il faut la maintenir pour qu'elle s'ouvre.
 */
import type { MonLinge } from '@centom/engine';

import { useClavier } from '../lib/ecran.js';
import { useMaintien } from '../lib/maintien.js';
import { useToucheMaintenue } from '../lib/raccourcis.js';
import { sons } from '../lib/sons.js';
import { typo } from '../lib/textes.js';
import { Bac } from './Linge.js';

export function Etiquette({ linge, titre, petite = false, touche = false, surLue }: { linge: readonly MonLinge[]; titre: string; petite?: boolean; touche?: boolean; surLue?: () => void }) {
  const maintien = useMaintien(() => {
    sons.etiquette();
    surLue?.();
  });
  const clavier = useClavier();
  useToucheMaintenue(maintien, touche && clavier);
  const seul = linge.length === 1 ? linge[0]! : null;
  return (
    <div className="etiquette" data-ouverte={maintien.ouvert || undefined} data-petite={petite || undefined} data-nombres={linge.length}>
      <button type="button" className="etiquette-prise" {...maintien.prise} aria-label={typo(`${titre} : maintenir pour lire`)}>
        <Soin />
        <span className="etiquette-titre">{titre}</span>
        {touche && clavier && <kbd>M</kbd>}
      </button>
      {maintien.ouvert && (
        <div className="etiquette-dedans" role="status">
          {seul && !petite ? (
            <>
              <Bac n={seul.nombre} taille={64} />
              <span className="sr-only etiquette-nombre">{seul.nombre}</span>
              <Echelle n={seul.nombre} />
            </>
          ) : (
            <ul>
              {linge.map((v) => (
                <li key={v.id}>
                  <Bac n={v.nombre} taille={34} />
                  <span className="sr-only etiquette-nombre">{v.nombre}</span>
                  <span>{v.texte || 'pas encore écrit'}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** Où tombe ce nombre entre 1 et 100 : on se représente mieux une distance qu'un chiffre. */
const Echelle = ({ n }: { n: number }) => (
  <span className="echelle" aria-hidden="true">
    <b>1</b>
    <i>
      <em style={{ left: `${n}%` }} />
    </i>
    <b>100</b>
  </span>
);

/** Le bac vide des étiquettes, avec un point d'interrogation : le secret est dessous. */
const Soin = () => <Bac n="?" taille={24} />;
