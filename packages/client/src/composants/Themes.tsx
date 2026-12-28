/** « Les thèmes » : tout ce qui existe, par familles et par univers, et ce qu'on coche. */
import type { Options } from '@centom/engine';
import { useEffect, useMemo, useState } from 'react';

import { pluriel, typo } from '../lib/textes.js';
import { Bouton } from './Bouton.js';
import { Boite } from './Choix.js';
import { Feuillet } from './Feuillet.js';

const combien = (n: number) => pluriel(n, 'thème').replace(' ', '\u00a0');

type Reserve = typeof import('@centom/engine/mots');
type Source = Reserve['FAMILLES_SOURCES'][number];

const plat = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** On montre de quoi se faire une idée, pas toute la soirée. */
const APERCU = 5;

export function Themes({ options, surOptions, surFermer }: { options: Options; surOptions?: ((o: Options) => void) | undefined; surFermer: () => void }) {
  const [m, setM] = useState<Reserve | null>(null);
  const [rate, setRate] = useState(false);
  useEffect(() => void import('@centom/engine/mots').then(setM).catch(() => setRate(true)), []);
  return (
    <Feuillet
      titre="Les thèmes"
      className="grand"
      surFermer={surFermer}
      pied={<Bouton onClick={surFermer}>{surOptions ? 'Garder ces thèmes' : 'Fermer'}</Bouton>}
    >
      {m ? <Rayonnage m={m} options={options} surOptions={surOptions} /> : <p className="aide">{rate ? 'Les thèmes ne sont pas arrivés. Vérifie ta connexion et rouvre cette page.' : 'On sort les thèmes de l’armoire…'}</p>}
    </Feuillet>
  );
}

function Rayonnage({ m, options, surOptions }: { m: Reserve; options: Options; surOptions?: ((o: Options) => void) | undefined }) {
  const [cherche, setCherche] = useState('');
  const [ouvert, setOuvert] = useState<string | null>(null);
  const mots = useMemo(() => m.compterMots(), [m]);
  const coches = useMemo(() => new Set(m.sujetsChoisis(options.sujets)), [m, options.sujets]);
  const total = m.compterThemes(options.sujets, options.reponses === 'mots');
  const cocher = (ids: readonly string[], oui: boolean) => {
    const s = new Set(coches);
    for (const id of ids) if (oui) s.add(id); else s.delete(id);
    const l = m.IDS_SOURCES.filter((id) => s.has(id));
    // Tout décocher ne veut rien dire : on revient aux familles de départ.
    const depart = l.length === 0 || (l.length === m.SOURCES_DEPART.length && l.every((id) => m.SOURCES_DEPART.includes(id)));
    surOptions?.({ ...options, sujets: depart ? [] : l });
  };
  const q = plat(cherche.trim());
  const garde = (s: Source) => q === '' || plat(s.nom).includes(q) || (s.id.startsWith('f:') && s.themes.some((t) => plat(t.titre).includes(q)));
  const familles = m.FAMILLES_SOURCES.filter(garde);
  const etageres = m.ETAGERES.map((e) => ({ ...e, sources: e.sources.filter(garde) })).filter((e) => e.sources.length > 0);
  const ligne = (s: Source) => (
    <li key={s.id}>
      <label className="case">
        <input type="checkbox" checked={coches.has(s.id)} disabled={!surOptions} onChange={(e) => cocher([s.id], e.target.checked)} />
        <Boite />
        <span>
          {typo(s.nom)}
          <small>{s.aide ? typo(`${s.aide} ${combien(s.themes.length)}.`) : combien(s.themes.length)}</small>
        </span>
      </label>
      <button type="button" className="lien voir" aria-expanded={ouvert === s.id} aria-label={typo(`Voir des exemples de ${s.nom}`)} onClick={() => setOuvert((o) => (o === s.id ? null : s.id))}>
        {ouvert === s.id ? 'Cacher' : 'Voir'}
      </button>
      {ouvert === s.id && (
        <ul className="extrait">
          {s.themes.slice(0, APERCU).map((t) => (
            <li key={t.id}>
              <strong>{typo(t.titre)}</strong>
              {typo(`, de « ${t.bas} » à « ${t.haut} »`)}
            </li>
          ))}
          {s.themes.length > APERCU && <li>{`Et ${s.themes.length - APERCU} autres, à découvrir en jouant.`}</li>}
          {s.id.startsWith('u:') && <li>{typo(`Des mots comme ${m.motsDuRayon(s.id.slice(2)).slice(0, 6).join(', ')}.`)}</li>}
        </ul>
      )}
    </li>
  );
  return (
    <div className="rayonnage">
      <p className="total">
        <strong>{total.toLocaleString('fr-FR')}</strong> thèmes cochés, et {mots.toLocaleString('fr-FR')} mots pour les idées. Un thème sorti ne revient pas de la soirée.
      </p>
      <label className="recherche">
        <span>Chercher</span>
        <input type="search" value={cherche} onChange={(e) => setCherche(e.target.value)} placeholder="monstres, rugby, One Piece" autoComplete="off" />
      </label>
      {surOptions && options.sujets.length > 0 && (
        <button type="button" className="lien" onClick={() => surOptions({ ...options, sujets: [] })}>
          Revenir aux thèmes de départ
        </button>
      )}
      {familles.length + etageres.length === 0 && <p className="aide">Rien à ce nom. Essaie un mot plus court.</p>}
      {familles.length > 0 && <ul className="familles">{familles.map(ligne)}</ul>}
      {etageres.length > 0 && (
        <>
          <h3>Pour les passionnés</h3>
          <p className="aide">Chaque univers a ses thèmes. À cocher si toute la table le connaît.</p>
        </>
      )}
      {etageres.map((e) => {
        const pris = e.sources.filter((s) => coches.has(s.id)).length;
        return (
          <details key={e.id} className="rayon" open={q !== '' || undefined}>
            <summary>
              <strong>{e.nom}</strong>
              <span>
                {pris} sur {e.sources.length}
              </span>
            </summary>
            {surOptions && !q && (
              <button type="button" className="lien" onClick={() => cocher(e.sources.map((s) => s.id), pris < e.sources.length)}>
                {pris < e.sources.length ? 'Tout cocher' : 'Tout décocher'}
              </button>
            )}
            <ul>{e.sources.map(ligne)}</ul>
          </details>
        );
      })}
    </div>
  );
}
