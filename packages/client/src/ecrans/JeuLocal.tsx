/**
 * Un seul appareil qu'on se passe. Aucun serveur : la partie vit ici, rangée après chaque
 * geste. L'écran montre la vue de la personne qui tient l'appareil, et jamais son nombre
 * sans qu'elle maintienne son étiquette.
 */
import {
  DUREES,
  ErreurCentom,
  attendus,
  changerSujet,
  forcer,
  jouer,
  mancheSuivante,
  nouvellePartie,
  terminer,
  vuePour,
  type Action,
  type Options,
  type Partie,
} from '@centom/engine';
import { useCallback, useMemo, useState } from 'react';

import { Jeu } from '../composants/Jeu.js';
import { Menu } from '../composants/Menu.js';
import { Regles } from '../composants/Regles.js';
import { ecrirePartie, ecrireSortis, lireSortis, type Convive } from '../lib/memoire.js';
import { useRetour } from '../lib/retour.js';
import { Fin } from './Fin.js';
import { Preparer } from './Preparer.js';

const graine = (): number => crypto.getRandomValues(new Uint32Array(1))[0]!;
const tirer = async (o: Options, sortis: readonly string[] = lireSortis()) => (await import('@centom/engine/mots')).tirerSujet(o, sortis, graine());

async function ouvrir(l: readonly { nom: string; tissu: number }[], o: Options): Promise<Partie> {
  return nouvellePartie(l.map((c, id) => ({ id, nom: c.nom, tissu: c.tissu })), o, await tirer(o), graine(), lireSortis());
}

export function JeuLocal({ reprise, surAccueil }: { reprise: Partie | null; surAccueil: () => void }) {
  const [partie, setPartie] = useState<Partie | null>(reprise);
  const ranger = useCallback((p: Partie | null) => {
    setPartie(p);
    ecrirePartie(p && p.phase !== 'fin' ? p : null);
    if (p) ecrireSortis(p.sortis);
  }, []);
  if (!partie) return <Preparer surRetour={surAccueil} surJouer={async (l: Convive[], o) => ranger(await ouvrir(l, o))} />;
  if (partie.phase === 'fin')
    return (
      <Fin
        vue={vuePour(partie, null)}
        surRejouer={() => void ouvrir(partie.joueurs, partie.options).then(ranger)}
        surSalle={() => ranger(null)}
        surSortir={() => {
          ranger(null);
          surAccueil();
        }}
      />
    );
  return <EnCours partie={partie} ranger={ranger} surAccueil={surAccueil} />;
}

function EnCours({ partie, ranger, surAccueil }: { partie: Partie; ranger: (p: Partie | null) => void; surAccueil: () => void }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [menu, setMenu] = useState<'menu' | 'regles' | null>(null);
  useRetour(() => setMenu('menu'));
  /** Celui qui tient l'appareil ; quand on range, peu importe. */
  const porteur = (partie.phase === 'ecriture' || partie.phase === 'pose' ? attendus(partie)[0] : undefined) ?? partie.joueurs.find((j) => !j.parti)!.id;
  const vue = useMemo(() => vuePour(partie, porteur), [partie, porteur]);
  const essayer = useCallback(
    (f: () => Partie) => {
      try {
        ranger(f());
        setErreur(null);
      } catch (e) {
        if (!(e instanceof ErreurCentom)) throw e;
        setErreur(e.message);
      }
    },
    [ranger],
  );
  const agir = useCallback((a: Action) => essayer(() => jouer(partie, porteur, a)), [essayer, partie, porteur]);
  const coince = () => setErreur('Les thèmes ne sont pas arrivés. Vérifie ta connexion et réessaie.');
  const tousDaccord = () => essayer(() => attendus(partie).reduce((p, id) => (p.phase === 'rangement' ? jouer(p, id, { t: 'accord', oui: true }) : p), partie));
  const { temps } = partie.options;
  const etape = partie.phase === 'ecriture' || partie.phase === 'pose' || partie.phase === 'rangement' ? partie.phase : null;
  // Qui a plusieurs exemples à donner d'affilée a plusieurs fois le temps.
  const fois = etape === 'ecriture' && vue.courant === null ? (vue.moi?.linge.length ?? 1) : 1;
  return (
    <>
      <Jeu
        vue={vue}
        partage
        jouer={agir}
        surTousDaccord={tousDaccord}
        surAutreTheme={() =>
          void tirer(partie.options, partie.sortis)
            .then((s) => essayer(() => changerSujet(partie, s)))
            .catch(coince)
        }
        etiquettes={() => partie.joueurs.filter((j) => !j.parti).map((j) => ({ id: j.id, linge: vuePour(partie, j.id).moi?.linge ?? [] })).filter((e) => e.linge.length > 0)}
        hote
        duree={temps === 'libre' || !etape ? 0 : DUREES[temps][etape] * fois}
        surTemps={() => (partie.phase === 'rangement' ? tousDaccord() : ranger(forcer(partie, porteur)))}
        surSuite={() => {
          if (vue.derniere) ranger(terminer(partie));
          else
            void tirer(partie.options, partie.sortis)
              .then((s) => essayer(() => mancheSuivante(partie, s)))
              .catch(coince);
        }}
        erreur={erreur}
        surMenu={() => setMenu('menu')}
      />
      {menu === 'menu' && (
        <Menu
          surFermer={() => setMenu(null)}
          surRegles={() => setMenu('regles')}
          sorties={[
            { nom: 'Revenir à l’accueil', aide: 'La partie reste ici, tu pourras la reprendre.', faire: surAccueil },
            {
              nom: 'Arrêter la partie',
              confirmer: 'Oui, tout décrocher',
              aide: 'La partie est perdue.',
              faire: () => {
                ranger(null);
                surAccueil();
              },
            },
          ]}
        />
      )}
      {menu === 'regles' && <Regles surFermer={() => setMenu('menu')} />}
    </>
  );
}
