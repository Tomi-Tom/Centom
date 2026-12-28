import { Bouton } from './Bouton.js';
import { Feuillet } from './Feuillet.js';

export function Regles({ surFermer }: { surFermer: () => void }) {
  return (
    <Feuillet titre="Comment on joue" surFermer={surFermer} pied={<Bouton onClick={surFermer}>Compris</Bouton>}>
      <div className="regles">
        <p>
          On joue tous ensemble, contre le fil. Chacun a un nombre secret entre 1 et 100, écrit sur son étiquette de lavage. <strong>Personne n’a le droit de le dire.</strong>
        </p>
        <ol>
          <li>
            <strong>Un thème, deux bouts.</strong> Par exemple « un animal plus ou moins dangereux » : à 1, inoffensif ; à 100, très dangereux.
          </li>
          <li>
            <strong>Chacun donne un exemple.</strong> Tu as 8 ? Un hamster. Tu as 95 ? Un crocodile. Et 52 ? À toi de voir, sans dire de chiffre.
          </li>
          <li>
            <strong>On range le linge.</strong> Du plus petit au plus grand, en discutant, jusqu’à ce que tout le monde soit d’accord.
          </li>
          <li>
            <strong>On retourne les étiquettes.</strong> Chaque vêtement mal placé fait sauter une pince.
          </li>
        </ol>
        <h3>Gagner</h3>
        <p>Arrivez au bout de la dernière manche avec au moins une pince. Les manches se corsent : un nombre de plus chacun, puis des nombres serrés.</p>
        <h3>À savoir</h3>
        <ul>
          <li>Un seul vêtement très mal placé ne coûte qu’une pince, pas une par voisin.</li>
          <li>Un fil parfait rend une pince perdue.</li>
          <li>Le thème n’inspire personne ? On en change, avec les mêmes nombres.</li>
          <li>Tu sèches ? Demande une idée, ou jouez avec les mots proposés.</li>
          <li>Pour déplacer un vêtement : glisse-le, ou touche-le puis touche sa place, ou prends les flèches.</li>
        </ul>
      </div>
    </Feuillet>
  );
}
