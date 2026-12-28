/** Le bouton principal est une étiquette tissée, cousue sur ses quatre côtés. Le bouton discret, un ruban de coton. */
import type { ButtonHTMLAttributes, CSSProperties } from 'react';

import { useClavier } from '../lib/ecran.js';
import { tissu } from '../lib/tissus.js';

export interface BoutonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  genre?: 'tisse' | 'ruban';
  /** Le tissu de qui : son bouton prend sa couleur. */
  t?: number | undefined;
  /** La touche qui fait la même chose, écrite dessus quand il y a un clavier. */
  touche?: string | undefined;
}

export function Bouton({ genre = 'tisse', t, touche, className = '', children, ...reste }: BoutonProps) {
  const clavier = useClavier();
  const s = t === undefined ? null : tissu(t);
  return (
    <button type="button" className={`bouton ${genre} ${className}`} style={s ? ({ '--corps': s.corps, '--sur': s.encre, '--couture': s.encre, '--pli': s.fil } as CSSProperties) : undefined} {...reste}>
      <span className="bouton-texte">{children}</span>
      {touche && clavier && <kbd>{touche}</kbd>}
    </button>
  );
}
