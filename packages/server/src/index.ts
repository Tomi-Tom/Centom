/** Démarrage du salon local : `PORT` (3317 par défaut, TBP-017). */

import { creerServeur } from './noeud.js';

const PORT = Number(process.env.PORT ?? 3317);
const HOTE = process.env.HOST ?? '0.0.0.0';

const { http } = creerServeur();
http.listen(PORT, HOTE, () => {
  console.log(`Le salon de Centom écoute sur ws://localhost:${String(PORT)}/ws`);
});
