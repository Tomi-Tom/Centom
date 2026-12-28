/**
 * Chacun son appareil. La page ne tient aucune partie : elle montre la vue que le salon lui
 * envoie, déjà filtrée, et envoie des intentions.
 */
import { relireOptions, type Action } from '@centom/engine';
import { normaliserCode, type MessageClient } from '@centom/server/protocole';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { Bouton } from '../composants/Bouton.js';
import { Cadre } from '../composants/Cadre.js';
import { Jeu } from '../composants/Jeu.js';
import { Menu } from '../composants/Menu.js';
import { Porte, type Entree } from '../composants/Porte.js';
import { Regles } from '../composants/Regles.js';
import { Fin } from '../ecrans/Fin.js';
import { lireOptions } from '../lib/memoire.js';
import { useRetour } from '../lib/retour.js';
import { typo } from '../lib/textes.js';
import { adresseCanal, codeInvite, oublierInvitation } from './adresse.js';
import { CanalSalon, type Demande, type EtatCanal } from './canal.js';
import { lirePlace } from './memoire.js';
import { Assis, Invitation, Salle, nomHoteDe } from './Salle.js';

export interface EnLigneProps {
  entree?: Entree | null;
  surAccueil: () => void;
  surLocal: () => void;
  /** `undefined` : l'adresse habituelle. Les tests en posent une autre. */
  adresse?: string | null;
}

