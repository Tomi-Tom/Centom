/**
 * La partie, la même sur un seul appareil et en ligne : le fil au milieu, les voisins à leur
 * fenêtre, une seule chose à faire en bas. Chaque étape change le geste, jamais l'endroit.
 */
import { BoutonSon } from '@tombp/arcade';
import { placer, type Action, type MonLinge, type VuePartie } from '@centom/engine';
import type { Tenue } from '@centom/server/protocole';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useClavier, useEcranAllume, useForme, useTaille, vibrer } from '../lib/ecran.js';
import { useRaccourcis } from '../lib/raccourcis.js';
import { useRevelation } from '../lib/revelation.js';
import { sons } from '../lib/sons.js';
import { de, liste, nomDe, nomsDe, pluriel, typo } from '../lib/textes.js';
import { Bout, Bouts, Pinces } from './Bouts.js';
import { Bouton } from './Bouton.js';
import { Echantillon } from './Echantillon.js';
import { Ecrire } from './Ecrire.js';
import { Etiquette } from './Etiquette.js';
import { Feuillet } from './Feuillet.js';
import { Cordes, Fil } from './Fil.js';
import { Linge } from './Linge.js';
import { Coche, Rue, repartir, type Voisin } from './Rue.js';

export interface JeuProps {
  vue: VuePartie;
  /** On se passe un seul appareil. */
  partage: boolean;
  jouer: (a: Action) => void;
  tenues?: readonly Tenue[];
  surPrendre?: (v: number) => void;
  surLacher?: () => void;
  /** Un seul appareil : toute la table est d'accord d'un coup. */
  surTousDaccord?: () => void;
  /** Un seul appareil : le thème change tout de suite. */
  surAutreTheme?: () => void;
  /** Un seul appareil : l'étiquette de n'importe qui, à maintenir. */
  etiquettes?: () => { id: number; linge: MonLinge[] }[];
  hote: boolean;
  nomHote?: string;
  surSuite: () => void;
  absents?: readonly number[];
  /** L'instant où le temps s'arrête (en ligne). */
  echeance?: number | null;
  /** Un seul appareil : combien de secondes pour ce geste, et quoi faire à la fin. */
  duree?: number;
  surTemps?: () => void;
  surPasser?: (() => void) | null;
  bandeau?: ReactNode;
  erreur?: ReactNode;
  bloque?: boolean;
  surMenu: () => void;
}

const RIEN: readonly Tenue[] = [];
/** Après avoir posé un linge, le temps pendant lequel « d'accord » ne répond pas au doigt. */
const REPOS = 700;

