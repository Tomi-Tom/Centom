/** Un échantillon de tissu coupé aux ciseaux à cranter : le signe de chacun. Le prénom est toujours à côté, ou lu. */
import { motif, tissu } from '../lib/tissus.js';

const CRANS = 8;
/** Un carré de 40 aux bords en dents de scie. */
const contour = ((): string => {
  const pas = 40 / CRANS;
  const p: string[] = [];
  for (let i = 0; i < CRANS; i++) p.push(`${i * pas},1.6`, `${(i + 0.5) * pas},0`);
  for (let i = 0; i < CRANS; i++) p.push(`38.4,${i * pas}`, `40,${(i + 0.5) * pas}`);
  for (let i = CRANS; i > 0; i--) p.push(`${i * pas},38.4`, `${(i - 0.5) * pas},40`);
  for (let i = CRANS; i > 0; i--) p.push(`1.6,${i * pas}`, `0,${(i - 0.5) * pas}`);
  return p.join(' ');
})();

export function Echantillon({ t, className = '' }: { t: number; className?: string }) {
  return (
    <svg className={`echantillon ${className}`} viewBox="-1 -1 42 42" aria-hidden="true" data-tissu={tissu(t).nom}>
      <polygon points={contour} fill={motif(t)} stroke={tissu(t).fil} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}
