/** Un réglage : on épingle ce qu'on veut. */
import { useId, type ReactNode } from 'react';

export function Choix<T extends string | number>({
  titre,
  aide,
  valeur,
  choix,
  surChoix,
  bloque = false,
}: {
  titre: string;
  aide?: ReactNode;
  valeur: T;
  choix: readonly { v: T; nom: string; lu?: string }[];
  surChoix: (v: T) => void;
  bloque?: boolean;
}) {
  const id = useId();
  return (
    <fieldset className="choix" disabled={bloque}>
      <legend>{titre}</legend>
      <div className="choix-ligne">
        {choix.map((c) => (
          <label key={String(c.v)} className={c.v === valeur ? 'pris' : ''}>
            <input type="radio" name={id} checked={c.v === valeur} onChange={() => surChoix(c.v)} aria-label={c.lu ?? c.nom} />
            <span>{c.nom}</span>
          </label>
        ))}
      </div>
      {aide && <p className="aide">{aide}</p>}
    </fieldset>
  );
}

export function Case({ titre, aide, valeur, surChoix, bloque = false }: { titre: string; aide?: ReactNode; valeur: boolean; surChoix: (v: boolean) => void; bloque?: boolean }) {
  return (
    <label className="case">
      <input type="checkbox" checked={valeur} disabled={bloque} onChange={(e) => surChoix(e.target.checked)} />
      <Boite />
      <span>
        {titre}
        {aide && <small>{aide}</small>}
      </span>
    </label>
  );
}

export const Boite = () => (
  <svg className="boite" viewBox="0 0 34 34" aria-hidden="true">
    <rect className="boite-bord" x="4" y="4" width="26" height="26" rx="3" />
    <path className="boite-trait" pathLength="1" d="M10 18 L15 23 L25 11" />
  </svg>
);