export function Jeu(props: JeuProps) {
  const { vue, partage, jouer, bloque = false, tenues = RIEN } = props;
  const forme = useForme();
  const clavier = useClavier();
  useEcranAllume();
  const moi = vue.moi?.id ?? null;
  const { phase } = vue;
  const nommer = useCallback((id: number) => nomDe(vue, id), [vue]);
  const tissuDe = useCallback((id: number) => vue.joueurs.find((j) => j.id === id)?.tissu ?? 0, [vue.joueurs]);
  const monTour = moi !== null && vue.attendus.includes(moi);

  // ─── On se passe l'appareil : rien ne s'ouvre avant que la bonne personne l'ait ───
  const passage = `${vue.manche}|${moi}|${vue.courant ?? ''}`;
  const [pris, setPris] = useState('');
  const garde = partage && phase === 'ecriture' && pris !== passage;

  // ─── Ce que j'écris ───
  const [retouche, setRetouche] = useState<number | null>(null);
  const aEcrire = phase === 'ecriture' ? (vue.moi?.linge.find((v) => (vue.courant !== null ? v.id === vue.courant : v.id === retouche)) ?? (vue.courant === null ? vue.moi?.linge.find((v) => v.texte === null) : undefined)) : undefined;
  useEffect(() => setRetouche(null), [vue.theme.id, phase]);

  // ─── Ce que j'ai en main ───
  const [main, setMain] = useState<number | null>(null);
  const [glisse, setGlisse] = useState(false);
  /** Mon dernier déplacement, montré sans attendre la réponse du salon. */
  const [local, setLocal] = useState<{ v: number; avant: number | null } | null>(null);
  const confirme = useRef<number | null>(null);
  const fil = useMemo(() => (local ? placer(vue.fil, local.v, local.avant) : vue.fil), [vue.fil, local]);
  useEffect(() => {
    if (!local) return;
    if (!vue.fil.includes(local.v) || placer(vue.fil, local.v, local.avant).join() === vue.fil.join()) {
      setLocal(null);
      return;
    }
    const t = window.setTimeout(() => setLocal(null), 1500);
    return () => window.clearTimeout(t);
  }, [local, vue.fil]);
  const rangeable = phase === 'rangement' && moi !== null;
  useEffect(() => {
    if (main === null) return;
    const la = tenues.find((t) => t.v === main);
    if (la && la.de === moi) confirme.current = main;
    // Pris par un autre une seconde plus tôt, ou gardé trop longtemps sans bouger : on lâche.
    else if (!partage && (la || confirme.current === main)) lacherIci();
    if ((phase !== 'rangement' && phase !== 'pose') || !vue.fil.includes(main)) lacherIci();
  }, [tenues, main, moi, partage, phase, vue.fil]);
  const lacherIci = () => {
    confirme.current = null;
    setMain(null);
    setGlisse(false);
  };
  const mobile = useCallback((v: number) => !bloque && ((phase === 'rangement' && moi !== null) || (phase === 'pose' && vue.courant === v && monTour)), [bloque, phase, moi, vue.courant, monTour]);
  const { surPrendre: prevenir, surLacher: prevenirLacher } = props;
  const prendre = useCallback(
    (v: number, g: boolean) => {
      if (!mobile(v)) return false;
      confirme.current = null;
      setMain(v);
      setGlisse(g);
      prevenir?.(v);
      return true;
    },
    [mobile, prevenir],
  );
  const deplacer = useCallback(
    (v: number, avant: number | null) => {
      setLocal({ v, avant });
      jouer({ t: 'deplacer', v, avant });
    },
    [jouer],
  );
  /** Le linge vient d'être posé : le doigt est encore là, on ne valide rien par mégarde. */
  const [frais, setFrais] = useState(0);
  useEffect(() => {
    if (!frais) return;
    const t = window.setTimeout(() => setFrais(0), REPOS);
    return () => window.clearTimeout(t);
  }, [frais]);
  const lacher = useCallback(() => {
    lacherIci();
    setFrais(Date.now());
    prevenirLacher?.();
  }, [prevenirLacher]);
  const decaler = (pas: number) => {
    if (main === null) return;
    const reste = fil.filter((x) => x !== main);
    const i = fil.indexOf(main) + pas;
    if (i < 0 || i > reste.length) return;
    sons.glisser(i / Math.max(1, reste.length));
    deplacer(main, reste[i] ?? null);
  };

  // ─── La fin de manche ───
  const scene = useRevelation(vue);
  const bilan = phase === 'bilan' ? vue.bilan : null;
  const retournes = useMemo(() => new Set(bilan ? vue.fil.slice(0, scene.vus) : []), [bilan, vue.fil, scene.vus]);
  const tombes = useMemo(() => new Set(scene.tombes), [scene.tombes]);
  const parfait = bilan !== null && bilan.fautes.length === 0;
  const pinces = bilan ? Math.max(0, vue.vies + bilan.perdues - (bilan.regagnee && !scene.fini ? 1 : 0) - Math.min(bilan.perdues, scene.tombes.length)) : vue.vies;

  // ─── Le temps ───
  const [depart, setDepart] = useState<number | null>(null);
  const horloge = `${passage}|${phase}|${garde}`;
  useEffect(() => setDepart(garde || !props.duree ? null : Date.now()), [horloge, props.duree]);
  const fin = partage ? (depart !== null && props.duree ? depart + props.duree * 1000 : null) : (props.echeance ?? null);
  const surTemps = useRef(props.surTemps);
  surTemps.current = props.surTemps;
  useEffect(() => {
    if (!partage || fin === null) return;
    const t = window.setTimeout(() => surTemps.current?.(), Math.max(0, fin - Date.now()));
    return () => window.clearTimeout(t);
  }, [partage, fin]);

  // Un petit signe quand c'est à moi, sur mon propre appareil.
  const annonce = useRef('');
  useEffect(() => {
    const a = `${vue.manche}|${vue.courant ?? phase}`;
    if (partage || !monTour || (phase !== 'ecriture' && phase !== 'rangement') || annonce.current === a) return;
    annonce.current = a;
    sons.toi();
    vibrer([30, 50, 30]);
  }, [vue.manche, vue.courant, phase, partage, monTour]);

  const [memoire, setMemoire] = useState(false);
  useEffect(() => setMemoire(false), [phase, passage]);

  const daccord = () => {
    if (partage) props.surTousDaccord?.();
    else jouer({ t: 'accord', oui: monTour });
    sons.pincer();
  };
  const passer = () => setPris(passage);
  let entree: (() => void) | null = null;
  if (garde) entree = passer;
  else if (bilan) entree = !scene.fini ? scene.avancer : props.hote ? props.surSuite : null;
  useRaccourcis(clavier && !bloque, { Enter: entree, d: rangeable && main === null ? daccord : phase === 'pose' && monTour && main === null ? () => jouer({ t: 'poser' }) : null }, `${horloge}|${scene.vus}|${scene.fini}`);

  // ─── Les voisins ───
  const joueurs = vue.joueurs.filter((j) => !j.parti || vue.participants.includes(j.id));
  const voisins: Voisin[] = joueurs.map((j) => ({ id: j.id, nom: j.nom, t: j.tissu, moi: !partage && j.id === moi, ...ouEnEst(j.id, j.parti) }));
  function ouEnEst(id: number, parti: boolean): Pick<Voisin, 'etat' | 'note'> {
    if (parti) return { etat: 'parti', note: 'parti' };
    if (props.absents?.includes(id)) return { etat: 'parti', note: 'absent' };
    if (!vue.participants.includes(id)) return { etat: 'attend', note: 'à la prochaine' };
    if (tenues.some((t) => t.de === id)) return { etat: 'range', note: 'range' };
    const attendu = vue.attendus.includes(id);
    if (phase === 'pose') return attendu ? { etat: 'range', note: 'étend son linge' } : { etat: 'attend', note: '' };
    // Autour d'un seul écran, on range et on se met d'accord à voix haute.
    if (phase === 'rangement') return partage ? { etat: 'attend', note: '' } : attendu ? { etat: 'pense', note: 'réfléchit' } : { etat: 'pret', note: 'd’accord' };
    if (phase !== 'ecriture') return { etat: 'attend', note: '' };
    if (attendu) return partage && id !== moi ? { etat: 'attend', note: 'attend son tour' } : vue.lus.includes(id) ? { etat: 'pense', note: 'a lu, réfléchit' } : { etat: 'lit', note: 'n’a pas lu' };
    return vue.linge.some((v) => v.de === id && !v.ecrit) ? { etat: 'attend', note: 'attend son tour' } : { etat: 'pret', note: 'a écrit' };
  }
  const [gauche, droite] = useMemo(() => (forme === 'table' ? repartir(voisins) : [null, null]), [forme, JSON.stringify(voisins)]);

  const changeable = phase === 'ecriture' && vue.fil.length === 0;
  const autreTheme =
    changeable && (partage ? vue.linge.every((v) => !v.ecrit) : moi !== null) ? (
      <Bouton genre="ruban" aria-pressed={!partage && vue.envies.includes(moi!)} onClick={() => (partage ? props.surAutreTheme?.() : jouer({ t: 'envie', oui: !vue.envies.includes(moi!) }))}>
        {partage || vue.envies.length === 0 ? 'Autre thème' : `Autre thème, ${vue.envies.length} sur ${vue.seuil}`}
      </Bouton>
    ) : null;

  const nb = vue.moi?.linge.length ?? 0;
  const rang = aEcrire && nb > 1 && vue.courant === null ? vue.moi!.linge.indexOf(aEcrire) + 1 : 0;
  const serre = vue.tirage === 'serre' ? `Nombres serrés : tous entre ${vue.bornes[0]} et ${vue.bornes[1]}.` : null;
  const manche = `Manche ${vue.manche} sur ${vue.options.manches}`;
  const surFil = (phase === 'rangement' || phase === 'pose' || phase === 'bilan') && !garde;
  const dernierVu = bilan && scene.vus > 0 ? vue.linge.find((l) => l.id === vue.fil[scene.vus - 1]) : null;
  const tombe = scene.tombes.length ? vue.linge.find((l) => l.id === scene.tombes.at(-1)) : null;

  // ─── Que dire ───
  const prisEnMain = (v: number) => {
    const l = vue.linge.find((x) => x.id === v);
    return l ? `« ${l.texte || 'Rien d’écrit'} » ${de(nommer(l.de))} : touche sa nouvelle place.` : '';
  };
  let dit: string;
  let detail: string | null = null;
  if (garde) dit = vue.linge.some((v) => v.ecrit) ? `Passe à ${nommer(moi!)}.` : `${manche}. ${nommer(moi!)} commence.`;
  else if (aEcrire) dit = vue.options.reponses === 'mots' ? 'Quel mot est à la hauteur de ton nombre ?' : 'Un exemple à la hauteur de ton nombre, sans dire de chiffre.';
  else if (phase === 'ecriture') dit = `On attend ${vue.attendus.length > 3 ? `encore ${vue.attendus.length} personnes` : nomsDe(vue, vue.attendus)}.`;
  else if (phase === 'pose') {
    const v = vue.linge.find((x) => x.id === vue.courant);
    dit = monTour ? `Étends « ${v?.texte ?? ''} » à sa place.` : `${nommer(vue.attendus[0]!)} étend « ${v?.texte ?? ''} ».`;
  } else if (phase === 'rangement') dit = main !== null && !glisse ? prisEnMain(main) : partage ? 'Rangez du plus petit au plus grand.' : monTour ? 'Rangez ensemble, du plus petit au plus grand.' : `D’accord ! On attend ${vue.attendus.length > 2 ? `encore ${vue.attendus.length} personnes` : nomsDe(vue, vue.attendus)}.`;
  else if (bilan && scene.fini) {
    dit = parfait ? 'Fil parfait !' : bilan.perdues === 0 ? `${pluriel(bilan.fautes.length, 'faute')}.` : bilan.fautes.length === 1 ? 'Une pince a sauté.' : `${bilan.fautes.length} pinces ont sauté.`;
    detail = parfait ? (bilan.regagnee ? 'Une pince perdue revient.' : 'Tout le linge est à sa place.') : vue.vies === 0 ? 'Il n’en reste plus une seule.' : `Il en reste ${vue.vies}.`;
  } else if (tombe && dernierVu && scene.tombes.length > 0 && vue.bilan!.fautes.some((f) => f.v === tombe.id && f.rang === scene.vus - 1)) dit = `« ${tombe.texte || 'Rien d’écrit'} » n’était pas à sa place.`;
  else dit = dernierVu ? `« ${dernierVu.texte || 'Rien d’écrit'} », ${dernierVu.nombre}.` : 'On retourne les étiquettes.';

  const erreur =
    typeof props.erreur === 'string' ? (
      <p className="erreur" role="alert">
        {typo(props.erreur)}
      </p>
    ) : (
      props.erreur
    );
  const attenteRien = props.surPasser && (
    <Bouton genre="ruban" onClick={props.surPasser}>
      {typo(vue.attendus.length > 2 ? `Ne plus attendre ces ${vue.attendus.length} personnes` : `Ne plus attendre ${nomsDe(vue, vue.attendus)}`)}
    </Bouton>
  );
  const mesNombres = !partage && vue.moi && vue.moi.linge.length > 0 && <Etiquette linge={vue.moi.linge} titre={vue.moi.linge.length > 1 ? 'Mes nombres' : 'Mon nombre'} petite touche />;

  return (
    <div className="jeu" data-phase={garde ? 'passage' : aEcrire ? 'ecrire' : phase === 'ecriture' ? 'attente' : phase} data-forme={forme} data-partage={partage || undefined} data-fini={scene.fini || undefined} data-parfait={(parfait && scene.fini) || undefined}>
      <Rue gauche={gauche} droite={droite} />
      <header className="haut">
        <button type="button" className="rond" onClick={props.surMenu} aria-label="Menu">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7H20M4 12H20M4 17H20" />
          </svg>
        </button>
        <h1 className="plaque">{typo(vue.theme.titre)}</h1>
        <div className="haut-fin">
          {fin !== null && <Chrono fin={fin} />}
          <Pinces n={pinces} max={vue.viesMax} />
          {forme === 'table' && <BoutonSon />}
        </div>
        <div className="consigne" role="status" aria-live="polite">
          <p>{typo(dit)}</p>
          {detail && <p className="detail">{typo(detail)}</p>}
        </div>
      </header>
      {props.bandeau}

      <main className="scene" onClick={bilan && !scene.fini ? scene.avancer : undefined}>
        {surFil ? (
          <>
            <Bout texte={vue.theme.bas} />
            <Fil
              linge={vue.linge}
              ordre={scene.rangee && bilan ? bilan.ordre : fil}
              forme={forme}
              nomDe={nommer}
              tissuDe={tissuDe}
              mobile={mobile}
              main={main}
              tenues={partage ? RIEN : tenues.filter((t) => t.de !== moi)}
              surPrendre={prendre}
              surDeplacer={deplacer}
              surLacher={lacher}
              retournes={retournes}
              tombes={tombes}
              vent={parfait && scene.fini}
              legende={`Le fil : ${pluriel(fil.length, 'vêtement')}, du plus petit au plus grand`}
            />
            <Bout cent texte={vue.theme.haut} />
            {parfait && scene.fini && <Petales />}
          </>
        ) : garde ? (
          <>
            <Bouts theme={vue.theme} />
            <Pancarte t={tissuDe(moi!)} texte={nommer(moi!)} />
            {serre && <p className="serre">{typo(serre)}</p>}
            <div className="mains">
              {autreTheme}
              <Bouton t={tissuDe(moi!)} onClick={passer} touche="Entrée">
                {typo(`C’est moi, ${nommer(moi!)}`)}
              </Bouton>
            </div>
          </>
        ) : aEcrire ? (
          <>
            <Bouts theme={vue.theme} />
            <Ecrire
              key={`${vue.manche}|${vue.theme.id}|${aEcrire.id}`}
              linge={aEcrire}
              theme={vue.theme}
              t={tissuDe(moi!)}
              forme={forme}
              titre={rang ? `Nombre ${rang} sur ${nb}` : 'Mon nombre'}
              avecMots={vue.options.reponses === 'mots'}
              bloque={bloque}
              note={serre}
              surEcrire={(texte) => {
                jouer({ t: 'ecrire', v: aEcrire.id, texte });
                setRetouche(null);
              }}
              surAutres={() => jouer({ t: 'autres', v: aEcrire.id })}
              surLue={() => !vue.lus.includes(moi!) && jouer({ t: 'lire' })}
            >
              {autreTheme}
            </Ecrire>
          </>
        ) : (
          <>
            <Bouts theme={vue.theme} />
            <Attente vue={vue} voisins={voisins} t={moi === null ? 0 : tissuDe(moi)} fenetres={forme === 'table'} surRetouche={changeable && moi !== null && vue.moi!.linge.some((v) => v.texte !== null) ? setRetouche : null} />
            <div className="mains">
              {autreTheme}
              {attenteRien}
            </div>
          </>
        )}
      </main>

      {surFil && (
        <footer className="mains" data-main={(main !== null && !glisse) || undefined}>
          {erreur}
          {main !== null && !glisse ? (
            <div className="fleches">
              <Bouton genre="ruban" disabled={fil.indexOf(main) === 0} onClick={() => decaler(-1)} aria-label="Un cran vers le plus petit">
                <Fleche /> Plus petit
              </Bouton>
              <Bouton t={tissuDe(vue.linge.find((l) => l.id === main)?.de ?? 0)} onClick={lacher}>
                Lâcher
              </Bouton>
              <Bouton genre="ruban" disabled={fil.indexOf(main) === fil.length - 1} onClick={() => decaler(1)} aria-label="Un cran vers le plus grand">
                Plus grand <Fleche droite />
              </Bouton>
            </div>
          ) : (
            <>
              {phase === 'pose' &&
                (monTour ? (
                  <>
                    {partage ? <Etiquette linge={vue.moi!.linge.filter((v) => v.id === vue.courant)} titre="Mon nombre" petite /> : mesNombres}
                    <Bouton t={tissuDe(moi!)} disabled={bloque} data-frais={frais || undefined} onClick={() => !frais && jouer({ t: 'poser' })} touche="D">
                      C’est sa place
                    </Bouton>
                  </>
                ) : (
                  <>
                    {mesNombres}
                    {attenteRien}
                  </>
                ))}
              {phase === 'rangement' && (
                <>
                  {partage ? (
                    <Bouton genre="ruban" onClick={() => setMemoire(true)}>
                      Revoir un nombre
                    </Bouton>
                  ) : (
                    mesNombres
                  )}
                  {(partage || moi !== null) && (
                    <Bouton genre={!partage && !monTour ? 'ruban' : 'tisse'} disabled={bloque} data-frais={frais || undefined} onClick={() => !frais && daccord()} touche="D">
                      {partage ? 'On est tous d’accord' : monTour ? `D’accord${vue.participants.length > 2 && vue.participants.length > vue.attendus.length ? `, ${vue.participants.length - vue.attendus.length} sur ${vue.participants.length}` : ''}` : 'J’hésite encore'}
                    </Bouton>
                  )}
                  {attenteRien}
                </>
              )}
              {bilan &&
                (!scene.fini ? (
                  <Bouton genre="ruban" onClick={scene.avancer} touche="Entrée">
                    Plus vite
                  </Bouton>
                ) : props.hote ? (
                  <Bouton onClick={props.surSuite} disabled={bloque} touche="Entrée">
                    {vue.derniere ? 'Voir le résultat' : 'Manche suivante'}
                  </Bouton>
                ) : (
                  <p className="attente-hote">{typo(`On attend ${props.nomHote ?? '…'} pour la suite.`)}</p>
                ))}
            </>
          )}
          {clavier && phase === 'rangement' && <p className="astuce">{main === null ? 'Glisse le linge, ou choisis-le avec les flèches et Espace.' : 'Les flèches le déplacent, Espace le lâche.'}</p>}
        </footer>
      )}
      {!surFil && erreur}
      {memoire && (
        <Feuillet titre="Revoir son nombre" surFermer={() => setMemoire(false)}>
          <p>Les autres regardent ailleurs. Maintiens ton étiquette pour la lire.</p>
          <div className="memoire">
            {props.etiquettes?.().map((e) => (
              <div key={e.id}>
                <Echantillon t={tissuDe(e.id)} />
                <Etiquette linge={e.linge} titre={typo(`${e.linge.length > 1 ? 'Les nombres' : 'Le nombre'} ${de(nommer(e.id))}`)} petite />
              </div>
            ))}
          </div>
        </Feuillet>
      )}
    </div>
  );
}

