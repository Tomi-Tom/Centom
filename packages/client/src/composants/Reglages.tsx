/**
 * Les réglages : trois questions toujours visibles, le reste replié. Chaque groupe dit en une
 * ligne ce qui est choisi. On peut lancer une partie sans y toucher.
 */
import { DUREES, JOUEURS_MIN, MANCHES_POSSIBLES, VIES_POSSIBLES, parPersonneMax, programme, viesDepart, type Options } from '@centom/engine';
import { useEffect, useState, type ReactNode } from 'react';

import { pluriel, typo } from '../lib/textes.js';
import { Case, Choix } from './Choix.js';

export interface ReglagesProps {
  options: Options;
  surOptions: (o: Options) => void;
  joueurs: number;
  surThemes: () => void;
  /** On regarde les réglages d'un autre. */
  lecture?: boolean;
}

/** Thèmes et mots pèsent leur poids : ils n'arrivent que lorsqu'on en a besoin. */
export function useCompteThemes(o: Options): number | null {
  const [n, setN] = useState<number | null>(null);
  const cle = JSON.stringify([o.sujets, o.reponses]);
  useEffect(() => {
    let la = true;
    void import('@centom/engine/mots').then((m) => la && setN(m.compterThemes(o.sujets, o.reponses === 'mots'))).catch(() => undefined);
    return () => {
      la = false;
    };
  }, [cle]);
  return n;
}

export function Reglages({ options: o, surOptions, joueurs, surThemes, lecture = false }: ReglagesProps) {
  const mettre = (p: Partial<Options>) => surOptions({ ...o, ...p });
  const n = Math.max(JOUEURS_MIN, joueurs);
  const max = parPersonneMax(n);
  const themes = useCompteThemes(o);
  const { chacun } = programme(o, n, 1);
  const vies = viesDepart(o, n);
  const c = { bloque: lecture };
  const nbs = [1, 2, 3, 4].filter((v) => v <= max || v === o.parPersonne);
  return (
    <div className="reglages">
      <h2>Les réglages</h2>
      <Choix {...c} titre="Manches" valeur={o.manches} surChoix={(manches) => mettre({ manches })} choix={MANCHES_POSSIBLES.map((v) => ({ v: v as number, nom: String(v), lu: pluriel(v, 'manche') }))} />
      <Choix
        {...c}
        titre="Les exemples"
        valeur={o.reponses}
        surChoix={(reponses) => mettre({ reponses })}
        choix={[
          { v: 'libres' as Options['reponses'], nom: 'on les invente' },
          { v: 'mots' as const, nom: 'on choisit un mot' },
        ]}
        aide={o.reponses === 'mots' ? 'Cinq mots au choix pour chaque nombre : rien à taper, idéal avec des enfants.' : 'Chacun écrit le sien. Si tu sèches, demande une idée.'}
      />
      <Groupe titre="Les thèmes" resume={`${themes === null ? 'des centaines' : themes.toLocaleString('fr-FR')} thèmes${o.sujets.length ? ', à ta façon' : ', pour toute la famille'}`}>
        <p className="aide">Les bêtes, la cuisine, l’absurde, des univers de passionnés, et un rayon piquant à cocher.</p>
        <button type="button" className="lien" onClick={surThemes}>
          {lecture ? 'Voir les thèmes' : 'Choisir les thèmes'}
        </button>
      </Groupe>
      <Groupe titre="La difficulté" resume={`${pluriel(chacun, 'nombre')} chacun, ${pluriel(vies, 'pince')}${o.corse && o.manches > 1 ? ', ça se corse' : ''}`}>
        <Choix
          {...c}
          titre="Nombres par personne"
          valeur={o.parPersonne}
          surChoix={(parPersonne) => mettre({ parPersonne })}
          choix={[{ v: 0, nom: 'selon la table', lu: 'Selon le nombre de personnes' }, ...nbs.map((v) => ({ v, nom: String(v), lu: `${pluriel(v, 'nombre')} chacun` }))]}
          aide={typo(o.parPersonne > max ? `À ${n}, ce sera ${max} : le fil porte douze vêtements.` : o.parPersonne === 0 ? `À ${n}, on commence avec ${chacun}.` : 'Le fil porte douze vêtements au plus.')}
        />
        <Choix {...c} titre="Pinces au départ" valeur={o.vies} surChoix={(v) => mettre({ vies: v })} choix={VIES_POSSIBLES.map((v) => ({ v: v as number, nom: v === 0 ? 'selon la table' : String(v), lu: v === 0 ? 'Selon la table' : pluriel(v, 'pince') }))} aide={typo(o.vies === 0 ? `À ${n}, vous en aurez ${vies}. Une faute, une pince.` : 'Une faute, une pince.')} />
        <Case titre="Les manches se corsent" aide="Des nombres d’abord espacés, puis un de plus chacun, puis tous serrés." valeur={o.corse} bloque={lecture} surChoix={(corse) => mettre({ corse })} />
        <Case titre="Un fil parfait rend une pince" valeur={o.regain} bloque={lecture} surChoix={(regain) => mettre({ regain })} />
      </Groupe>
      <Groupe titre="La façon de ranger" resume={`${o.pose === 'ensemble' ? 'tous ensemble à la fin' : 'chacun son tour, puis ensemble'}, ${o.temps === 'libre' ? 'sans chrono' : o.temps}`}>
        <Choix
          {...c}
          titre="On étend"
          valeur={o.pose}
          surChoix={(pose) => mettre({ pose })}
          choix={[
            { v: 'ensemble' as Options['pose'], nom: 'tout d’un coup' },
            { v: 'tour' as const, nom: 'chacun son tour' },
          ]}
          aide={o.pose === 'ensemble' ? 'On écrit tous en même temps, puis on range.' : 'On voit le linge des autres avant de choisir son exemple et sa place.'}
        />
        <Choix
          {...c}
          titre="Le temps"
          valeur={o.temps}
          surChoix={(temps) => mettre({ temps })}
          choix={[
            { v: 'libre' as Options['temps'], nom: 'libre' },
            { v: 'tranquille' as const, nom: 'tranquille' },
            { v: 'vif' as const, nom: 'vif' },
          ]}
          aide={o.temps === 'libre' ? 'On prend le temps de discuter.' : `${DUREES[o.temps].ecriture} s pour un exemple, ${DUREES[o.temps].rangement} s pour ranger.`}
        />
      </Groupe>
    </div>
  );
}

function Groupe({ titre, resume, children }: { titre: string; resume: string; children: ReactNode }) {
  return (
    <details className="groupe">
      <summary>
        <strong>{titre}</strong>
        <span>{typo(resume)}</span>
      </summary>
      <div className="groupe-dedans">{children}</div>
    </details>
  );
}
