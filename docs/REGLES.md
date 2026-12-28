# Les règles de Centom, telles que codées

De 2 à 10 joueurs, tous ensemble contre le fil. Tout est dans `packages/engine/src/partie.ts`.

1. **L'étiquette.** Chacun reçoit un ou plusieurs nombres secrets entre 1 et 100, tous différents. Personne
   n'a le droit de les dire.
2. **Le thème.** Il dit quoi citer, et ses deux bouts font l'échelle : « Un animal plus ou moins
   dangereux », à 1 totalement inoffensif, à 100 je ne reviens pas vivant.
3. **L'exemple.** Chacun son tour, on donne un exemple à la hauteur de son nombre, sans dire de chiffre. Un
   chiffre est refusé, un nombre seul en toutes lettres aussi (« quarante-deux ») ; « Sept nains » passe.
4. **Le vote.** Dès qu'un exemple est proposé, il attend au bout du fil, visible de tous. Chacun des autres
   propose sa place : glisser le linge, ou le toucher puis toucher sa place. La majorité l'emporte ; en cas
   d'égalité, le premier avis donné gagne. Le proposant ne vote pas ; on peut changer d'avis tant que le vote
   n'est pas complet. Le premier linge de la manche n'a qu'une place possible : pas de vote.
5. **On retourne.** Quand tout le monde a proposé, les étiquettes se lisent une par une, de gauche à droite.
   Chaque faute coûte une pince.
6. **Gagner.** Finir la dernière manche avec au moins une pince. À zéro, tout le linge est par terre.

## Compter les fautes

On garde le plus grand nombre possible de vêtements déjà dans l'ordre ; les autres sont des fautes. Un seul
vêtement très mal placé coûte donc une pince, pas une par voisin. Un fil sans faute rend une pince perdue.

## Les manches se corsent

- **Première manche** : des nombres bien espacés.
- **Ensuite** : un nombre de plus chacun quand le fil le permet, ou des nombres serrés.
- **Dernière manche** : toujours des nombres serrés, tous dans un même morceau de 45 à 48. L'écran dit entre
  quoi et quoi : « tous entre 23 et 67 ».

| Joueurs | Nombres chacun, au départ | Au plus |
| --- | --- | --- |
| 2 | 3 | 5 |
| 3 | 2 | 4 |
| 4 | 2 | 3 |
| 5 et 6 | 1 | 2 |
| 7 à 10 | 1 | 1 |

Le fil porte douze vêtements au plus : au-delà, il ne se lit plus sur un petit téléphone.

**Pinces de départ**, « selon la table » : une table qui se comprend bien se trompe d'environ 0,027 × n² par
manche pour n vêtements. On additionne les manches, entre 2 et 12 pinces.

## Les réglages

En ligne, celui qui a ouvert la partie les choisit. Le salon relit chaque valeur : l'inconnu redevient la valeur
de départ.

| Réglage | Valeurs (en gras, celle de départ) |
| --- | --- |
| Manches | 1, **3**, 5, 7 |
| Les exemples | **on les invente**, ou on choisit un mot parmi cinq |
| Thèmes | **les treize familles tout public**, ou ce qu'on coche ; le rayon piquant est à cocher |
| Nombres par personne | **selon la table**, ou 1 à 4 |
| Pinces au départ | **selon la table**, 1, 3, 5, 8 |
| Les manches se corsent | **oui**, non |
| Un fil parfait rend une pince | **oui**, non |
| Le temps | **libre**, tranquille (90 s pour un exemple, 45 s pour un vote), vif (40 et 25 s) |

## Les cas à part

- **Le thème n'inspire personne.** Tant que rien n'est étendu, on en change et on garde les mêmes nombres. En
  ligne, il faut la moitié de la table.
- **Le temps est écoulé.** Le linge pas encore écrit reste blanc, et compte quand même. Un vote non terminé
  vaut « au bout du fil ». Une fois tout le monde passé, on retourne le fil tel qu'il est.
- **Quelqu'un part.** Son linge est retiré si rien n'est encore retourné, et on continue. À moins de deux, la partie s'arrête.
- **Quelqu'un arrive** en cours de manche : il joue à la suivante.
- **Un thème sorti** ne revient pas pendant douze heures, un mot non plus. Quand tout ce qui est coché est sorti, on
  recommence.

Longueurs : 14 caractères pour un prénom, 30 pour un exemple.
