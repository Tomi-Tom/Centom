/**
 * Donner son exemple : on écrit directement sur le linge. Avec les mots de la réserve, on en
 * choisit un ; en réponses libres, les mêmes mots servent d'idées à qui sèche.
 */
import { EXEMPLE_MAX, ditUnNombre, type MonLinge, type Theme } from '@centom/engine';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { useTaille, type Forme } from '../lib/ecran.js';
import { sons } from '../lib/sons.js';
import { ajuster, lignes } from '../lib/tendre.js';
import { typo } from '../lib/textes.js';
import { Bouton } from './Bouton.js';
import { Etiquette } from './Etiquette.js';
import { Cordes } from './Fil.js';
import { Linge } from './Linge.js';

export function Ecrire({
  linge,
  theme,
  t,
  forme,
  titre,
  avecMots,
  bloque,
  note,
  surEcrire,
  surAutres,
  surLue,
  children,
}: {
  linge: MonLinge;
  theme: Theme;
  t: number;
  forme: Forme;
  titre: string;
  /** On joue avec les mots de la réserve, sans rien taper. */
  avecMots: boolean;
  bloque: boolean;
  note?: string | null;
  surEcrire: (texte: string) => void;
  surAutres: () => void;
  /** L'étiquette vient de s'ouvrir. */
  surLue: () => void;
  /** À côté du bouton : changer de thème. */
  children?: ReactNode;
}) {
  const [texte, setTexte] = useState(linge.texte ?? '');
  const [idees, setIdees] = useState(avecMots);
  const [faute, setFaute] = useState<string | null>(null);
  const champ = useRef<HTMLTextAreaElement>(null);
  const [boite, W, H] = useTaille<HTMLDivElement>();
  const w = Math.floor(forme === 'table' ? Math.min(W * 0.86, H * 1.65) : Math.min(W - 20, 400, H * 2.3));
  const h = Math.floor(Math.min(H - 14, w * (forme === 'poche' ? 0.8 : 0.66)));
  useEffect(() => {
    // Au clavier, on écrit tout de suite. Au doigt, on lit d'abord son étiquette.
    if (forme === 'table' && !avecMots) champ.current?.focus({ preventScroll: true });
  }, [forme, avecMots]);
  // Un champ ne sait pas centrer son texte de haut en bas : on le pousse de la bonne hauteur.
  const ecrit = texte || 'ton exemple';
  const taille = ajuster(ecrit, w - 40, h * 0.58, 18, Math.max(44, w * 0.1));
  const haut = Math.max(4, (h * 0.72 - Math.min(2, lignes(ecrit, taille, w - 40)) * taille * 1.08) / 2);
  const valider = (e?: FormEvent) => {
    e?.preventDefault();
    const propre = texte.trim();
    if (propre === '') return setFaute(avecMots ? 'Choisis un mot.' : 'Donne un exemple.');
    if (!avecMots && ditUnNombre(propre)) return setFaute('Pas de chiffre ni de nombre !');
    sons.etendre();
    surEcrire(propre);
  };
  const choisir = (mot: string) => {
    sons.pincer();
    setFaute(null);
    setTexte(mot);
  };
  const reste = EXEMPLE_MAX - [...texte].length;
  return (
    <form className="ecrire" onSubmit={valider} data-idees={idees || undefined}>
      <div className="ecrire-linge" ref={boite}>
        {W > 0 && <Cordes W={W} H={H} bord={900} cordes={[{ y: 9, creux: 4 }]} />}
        {w > 0 && h > 30 && (
          <Linge id={linge.id} t={t} w={w} h={h} texte={texte} mini={16} coupe="drap">
            {avecMots ? (
              <span className={texte ? 'linge-texte' : 'linge-texte vide'} style={{ fontSize: ajuster(texte || 'ton mot ici', w - 30, h * 0.6, 18, Math.max(44, w * 0.1)) }}>
                {texte || 'ton mot ici'}
              </span>
            ) : (
              <textarea
                ref={champ}
                name="exemple"
                rows={2}
                value={texte}
                maxLength={EXEMPLE_MAX}
                placeholder="ton exemple"
                aria-label={typo(`Ton exemple. ${theme.titre} : à 1, ${theme.bas} ; à 100, ${theme.haut}.`)}
                autoComplete="off"
                autoCapitalize="sentences"
                spellCheck
                enterKeyHint="done"
                style={{ fontSize: taille, paddingTop: haut }}
                onChange={(e) => {
                  setFaute(null);
                  setTexte(e.target.value.replace(/\n/g, ' '));
                }}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  valider();
                }}
              />
            )}
          </Linge>
        )}
        {reste <= 8 && !avecMots && <span className="reste">{reste}</span>}
      </div>
      <Etiquette key={linge.id} linge={[linge]} titre={titre} touche surLue={surLue} />
      {note && <p className="serre">{typo(note)}</p>}
      {idees && (
        <div className="mots" role="group" aria-label="Mots proposés">
          {theme.hasard && <p className="aide">Des mots au hasard, pour débloquer.</p>}
          {linge.mots.map((m) => (
            <button key={m} type="button" className="mot" aria-pressed={m === texte} onClick={() => choisir(m)}>
              {m}
            </button>
          ))}
          {linge.autres && (
            <button type="button" className="mot autres" onClick={surAutres}>
              D’autres mots
            </button>
          )}
        </div>
      )}
      <div className="mains">
        {faute && (
          <p className="erreur" role="alert">
            {typo(faute)}
          </p>
        )}
        <div className="cote-a-cote">
          {!avecMots && !idees && (
            <Bouton genre="ruban" onClick={() => setIdees(true)}>
              {typo('Une idée ?')}
            </Bouton>
          )}
          {children}
        </div>
        <Bouton type="submit" disabled={bloque} touche="Entrée">
          Étendre mon linge
        </Bouton>
      </div>
    </form>
  );
}
