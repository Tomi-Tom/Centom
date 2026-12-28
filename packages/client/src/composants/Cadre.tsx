/** Le haut des écrans hors partie : le retour à gauche, le son à droite, la rue derrière. */
import { BoutonSon } from '@tombp/arcade';
import { useMemo, type ReactNode } from 'react';

import { useForme } from '../lib/ecran.js';
import { Rue, repartir, type Voisin } from './Rue.js';

/** Personne n'est encore là : quelques rideaux aux fenêtres, sans prénom. */
const RIDEAUX: Voisin[] = [3, 4, 2, 1, 6, 8, 9, 7].map((t, i) => ({ id: i, nom: '', t }));

export function Cadre({ className = '', surRetour, retour = 'Retour', gauche, voisins, children }: { className?: string; surRetour?: () => void; retour?: string; gauche?: ReactNode; voisins?: readonly Voisin[]; children: ReactNode }) {
  const table = useForme() === 'table';
  const [a, b] = useMemo(() => (table ? repartir(voisins ?? RIDEAUX) : [null, null]), [table, voisins]);
  return (
    <div className={`ecran ${className}`} data-rideaux={!voisins || undefined}>
      <Rue gauche={a} droite={b} />
      <header className="barre-simple">
        {gauche ?? (
          <button type="button" className="retour" onClick={surRetour}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 4 L6 12 L14 20" />
            </svg>
            {retour}
          </button>
        )}
        <BoutonSon />
      </header>
      {children}
    </div>
  );
}
