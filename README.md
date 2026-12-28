# Centom

**TBP-017** · Du plus petit au plus grand, sans dire de chiffre. Chacun a un nombre secret entre 1 et 100 et donne
un exemple à sa hauteur ; on range tout ensemble sur un fil à linge, puis on retourne les étiquettes.
De 2 à 10 joueurs, sur un seul appareil qu'on se passe, ou chacun le sien. Téléphone, tablette et
ordinateur, et on peut mélanger.

- En ligne : https://centom.tombp.fr
- Statut : en ligne
- Dépôt : https://github.com/Tomi-Tom/Centom

## Reprendre en 2 minutes

Prendre **Node 24**. `package.json` annonce « 20 ou plus », mais Vitest et Wrangler, dans les versions
verrouillées, demandent au moins 22.19.

```bash
npm install
npm run build          # d'abord : le salon et les vérifications lisent le moteur compilé
npm run dev            # la page seule, http://localhost:5201 : suffit pour un seul appareil
npm run dev:en-ligne   # la page + le salon local sur le port 3317 : pour jouer chacun sur le sien
```

Avant de livrer :

```bash
npm run typecheck      # les quatre paquets
npm test               # moteur, serveur, worker, page
```

Un envoi sur `mobile` ou `pc` lance tout cela chez GitHub, plus des parties entières dans un vrai navigateur :
une ligne de `verifs/plan.txt` par machine, scripts dans `verifs/centom/`. `local.mjs` joue sur un seul
appareil, `enligne.mjs` ouvre plusieurs appareils mélangés et relit tout ce qu'ils ont reçu, `contenu.mjs`
touche chaque réglage et chaque texte hors partie.

## Où est quoi

```
packages/
  engine/   les règles, les thèmes et les mots, en TypeScript pur, hasard rejouable
  server/   le salon en ligne : qui est là, qui voit quoi, qui tient quel vêtement. Partagé avec le worker
  worker/   le salon en production (Cloudflare Worker + Durable Object)
  client/   la page (React, Vite)
docs/       les règles
scripts/    la fabrique des mots
vendor/     copie figée du paquet commun @tombp/arcade
```

À ouvrir en premier :

- **Règles** : `packages/engine/src/partie.ts` (`programme` pour la difficulté, `juger` pour les fautes)
- **Thèmes** : `themes.ts`, écrits et relus à la main ; **mots et tirage** : `mots.ts`
- **La partie**, la même dans les deux modes : `packages/client/src/composants/Jeu.tsx`
- **Le geste** : `composants/Fil.tsx` (glisser, toucher, flèches) et `lib/tendre.ts` (combien de fils, quelle taille)
- **Le secret qu'on maintient** : `composants/Etiquette.tsx`, `lib/maintien.ts`
- **Les étiquettes qu'on retourne** : `lib/revelation.ts`
- **Un seul appareil** : `ecrans/JeuLocal.tsx`, `lib/memoire.ts`
- **En ligne, côté page** : `en-ligne/EnLigne.tsx`, `canal.ts` ; **côté serveur** : `packages/server/src/salon.ts`,
  `protocole.ts` (messages)
- **Styles** : `styles.css` (la rue, les boutons, les écrans hors partie), `jeu.css` (la partie)

## Comment ça marche

**Le moteur** est le même dans les deux modes : `jouer(partie, joueur, action)` rend une nouvelle partie,
ou lève une `ErreurCentom` avec un message prêt à afficher. La page affiche selon `partie.phase` :
`ecriture` (chacun propose à son tour), `vote` (la table place le dernier mot en direct), `bilan`, `fin`.

**Un seul appareil.** Aucun serveur. La partie est rangée dans le navigateur (`centom.partie`) après chaque
geste et reprend après un rechargement. Un nombre n'est dans la page que pendant qu'on **maintient** son
étiquette : doigt levé, appareil tourné ou application quittée, elle se referme.

**En ligne.** Un code de quatre lettres, ou un lien `?salon=CODE`.

1. L'appareil envoie une intention par WebSocket, une connexion qui reste ouverte.
2. **Le salon décide**, avec le moteur, et enregistre son état.
3. Chacun reçoit sa propre vue : jamais le nombre d'un autre avant qu'on retourne.

