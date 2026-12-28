/** La fin : gagné ou perdu tous ensemble, et tout le linge de la soirée avec ses vrais nombres. */
import type { Souvenir, VuePartie } from '@centom/engine';
import type { CSSProperties, ReactNode } from 'react';

import { Bouton } from '../composants/Bouton.js';
import { Cadre } from '../composants/Cadre.js';
import { tissu } from '../lib/tissus.js';
import { nomDe, pluriel, typo } from '../lib/textes.js';

const nomme = (t: string) => (t ? `« ${t} »` : 'un linge blanc');

/** Le vêtement le plus loin de sa place, de toute la partie. */
export function malentendu(histoire: readonly Souvenir[]): { h: Souvenir; i: number; ecart: number } | null {
  let pire: { h: Souvenir; i: number; ecart: number } | null = null;
  for (const h of histoire) {
    const rang = [...h.fil].sort((a, b) => a.nombre - b.nombre);
    h.fil.forEach((v, i) => {
      const ecart = Math.abs(rang.indexOf(v) - i);
      if (v.faute && (!pire || ecart > pire.ecart)) pire = { h, i, ecart };
    });
  }
  return pire;
}
/** Les deux nombres les plus proches que la table a quand même mis dans le bon ordre. */
export function finesse(histoire: readonly Souvenir[]): [Souvenir['fil'][number], Souvenir['fil'][number]] | null {
  let mieux: [Souvenir['fil'][number], Souvenir['fil'][number]] | null = null;
  for (const h of histoire)
    for (let i = 1; i < h.fil.length; i++) {
      const [a, b] = [h.fil[i - 1]!, h.fil[i]!];
      if (a.faute || b.faute || b.nombre < a.nombre || a.de === b.de) continue;
      if (!mieux || b.nombre - a.nombre < mieux[1].nombre - mieux[0].nombre) mieux = [a, b];
    }
  return mieux && mieux[1].nombre - mieux[0].nombre <= 8 ? mieux : null;
}

export function Fin({ vue, surRejouer, surSalle, salle = 'Changer les réglages', surSortir, attente, bandeau }: { vue: VuePartie; surRejouer: (() => void) | null; surSalle: (() => void) | null; salle?: string; surSortir: () => void; attente?: string; bandeau?: ReactNode }) {
  const { histoire } = vue;
  const gagne = vue.vies > 0 && histoire.length >= vue.options.manches;
  const interrompue = vue.vies > 0 && !gagne;
  const total = histoire.reduce((n, h) => n + h.fil.length, 0);
  const justes = histoire.reduce((n, h) => n + h.fil.filter((v) => !v.faute).length, 0);
  const pire = malentendu(histoire);
  const fine = finesse(histoire);
  const de = (id: number) => vue.joueurs.find((j) => j.id === id);
  const phrase = (() => {
    if (!pire) return null;
    const v = pire.h.fil[pire.i]!;
    const [g, d] = [pire.h.fil[pire.i - 1], pire.h.fil[pire.i + 1]];
    const ou = g && d ? `entre ${nomme(g.texte)} et ${nomme(d.texte)}` : g ? `après ${nomme(g.texte)}` : d ? `avant ${nomme(d.texte)}` : '';
    return `${nomme(v.texte)} de ${nomDe(vue, v.de)} valait ${v.nombre}, et vous l’aviez mis ${ou}.`;
  })();
  return (
    <Cadre className="fin" surRetour={surSortir} retour="Quitter" voisins={vue.joueurs.filter((j) => !j.parti).map((j) => ({ id: j.id, nom: j.nom, t: j.tissu, etat: gagne ? 'pret' : 'attend', note: '' }))}>
      {bandeau}
      <main>
        <div className="verdict">
          <h1>{typo(gagne ? 'Tout est sec !' : interrompue ? 'On replie.' : 'Plus une pince !')}</h1>
          <p>
            {typo(
              gagne
                ? `Vous allez au bout avec ${pluriel(vue.vies, 'pince')}.`
                : interrompue
                  ? 'La partie s’arrête là, il n’y a plus assez de monde.'
                  : `Le linge est par terre à la manche ${histoire.length} sur ${vue.options.manches}.`,
            )}{' '}
            {total > 0 && typo(`${justes} vêtements sur ${total} étaient à leur place.`)}
          </p>
        </div>
        {(phrase || fine) && (
          <div className="faits">
            {phrase && (
              <p>
                <strong>Le plus beau malentendu</strong> {typo(phrase)}
              </p>
            )}
            {fine && (
              <p>
                <strong>Au millimètre</strong> {typo(`${nomme(fine[0].texte)} à ${fine[0].nombre} juste avant ${nomme(fine[1].texte)} à ${fine[1].nombre}.`)}
              </p>
            )}
          </div>
        )}
        <div className="soiree" data-n={histoire.length}>
          {histoire.map((h, k) => (
            <section key={k}>
              <h2 className="plaque">{typo(h.theme.titre)}</h2>
              <p className="soiree-bouts">{typo(`De « ${h.theme.bas} » à « ${h.theme.haut} »`)}</p>
              <ol>
                {[...h.fil]
                  .sort((a, b) => a.nombre - b.nombre)
                  .map((v, i) => {
                    const t = tissu(de(v.de)?.tissu ?? 0);
                    return (
                      <li key={i} data-faute={v.faute || undefined} style={{ '--corps': t.corps, '--sur': t.encre, '--pli': t.fil } as CSSProperties}>
                        <b>{v.nombre}</b>
                        <span className="exemple">{v.texte || 'rien d’écrit'}</span>
                        <span className="nom">{nomDe(vue, v.de)}</span>
                        {v.faute && <span className="faute">mal placé</span>}
                      </li>
                    );
                  })}
              </ol>
            </section>
          ))}
        </div>
        <div className="depart">
          {surRejouer ? <Bouton onClick={surRejouer}>Rejouer ensemble</Bouton> : <p className="attente-hote">{typo(attente ?? '')}</p>}
          {surSalle && (
            <Bouton genre="ruban" onClick={surSalle}>
              {salle}
            </Bouton>
          )}
        </div>
      </main>
    </Cadre>
  );
}