const Fleche = ({ droite = false }: { droite?: boolean }) => (
  <svg className="fleche" viewBox="0 0 24 24" aria-hidden="true" style={droite ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M14 4 L6 12 L14 20" />
  </svg>
);

/** Un drap pendu avec un prénom dessus : à qui passer l'appareil. */
function Pancarte({ t, texte }: { t: number; texte: string }) {
  const [boite, W, H] = useTaille<HTMLDivElement>();
  const w = Math.floor(Math.min(W - 24, 420, H * 1.7));
  const h = Math.floor(Math.min(H - 20, w * 0.8));
  return (
    <div className="ecrire-linge pancarte" ref={boite}>
      {W > 0 && <Cordes W={W} H={H} bord={900} cordes={[{ y: 9, creux: 4 }]} />}
      {w > 0 && h > 40 && <Linge id={0} t={t} w={w} h={h} texte={texte} mini={28} coupe="drap" />}
    </div>
  );
}

/** J'ai fini, pas les autres : qui on attend, et ce que j'ai écrit. */
function Attente({ vue, voisins, t, fenetres, surRetouche }: { vue: VuePartie; voisins: readonly Voisin[]; t: number; fenetres: boolean; surRetouche: ((v: number) => void) | null }) {
  const miens = vue.moi?.linge.filter((v) => v.texte !== null) ?? [];
  return (
    <div className="attente">
      {!fenetres && (
        <ul className="presents">
          {voisins.map((v) => (
            <li key={v.id} data-etat={v.etat}>
              <Echantillon t={v.t} />
              <span className="nom">{v.nom}</span>
              {v.etat === 'pret' ? <Coche /> : <small>{v.etat === 'pense' ? 'réfléchit' : v.note}</small>}
            </li>
          ))}
        </ul>
      )}
      {vue.courant !== null && vue.fil.length > 0 && <p className="aide">{typo(`Déjà sur le fil : ${liste(vue.fil.map((v) => `« ${vue.linge.find((l) => l.id === v)?.texte || 'rien'} »`))}.`)}</p>}
      {miens.length > 0 && vue.courant === null && (
        <ul className="miens">
          {miens.map((v) => (
            <li key={v.id}>
              <Linge id={v.id} t={t} w={fenetres ? 270 : 160} h={fenetres ? 180 : miens.length > 2 ? 78 : 104} texte={v.texte} mini={fenetres ? 18 : 15} coupe="torchon" />
              {surRetouche && (
                <Bouton genre="ruban" onClick={() => surRetouche(v.id)} aria-label={typo(`Changer « ${v.texte} »`)}>
                  Changer
                </Bouton>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Chrono({ fin }: { fin: number }) {
  const [reste, setReste] = useState(() => Math.max(0, Math.ceil((fin - Date.now()) / 1000)));
  useEffect(() => {
    const lire = () => setReste(Math.max(0, Math.ceil((fin - Date.now()) / 1000)));
    lire();
    const t = window.setInterval(lire, 250);
    return () => window.clearInterval(t);
  }, [fin]);
  useEffect(() => {
    if (reste > 0 && reste <= 5) sons.tic();
  }, [reste]);
  return (
    <span className="chrono" data-court={reste <= 10 || undefined} role="timer" aria-label={`${reste} secondes`}>
      {Math.floor(reste / 60)}:{String(reste % 60).padStart(2, '0')}
    </span>
  );
}

/** Le vent apporte les bougainvillées d'en face. */
const Petales = () => (
  <span className="petales" aria-hidden="true">
    {Array.from({ length: 22 }, (_, i) => (
      <i key={i} style={{ top: `${(i * 37) % 92}%`, animationDelay: `${(i * 0.13) % 1.9}s`, animationDuration: `${2 + ((i * 7) % 9) / 6}s`, scale: String(0.7 + ((i * 5) % 7) / 9) }} />
    ))}
  </span>
);