**Voter la place.** Dès qu'un mot est proposé, il attend au bout du fil, visible de tous. Chacun des autres
le vise (`prendre`), le lâche à la place qu'il propose (`voter`, dit « avant tel vêtement », pas « à la place 4 ») :
la majorité l'emporte, le premier avis départage les égalités, et le proposant ne vote pas. Sans mouvement
pendant 12 s, la visée se libère seule.

Un jeton (`centom.salon`) rend la place au retour. Après 20 s d'absence, on peut continuer sans la personne.

## L'univers et les écrans

Un fil à linge entre deux façades, à midi, la mer au bout. Un joueur, c'est un tissu : une couleur **et** un
motif (pois, vichy, citrons). Le nombre est la température d'une étiquette de lavage, le thème une plaque de
rue, les vies des pinces à linge. Polices Bagel Fat One et Sofia Sans, livrées avec le jeu ; sons fabriqués
par la page, coupables, sans voix.

`lib/ecran.ts` pose `data-forme` sur la page : `poche` (téléphone et tablette debout), `couche` (téléphone
couché), `table` (ordinateur, tablette couchée : toute la rue, chacun à sa fenêtre).
À sa fenêtre, chacun porte son tissu et montre où il en est : n'a pas lu, a lu et réfléchit, a proposé,
a voté ; parti ou absent, ses volets se ferment.

- **Sur téléphone, plusieurs fils** qui se lisent comme un texte, de gauche à droite puis en dessous. La couleur
  de la corde va du bleu (1) au rouge (100). Sur ordinateur, un seul grand fil tant que le linge reste lisible.
- **Trois gestes** : glisser ; toucher un vêtement puis une place ; ou les boutons « plus petit », « plus grand ».
  Au doigt, le linge monte au-dessus de la main. Un appui compte au lever du doigt, et le navigateur ne traite
  aucun geste sur le linge : sinon il avale l'appui qui suit un glissé.
- **Le clavier.** Flèches et Espace pour viser et voter la place, D pour « au bout du fil », M maintenue lit l'étiquette, Entrée valide, Échap ferme.

## Les thèmes et les mots

341 thèmes écrits pour le jeu, en quatorze familles, dont un rayon piquant à cocher. S'y ajoutent 555
univers de passionnés, tirés des rayons d'Undertom : chacun reçoit de trois à sept thèmes (« un truc à mimer »,
« un souvenir marquant »). La règle d'écriture : le titre dit quoi citer, les deux bouts sont son échelle.

`npm run mots` relit la réserve d'Undertom (rangée à côté) et l'enregistre dans le moteur : 59 494 mots lus dans
600 rayons, 597 laissés parce qu'ils contiennent un chiffre, 34 893 mots différents gardés. Ils servent
à deux choses : la variante « on choisit un mot », et le bouton « Une idée ? ». Les mots d'un thème viennent des rayons
qui lui correspondent. Ils pèsent 270 Ko et ne se chargent qu'au moment de jouer.

## Mise en ligne

- **La page** : projet Vercel `centom`, publiée à la main avec `vercel deploy --prod` tant que Vercel n'est pas relié au dépôt. `VITE_CHANNEL_URL` est posée dans `vercel.json`.
- **Le serveur** : le Worker `centom-salon`, à la main, avec `npm run worker:deploy`
  (après `npx wrangler login` une fois).

Variables (noms seulement) : `VITE_CHANNEL_URL` (adresse du serveur), `ORIGINES` (sites admis, dans
`packages/worker/wrangler.jsonc`), `PORT` et `HOST` (salon local).

## Pièges connus

- Un changement du moteur ou de `packages/server` demande de republier **aussi** le worker.
- Si l'adresse du site change, mettre à jour `ORIGINES` et redéployer le worker, sinon il refuse la page.
- **Tout ce qui part vers un joueur passe par `vuePour`** (`packages/engine/src/partie.ts`) : c'est le seul filtre.
- `packages/engine/src/mots-donnees.ts` est fabriqué : relancer `npm run mots`, ne pas le corriger à la main.
- Le linge est dessiné à ses vraies dimensions : une boîte sans taille (test, page cachée) n'affiche rien.
- Changer une fiche au hub ne change rien ici tant que l'archive de `vendor/` n'est pas remplacée.

## Documentation

- [docs/REGLES.md](docs/REGLES.md) : les règles telles que codées, et les réglages
