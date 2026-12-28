/** Les deux bouts du fil : des numéros de maison émaillés, 1 et 100, et ce qu'ils veulent dire. */
import type { Theme } from '@centom/engine';

import { typo } from '../lib/textes.js';

export const Bout = ({ cent = false, texte }: { cent?: boolean; texte: string }) => (
  <p className={`bout ${cent ? 'cent' : 'un'}`}>
    <b>{cent ? '100' : '1'}</b>
    <span>{typo(texte)}</span>
  </p>
);
export const Bouts = ({ theme }: { theme: Theme }) => (
  <div className="bouts">
    <Bout texte={theme.bas} />
    <Bout cent texte={theme.haut} />
  </div>
);

/** Les pinces qui restent : autant de fautes permises. */
export function Pinces({ n, max }: { n: number; max: number }) {
  return (
    <div className="vies" role="img" aria-label={`${n} pince${n > 1 ? 's' : ''} sur ${max}`} data-reste={n}>
      <svg viewBox="0 0 12 25" aria-hidden="true">
        <g transform="translate(6 1)">
          <path d="M-4.2 0 H-0.5 L-0.8 23 L-3.2 23 Z" fill="#e9b872" stroke="#8a5a22" strokeWidth=".9" />
          <path d="M4.2 0 H0.5 L0.8 23 L3.2 23 Z" fill="#d69a4e" stroke="#8a5a22" strokeWidth=".9" />
          <rect x="-4.6" y="9" width="9.2" height="3" rx="1" fill="#7e8b96" />
        </g>
      </svg>
      <strong key={n}>{n}</strong>
    </div>
  );
}
