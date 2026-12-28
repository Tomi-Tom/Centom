/** Un seul appareil : qui joue, dans quel tissu, et les réglages. */
import { ErreurCentom, JOUEURS_MAX, JOUEURS_MIN, NOM_MAX, cleNom, type Options } from '@centom/engine';
import { useMemo, useRef, useState, type FormEvent } from 'react';

import { Bouton } from '../composants/Bouton.js';
import { Cadre } from '../composants/Cadre.js';
import { Echantillon } from '../composants/Echantillon.js';
import { Reglages } from '../composants/Reglages.js';
import type { Voisin } from '../composants/Rue.js';
import { Themes } from '../composants/Themes.js';
import { useForme } from '../lib/ecran.js';
import { ecrireConvives, ecrireOptions, lireConvives, lireOptions, type Convive } from '../lib/memoire.js';
import { useRetour } from '../lib/retour.js';
import { TISSUS } from '../lib/tissus.js';
import { pluriel, typo } from '../lib/textes.js';

/** On propose trois lignes : à deux on en laisse une vide, à dix on en ajoute. */
const LIGNES = 3;

const libre = (l: readonly Convive[], depuis = 0): number => {
  for (let k = 0; k < TISSUS.length; k++) {
    const s = (depuis + k) % TISSUS.length;
    if (!l.some((c) => c.tissu === s)) return s;
  }
  return depuis;
};

export function Preparer({ surJouer, surRetour }: { surJouer: (l: Convive[], o: Options) => Promise<void>; surRetour: () => void }) {
  const [convives, setConvives] = useState<Convive[]>(() => {
    const l = lireConvives();
    while (l.length < LIGNES) l.push({ nom: '', tissu: libre(l, 1) });
    return l;
  });
  const [options, setOptions] = useState(lireOptions);
  const [themes, setThemes] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const grand = useForme() === 'table';
  const liste = useRef<HTMLOListElement>(null);
  useRetour(surRetour);
  const regler = (o: Options) => {
    setOptions(o);
    ecrireOptions(o);
  };
  const changer = (i: number, p: Partial<Convive>) => {
    setErreur(null);
    setConvives((l) => l.map((c, k) => (k === i ? { ...c, ...p } : c)));
  };
  const vers = (i: number) => window.setTimeout(() => liste.current?.querySelectorAll('input')[i]?.focus(), 0);
  const ajouter = () => {
    setConvives((l) => (l.length < JOUEURS_MAX ? [...l, { nom: '', tissu: libre(l, 1) }] : l));
    vers(convives.length);
  };
  const presents = convives.filter((c) => c.nom.trim() !== '');
  // Sur grand écran, chacun apparaît à sa fenêtre dès qu'on écrit son prénom.
  const voisins = useMemo<Voisin[]>(() => presents.map((c, i) => ({ id: i, nom: c.nom.trim(), t: c.tissu, etat: 'attend', note: '' })), [JSON.stringify(presents)]);
  const jouer = async (e?: FormEvent) => {
    e?.preventDefault();
    const cles = presents.map((c) => cleNom(c.nom));
    const double = cles.findIndex((c, i) => cles.indexOf(c) !== i);
    if (presents.length < JOUEURS_MIN) return setErreur(`Il faut être au moins ${JOUEURS_MIN} : il manque ${pluriel(JOUEURS_MIN - presents.length, 'prénom')}.`);
    if (double >= 0) return setErreur(`Il y a deux « ${presents[double]!.nom.trim()} » : change un des deux prénoms.`);
    setErreur(null);
    setOccupe(true);
    ecrireConvives(presents);
    try {
      await surJouer(presents, options);
    } catch (x) {
      setOccupe(false);
      setErreur(x instanceof ErreurCentom ? x.message : 'Les thèmes ne sont pas arrivés. Vérifie ta connexion et réessaie.');
    }
  };
  return (
    <Cadre className="salle" surRetour={surRetour} voisins={voisins}>
      <main>
        <form className="registre" onSubmit={(e) => void jouer(e)}>
          <h1>{typo('Qui étend le linge ?')}</h1>
          <p className="aide">{typo(`De ${JOUEURS_MIN} à ${JOUEURS_MAX}. ${grand ? 'Clique sur' : 'Touche'} un tissu pour en changer.`)}</p>
          <ol ref={liste}>
            {convives.map((c, i) => (
              <li key={i}>
                <button type="button" className="choisir-tissu" onClick={() => changer(i, { tissu: libre(convives, c.tissu + 1) })} aria-label={`Tissu ${TISSUS[c.tissu]!.nom}. En changer.`}>
                  <Echantillon t={c.tissu} />
                </button>
                <input
                  value={c.nom}
                  maxLength={NOM_MAX}
                  aria-label={`Prénom ${i + 1}`}
                  placeholder={i < JOUEURS_MIN ? `Prénom ${i + 1}` : 'Et encore ?'}
                  autoComplete="off"
                  autoCapitalize="words"
                  spellCheck={false}
                  enterKeyHint="next"
                  onChange={(e) => changer(i, { nom: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || c.nom.trim() === '') return;
                    e.preventDefault();
                    if (i + 1 < convives.length) vers(i + 1);
                    else ajouter();
                  }}
                />
                {convives.length > LIGNES && (
                  <button type="button" className="oter" aria-label={`Retirer ${c.nom || `le prénom ${i + 1}`}`} onClick={() => setConvives((l) => l.filter((_, k) => k !== i))}>
                    <Croix />
                  </button>
                )}
              </li>
            ))}
          </ol>
          {convives.length < JOUEURS_MAX && (
            <button type="button" className="lien" onClick={ajouter}>
              Ajouter quelqu’un
            </button>
          )}
        </form>
        <Reglages options={options} surOptions={regler} joueurs={presents.length} surThemes={() => setThemes(true)} />
        <div className="depart">
          {erreur && (
            <p className="erreur" role="alert">
              {typo(erreur)}
            </p>
          )}
          <Bouton onClick={() => void jouer()} disabled={occupe}>
            Tendre le fil
          </Bouton>
        </div>
      </main>
      {themes && <Themes options={options} surOptions={regler} surFermer={() => setThemes(false)} />}
    </Cadre>
  );
}

export const Croix = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6 L18 18 M18 6 L6 18" />
  </svg>
);
