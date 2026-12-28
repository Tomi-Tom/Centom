/** Pendant la partie : les règles, le son, partir. */
import { BoutonSon } from '@tombp/arcade';
import { useState, type ReactNode } from 'react';

import { Bouton } from './Bouton.js';
import { Feuillet } from './Feuillet.js';

export function Menu({
  surFermer,
  surRegles,
  sorties,
  children,
}: {
  surFermer: () => void;
  surRegles: () => void;
  /** Partir : chaque sortie dit ce qu'elle fait, et la dangereuse demande une seconde fois. */
  sorties: { nom: string; aide: string; confirmer?: string; faire: () => void }[];
  children?: ReactNode;
}) {
  const [sur, setSur] = useState<string | null>(null);
  return (
    <Feuillet titre="Pause" surFermer={surFermer}>
      {children}
      <div className="reglage-son">
        <span>Le son</span>
        <BoutonSon />
      </div>
      <div className="sorties">
        <Bouton genre="ruban" onClick={surRegles}>
          Comment on joue
        </Bouton>
        {sorties.map((s) => (
          <div key={s.nom}>
            <Bouton genre="ruban" onClick={() => (s.confirmer && sur !== s.nom ? setSur(s.nom) : s.faire())}>
              {s.confirmer && sur === s.nom ? s.confirmer : s.nom}
            </Bouton>
            <small>{s.aide}</small>
          </div>
        ))}
      </div>
    </Feuillet>
  );
}
