/** Avant de commencer : le code écrit en grand, qui est là, et les réglages. */
import { JOUEURS_MAX, JOUEURS_MIN } from '@centom/engine';
import type { MessageClient, VueSalon } from '@centom/server/protocole';
import { useMemo, useState, type ReactNode } from 'react';

import { Bouton } from '../composants/Bouton.js';
import { Cadre } from '../composants/Cadre.js';
import { Echantillon } from '../composants/Echantillon.js';
import { Reglages } from '../composants/Reglages.js';
import type { Voisin } from '../composants/Rue.js';
import { Themes } from '../composants/Themes.js';
import { Croix } from '../ecrans/Preparer.js';
import { useForme } from '../lib/ecran.js';
import { ecrireOptions } from '../lib/memoire.js';
import { TISSUS } from '../lib/tissus.js';
import { copier, nomDe, partager, typo } from '../lib/textes.js';
import { lienInvitation } from './adresse.js';

export function Invitation({ code }: { code: string }) {
  const [note, setNote] = useState<string | null>(null);
  const table = useForme() === 'table';
  const lien = lienInvitation(code);
  const inviter = async () => {
    if (table) {
      setNote((await copier(lien)) ? 'Lien copié, tu n’as plus qu’à le coller.' : lien);
      return;
    }
    const r = await partager('Viens étendre le linge avec nous sur Centom.', lien);
    setNote(r === 'copie' ? 'Lien copié, tu n’as plus qu’à le coller.' : r === 'rien' ? lien : null);
  };
  return (
    <div className="invitation">
      <p className="code" aria-label={`Code de la partie : ${[...code].join(' ')}`}>
        {[...code].map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </p>
      <Bouton genre="ruban" onClick={() => void inviter()}>
        {table ? 'Copier le lien' : 'Envoyer le lien'}
      </Bouton>
      {note && (
        <p className="aide" role="status">
          {note}
        </p>
      )}
    </div>
  );
}

export function Assis({ vue, envoyer }: { vue: VueSalon; envoyer: (m: MessageClient) => void }) {
  const hote = vue.moi === vue.hote;
  return (
    <ul className="assis">
      {vue.membres.map((m) => (
        <li key={m.id} className={m.connecte ? '' : 'absent'}>
          <Echantillon t={m.tissu} />
          <span className="nom">
            {m.nom}
            <small>{!m.connecte ? 'absent' : m.id === vue.moi ? 'toi' : m.id === vue.hote ? 'mène la partie' : ''}</small>
          </span>
          {hote && m.id !== vue.moi && (
            <button type="button" className="oter" aria-label={`Retirer ${m.nom}`} onClick={() => envoyer({ t: 'expulser', id: m.id })}>
              <Croix />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Salle({ vue, envoyer, erreur, bandeau, surPartir }: { vue: VueSalon; envoyer: (m: MessageClient) => void; erreur: string | null; bandeau: ReactNode; surPartir: () => void }) {
  const [themes, setThemes] = useState(false);
  const hote = vue.moi === vue.hote;
  const la = vue.membres.filter((m) => m.connecte).length;
  const manque = JOUEURS_MIN - la;
  const regler = (options: VueSalon['options']) => {
    ecrireOptions(options);
    envoyer({ t: 'options', options });
  };
  const monTissu = vue.membres.find((m) => m.id === vue.moi)?.tissu;
  const nomHote = vue.membres.find((m) => m.id === vue.hote)?.nom ?? '…';
  const voisins = useMemo<Voisin[]>(() => vue.membres.map((m) => ({ id: m.id, nom: m.nom, t: m.tissu, etat: m.connecte ? 'attend' : 'parti', note: m.connecte ? '' : 'absent', moi: m.id === vue.moi })), [vue.membres, vue.moi]);
  return (
    <Cadre className="salle en-ligne" surRetour={surPartir} retour="Quitter" voisins={voisins}>
      {bandeau}
      <main>
        <section className="registre">
          <h1>La partie est ouverte</h1>
          <Invitation code={vue.code} />
          <Assis vue={vue} envoyer={envoyer} />
          {vue.membres.length < JOUEURS_MAX && <p className="aide places">{typo(manque > 0 ? 'Encore une personne et on peut jouer.' : `On peut jouer, ou attendre du monde : jusqu’à ${JOUEURS_MAX}.`)}</p>}
          <fieldset className="tissus">
            <legend>Ton tissu</legend>
            {TISSUS.map((s, i) => {
              const pris = vue.membres.some((m) => m.tissu === i && m.id !== vue.moi);
              return (
                <button key={s.nom} type="button" className="choisir-tissu" aria-pressed={i === monTissu} disabled={pris} aria-label={`${s.nom}${pris ? ', pris' : ''}`} onClick={() => envoyer({ t: 'tissu', tissu: i })}>
                  <Echantillon t={i} />
                </button>
              );
            })}
          </fieldset>
        </section>
        <Reglages options={vue.options} surOptions={regler} joueurs={la} surThemes={() => setThemes(true)} lecture={!hote} />
        <div className="depart">
          {erreur && (
            <p className="erreur" role="alert">
              {typo(erreur)}
            </p>
          )}
          {hote ? (
            <Bouton disabled={manque > 0} onClick={() => envoyer({ t: 'commencer' })}>
              Tendre le fil
            </Bouton>
          ) : (
            <p className="attente-hote">{typo(`${nomHote} lance la partie quand tout le monde est là.`)}</p>
          )}
        </div>
      </main>
      {themes && <Themes options={vue.options} surOptions={hote ? regler : undefined} surFermer={() => setThemes(false)} />}
    </Cadre>
  );
}

export const nomHoteDe = (vue: VueSalon): string => vue.membres.find((m) => m.id === vue.hote)?.nom ?? (vue.partie ? nomDe(vue.partie, vue.hote) : '…');