export function EnLigne({ entree = null, surAccueil, surLocal, adresse = adresseCanal() }: EnLigneProps) {
  const [etat, setEtat] = useState<EtatCanal | null>(null);
  const canal = useRef<CanalSalon | null>(null);
  const [invite] = useState(() => normaliserCode(codeInvite() ?? ''));
  const [menu, setMenu] = useState<'menu' | 'regles' | null>(null);
  const [salle, setSalle] = useState(false);
  /** Une action partie, pas encore de réponse : un double appui ne joue pas deux fois. */
  const envoiJusqua = useRef(0);

  const quitterEcran = () => {
    oublierInvitation();
    surAccueil();
  };

  const optionsPosees = useRef(false);
  const brancher = (d: Demande) => {
    if (adresse === null) return;
    canal.current?.arreter();
    optionsPosees.current = !d.creer;
    canal.current = new CanalSalon(adresse, d, (e) => {
      envoiJusqua.current = 0;
      // Parti de soi-même : on rentre à l'accueil, il n'y a rien à expliquer.
      if (e.fin?.raison === 'parti') quitterEcran();
      else setEtat(e);
    });
  };
  const entrer = ({ nom, code: c }: Entree) => {
    if (c === null) {
      brancher({ creer: true, nom });
      return;
    }
    const place = lirePlace();
    brancher({ creer: false, code: c, nom, ...(place?.code === c ? { jeton: place.jeton } : {}) });
  };

  useEffect(() => {
    if (entree) entrer(entree);
    else {
      // Une place gardée se reprend toute seule, sauf invitation vers une autre partie.
      const place = lirePlace();
      if (place && (invite === null || invite === place.code)) brancher({ creer: false, ...place });
    }
    return () => canal.current?.arreter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const vue = etat?.fin ? null : (etat?.vue ?? null);
  const partie = vue?.partie ?? null;
  const code = vue?.code ?? null;
  const enJeu = partie !== null && partie.phase !== 'fin';
  useRetour(() => (enJeu ? setMenu('menu') : quitterEcran()));
  useEffect(() => {
    if (code) oublierInvitation();
  }, [code]);
  useEffect(() => {
    if (enJeu) setSalle(false);
    else setMenu(null);
  }, [enJeu]);

  const envoyer = useCallback((m: MessageClient) => canal.current?.envoyer(m) ?? false, []);
  // Celui qui ouvre la partie apporte ses réglages habituels.
  useEffect(() => {
    if (!vue || optionsPosees.current) return;
    optionsPosees.current = true;
    const miennes = lireOptions();
    if (JSON.stringify(miennes) !== JSON.stringify(relireOptions(vue.options))) envoyer({ t: 'options', options: miennes });
  }, [vue, envoyer]);

  const agir = useCallback(
    (m: MessageClient) => {
      if (Date.now() < envoiJusqua.current) return;
      if (envoyer(m)) envoiJusqua.current = Date.now() + 1500;
    },
    [envoyer],
  );
  const jouer = useCallback(
    // Un déplacement remplace le précédent : il part toujours, même sans réponse au premier.
    (action: Action) => (action.t === 'deplacer' ? void envoyer({ t: 'jouer', action }) : agir({ t: 'jouer', action })),
    [agir, envoyer],
  );
  const prendre = useCallback((v: number) => void envoyer({ t: 'prendre', v }), [envoyer]);
  const lacher = useCallback(() => void envoyer({ t: 'lacher' }), [envoyer]);
  const absents = useMemo(() => vue?.membres.filter((m) => !m.connecte).map((m) => m.id) ?? [], [vue?.membres]);

  if (adresse === null) {
    return (
      <Cadre className="seuil" surRetour={quitterEcran}>
        <main>
          <h1>Bientôt</h1>
          <p>Le jeu en ligne arrive bientôt. En attendant, un seul appareil suffit : on se le passe.</p>
          <Bouton
            onClick={() => {
              oublierInvitation();
              surLocal();
            }}
          >
            Jouer sur un seul appareil
          </Bouton>
        </main>
      </Cadre>
    );
  }

  if (!vue) {
    return (
      <Cadre className="seuil" surRetour={quitterEcran}>
        <main>
          <h1>{typo(invite ? 'On t’attend !' : 'Chacun le sien')}</h1>
          <p>{invite ? 'Écris ton prénom et entre.' : 'Ouvre une partie et envoie le code, ou rejoins celle des autres.'}</p>
          <Porte invite={invite} occupe={etat !== null && !etat.fin} message={etat?.fin?.message ?? etat?.erreur?.message ?? null} surEntrer={entrer} />
        </main>
      </Cadre>
    );
  }

  const partir = () => {
    if (!envoyer({ t: 'partir' })) quitterEcran();
  };
  const coupee = etat?.liaison !== 'ouverte';
  const hote = vue.moi === vue.hote;
  const bandeau: ReactNode = coupee ? (
    <p className="bandeau" role="status">
      Connexion perdue. On rappelle, ta place est gardée.
    </p>
  ) : null;

  const erreur = etat?.erreur?.message ?? null;
  if (!partie || (partie.phase === 'fin' && salle)) return <Salle vue={vue} envoyer={envoyer} erreur={erreur} bandeau={bandeau} surPartir={partir} />;
  if (partie.phase === 'fin')
    return (
      <Fin vue={partie} bandeau={bandeau} surRejouer={hote && vue.membres.length > 1 ? () => envoyer({ t: 'commencer' }) : null} surSalle={() => setSalle(true)} salle={hote ? 'Changer les réglages' : 'Voir qui est là'} surSortir={partir} attente={vue.membres.length > 1 ? `On attend ${nomHoteDe(vue)} pour rejouer.` : 'Il n’y a plus que toi ici.'} />
    );

  return (
    <>
      <Jeu
        vue={partie}
        partage={false}
        jouer={jouer}
        tenues={vue.tenues}
        surPrendre={prendre}
        surLacher={lacher}
        hote={hote}
        nomHote={nomHoteDe(vue)}
        surSuite={() => agir({ t: partie.derniere ? 'terminer' : 'commencer' })}
        absents={absents}
        echeance={etat?.echeance ?? null}
        surPasser={vue.peutPasser ? () => agir({ t: 'passer' }) : null}
        bandeau={bandeau}
        erreur={erreur && etat?.erreur?.code !== 'debit' ? <ErreurPassagere key={etat!.erreur!.n} texte={erreur} /> : null}
        bloque={coupee}
        surMenu={() => setMenu('menu')}
      />
      {menu === 'menu' && (
        <Menu surFermer={() => setMenu(null)} surRegles={() => setMenu('regles')} sorties={[{ nom: 'Quitter la partie', confirmer: 'Oui, je m’en vais', aide: 'Les autres continuent sans toi, et sans ton linge.', faire: partir }]}>
          <Invitation code={vue.code} />
          <Assis vue={vue} envoyer={envoyer} />
        </Menu>
      )}
      {menu === 'regles' && <Regles surFermer={() => setMenu('menu')} />}
    </>
  );
}

/** Une erreur se lit, puis s'en va. */
function ErreurPassagere({ texte }: { texte: string }) {
  const [la, setLa] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setLa(false), 4000);
    return () => window.clearTimeout(t);
  }, []);
  return la ? (
    <p className="erreur" role="alert">
      {typo(texte)}
    </p>
  ) : null;
}
