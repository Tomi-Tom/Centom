/**
 * Les thèmes écrits pour Centom, par familles. Une ligne : titre | à 1 | à 100 | rayons de
 * mots de la réserve (facultatif). `@nom` désigne un groupe de rayons.
 *
 * Règles d'écriture : le titre dit à lui seul quoi citer (« Ce qui gâche une journée à la
 * plage »), et les deux bouts se lisent comme une échelle de ce titre (« à peine gênant »,
 * « on rentre à la maison »). Un enfant ou un grand-parent a quelque chose à dire au milieu,
 * et aucun thème ne demande de classer des gens par origine, corps, croyance ou argent.
 */
export interface Famille {
  id: string;
  nom: string;
  /** Une phrase pour savoir ce qu'on coche. */
  aide: string;
  /** Cochée d'office. */
  depart: boolean;
  lignes: string;
}

export const GROUPES: Readonly<Record<string, readonly string[]>> = {
  betes: ['animaux', 'marins', 'insectes', 'oiseaux', 'ferme', 'animaux-savane', 'animaux-foret', 'felins', 'primates'],
  manger: ['cuisine', 'desserts', 'fruits-legumes', 'fromages', 'cuisine-du-monde', 'street-food'],
  objets: ['objets', 'maison', 'ustensiles', 'bricolage'],
  dehors: ['lieux', 'nature', 'plage', 'montagne', 'monuments-du-monde'],
  legendes: ['contes', 'mythologie', 'halloween-monstres', 'magie-sorcellerie'],
  sports: ['sport', 'jeux-olympiques', 'sports-extremes', 'sports-de-glisse', 'sports-d-hiver'],
  jadis: ['moyen-age', 'pirates', 'prehistoire', 'far-west', 'annees-folles'],
  roule: ['transports', 'avions-aviation', 'bateaux-navires', 'trains-metro'],
};

export const FAMILLES: readonly Famille[] = [
  {
    id: 'betes',
    nom: 'Les bêtes',
    aide: 'Du hamster au requin.',
    depart: true,
    lignes: `
Un animal plus ou moins dangereux|totalement inoffensif|je ne reviens pas vivant|@betes
Un animal à laisser dormir dans son lit|je lui prête l’oreiller|je dors à l’hôtel|@betes
Un animal à trouver dans sa cuisine|je lui dis bonjour|je déménage|@betes
Un animal rapide ou lent|une vie pour traverser la route|on ne l’a même pas vu passer|@betes
Un animal léger ou lourd|une plume|la balance rend l’âme|@betes
Un animal à porter dans ses bras|toute la journée sans effort|même à dix, impossible|@betes
Un animal pour garder la maison|il ouvre au voleur|le voleur s’excuse et repart|@betes
Un animal de compagnie à entretenir|il se débrouille seul|un travail à plein temps|animaux-compagnie races-de-chiens races-de-chats
Un animal à câliner|surtout pas|toute la journée|@betes
Un animal bruyant|à peine un murmure|il réveille tout le quartier|@betes
Un animal qui sent fort|il ne sent rien du tout|il vide une pièce|@betes
Un animal en qui se déguiser|costume fait en deux minutes|un an de couture|@betes
Un animal au concours de beauté|dernier du classement|couronne et écharpe|@betes
Un animal à l’école|au fond, près du radiateur|premier de la classe|@betes
Un animal à dresser|il obéit au doigt et à l’œil|il n’en fait qu’à sa tête|@betes
Un animal invité à un mariage|il se tient très bien|il ruine la fête|@betes
Une petite bête qui fait peur|je la trouve adorable|je hurle|insectes papillons-coleopteres
Un oiseau plus ou moins bruyant|on l’entend à peine|un réveil sans pitié|oiseaux rapaces-oiseaux-monde oiseaux-de-france
Un animal à croiser en nageant|je nage avec lui|je sors de l’eau en courant|marins fonds-marins requins-cetaces
Une corvée ou un travail de la ferme|je le fais en sifflant|je rentre en ville|ferme
Un animal à prendre en photo|il pose sans bouger|toujours flou|@betes
Un animal à monter pour voyager|j’irais plus vite à pied|la monture de mes rêves|@betes
Un dinosaure ou une bête préhistorique|je le caresse|je cours sans me retourner|dinosaures prehistoire
Un animal à sortir d’un chapeau|un jeu d’enfant|il faut un très grand chapeau|@betes`,
  },
  {
    id: 'table',
    nom: 'À table',
    aide: 'Ce qui se mange, se boit, et se laisse.',
    depart: true,
    lignes: `
Un plat qu’on aime ou pas|je le donne au chien|je lèche l’assiette|@manger
Un plat servi à la cantine|tout le monde soupire|bagarre pour le rab|@manger
Un plat à cuisiner soi-même|un enfant y arrive|réservé aux grands chefs|@manger
Un plat qui tache|chemise blanche, aucun risque|prévoir une bâche|@manger
Ce qu’on mangerait au petit-déjeuner|jamais de la vie|tous les matins|@manger
Un dessert plus ou moins lourd|léger comme un nuage|je roule jusqu’au canapé|desserts patisserie-boulangerie glaces-sorbets
Un dessert qu’on aime ou pas|je passe mon tour|je mange la part des autres|desserts patisserie-boulangerie desserts-du-monde
Un aliment qui pique la langue|très doux|appelez les pompiers|cuisine epices-aromates cuisine-du-monde fruits-legumes
Un aliment mou ou dur|on le mange sans dents|on y laisse une dent|@manger
Un aliment bruyant à croquer|silence total|on n’entend plus le film|@manger
Un fruit ou un légume qu’on aime ou pas|je le cache sous la purée|j’en mangerais au goûter|fruits-legumes fruits-exotiques
Un fromage qui sent fort|il passe inaperçu|il dort sur le balcon|fromages fromages-du-monde
Une boisson qu’on aime ou pas|même pas si j’ai très soif|j’en boirais un litre|boissons cafe-the sodas-boissons
Une boisson froide ou chaude|glaçons compris|elle brûle la langue|boissons cafe-the
Un ingrédient à mettre sur une pizza|une évidence|une déclaration de guerre|@manger
Ce qu’on emporte en pique-nique|parfait dans le panier|quelle drôle d’idée|@manger
Un plat à manger avec les doigts|c’est fait pour ça|vraiment pas|@manger
Un plat à partager au restaurant|sers-toi, voyons|touche et je mords|@manger
Ce qu’on mange au cinéma sans déranger|personne n’entend rien|toute la salle se retourne|@manger
Un reste oublié au fond du frigo|encore bon|il a commencé à parler|@manger
Ce qu’on apporte quand on est invité|un peu radin|on te réinvite à vie|cuisine desserts boissons chocolat-confiserie
Un bonbon ou un goûter à partager|je le donne à tout le monde|je le cache et je nie|bonbons-gouters chocolat-confiserie desserts
Une sauce ou une épice à doser|une seule goutte|j’en mets partout|epices-aromates cuisine
Un plat à manger en pleine canicule|surtout pas|exactement ça|@manger
Un ingrédient pour une potion|un simple sirop pour la gorge|transforme en crapaud|epices-aromates fruits-legumes insectes jardin`,
  },
  {
    id: 'maison',
    nom: 'À la maison',
    aide: 'Objets, corvées et tiroirs.',
    depart: true,
    lignes: `
Un objet de la maison utile ou pas|il ne sert jamais|il sert tous les jours|@objets
Un objet qu’on fait tomber|il rebondit gentiment|en mille morceaux|@objets
Un objet à emprunter au voisin|il le prête avec plaisir|il change de numéro|@objets
Un objet à avoir sur une île déserte|un poids mort|il me sauve la vie|@objets
Un objet doux ou rugueux au toucher|un nuage|du papier de verre|@objets
Un objet difficile à emballer en cadeau|trois plis et un ruban|une nuit entière|@objets
Un objet pour se battre contre un zombie|je suis perdu|le zombie est perdu|@objets
Un objet à retrouver dans son lit|normal, je dors avec|comment est-ce possible|@objets
Un objet à passer à la douane|bon voyage, monsieur|suivez-nous, monsieur|@objets
Un objet pour faire de la musique|une vraie symphonie|un affreux vacarme|ustensiles bricolage objets
Un objet qu’on perd|je ne m’en aperçois pas|je retourne la maison|@objets
Un objet à montrer à une arrière-grand-mère|elle avait le même|elle crie au sorcier|@objets
Une corvée de la maison|presque un plaisir|je fais semblant de dormir|maison ustensiles
Un outil plus ou moins dangereux|je le confie à un enfant|réservé à un professionnel|bricolage bricolage-outils jardin
Un vêtement plus ou moins chic|pour traîner à la maison|pour épouser une reine|vetements mode-streetwear mode-haute-couture
Un vêtement léger ou chaud|pour la canicule|pour la banquise|vetements mode-streetwear
Un vêtement à porter sous la pluie|très bonne idée|trempé en une minute|vetements mode-streetwear
Ce qu’on trouve dans une poche de manteau|un grand classique|totalement inexplicable|objets jouets bonbons-gouters
Un appareil ou une machine qui fait du bruit|on oublie qu’il est allumé|le voisin frappe au mur|maison bricolage robots-machines
Une plante à faire pousser|elle pousse toute seule|elle meurt si on la regarde|jardin fleurs-plantes jardinage-potager
Un meuble à monter soi-même|dix minutes en sifflant|il reste des vis et des larmes|maison design-mobilier
Un objet à mettre au lave-vaisselle|sans hésiter|catastrophe|@objets
Un bruit entendu la nuit à la maison|il me berce|je vais dormir chez un ami|
Ce qui fait une tache|un coup d’eau et c’est parti|on jette la nappe|cuisine boissons fruits-legumes
Un objet à garder quand on déménage|direct à la poubelle|dans mes bras tout le trajet|@objets
Une cachette pour jouer à cache-cache|on voit mes pieds|on me cherche encore|maison lieux jardin`,
  },
  {
    id: 'dehors',
    nom: 'Voyages et grand air',
    aide: 'Les vacances, la route, le temps qu’il fait.',
    depart: true,
    lignes: `
Un endroit où passer ses vacances|remboursez-moi|je ne rentre plus|@dehors pays-villes
Un endroit où passer la nuit|je dors comme un bébé|les yeux grands ouverts|@dehors
Un endroit calme ou bruyant|on entend une mouche voler|on ne s’entend plus parler|@dehors
Un endroit pour un premier rendez-vous|c’est non|c’est oui tout de suite|@dehors
Un endroit où perdre un enfant de vue|on le voit de partout|on lance un avis de recherche|@dehors
Un endroit à visiter en chaussettes|sans souci|très mauvaise idée|@dehors
Un endroit du monde près ou loin d’ici|la porte à côté|le bout du monde|pays-villes capitales-du-monde iles-archipels
Un véhicule pour aller au travail|personne ne se retourne|toute la rue me regarde|@roule
Un moyen de transport lent ou rapide|un escargot me double|je suis déjà arrivé|@roule
Un véhicule qui donne mal au cœur|j’y lis tranquillement|un sac, vite|@roule
Un temps qu’il fait, beau ou terrible|on déjeune dehors|on dort à la cave|meteo meteo-extreme
La météo un jour de mariage|photos magnifiques|on annule tout|meteo
Ce qu’on met dans sa valise|je ne le sortirai jamais|j’y retourne si je l’oublie|voyages-aeroports vetements plage objets
Ce qui arrive en camping|le grand confort|je rentre à pied|camping-randonnee nature insectes
Ce qui gâche une journée à la plage|à peine gênant|on rentre à la maison|plage marins
Une activité à la montagne|promenade digestive|je fais mon testament avant|montagne escalade-alpinisme
Un souvenir à rapporter de vacances|très bon goût|la honte de l’étagère|objets plage pays-villes
Une excuse pour voyager sans billet|le contrôleur compatit|le contrôleur en rit encore|
Un compagnon de voyage|je change de wagon|on ne se quitte plus|contes animaux metiers super-heros-mascottes
Un bruit de la nature, la nuit|je m’endors avec|un film d’horreur|nature meteo animaux
Un paysage à admirer|je ne lève pas la tête|j’en pleure|nature montagne plage oceans-littoral
Un manège ou une attraction à sensations|pour les tout-petits|je signe une décharge|parcs-attractions
Une plante à toucher|je me roule dedans|avec des gants épais|jardin plantes-etranges fleurs-des-champs arbres-forets
Ce qu’on déterre dans son jardin|tout à fait banal|je préviens un musée|pierres-mineraux prehistoire objets
Une ville ou un pays froid ou chaud|on y claque des dents|on y fond|pays-villes capitales-du-monde poles-antarctique`,
  },
  {
    id: 'ecole',
    nom: 'École et métiers',
    aide: 'Du cahier oublié au métier de rêve.',
    depart: true,
    lignes: `
Un métier ennuyeux ou passionnant|je m’endors le premier jour|je refuse les vacances|metiers
Un métier plus ou moins dangereux|aucun risque|assurance refusée|metiers
Un métier à faire en pyjama|personne ne remarque|renvoyé sur-le-champ|metiers
Un métier dont rêvent les enfants|aucun n’en rêve|tous en rêvent|metiers
Un métier où l’on se lève tôt|grasse matinée|debout avant le coq|metiers
Un métier utile sur une île déserte|on s’en passe très bien|on l’élit chef de l’île|metiers
Une matière d’école qu’on aime ou pas|je dors|je lève la main|ecole-bureau sciences sport culture
Une excuse pour un devoir pas rendu|la maîtresse y croit|la maîtresse appelle les parents|
Ce qu’on trouve dans un cartable|oublié au fond du sac|indispensable tous les jours|ecole-bureau fournitures-rentree
Une bêtise faite à l’école|la maîtresse sourit|conseil de discipline|
Ce qu’on fait au bureau en cachette|personne ne remarque|convoqué chez le patron|ecole-bureau informatique
Un objet à poser sur son bureau|très sérieux|le chef s’inquiète|ecole-bureau jouets objets
Une chose à apprendre|en un après-midi|il faut toute une vie|loisirs sport instruments langues-ecritures
Une science ou une idée à expliquer|un enfant comprend|même le prof est perdu|sciences physique mathematiques
Une invention utile ou pas|on s’en serait passé|on ne vivrait plus sans|inventions-inventeurs objets
Une sortie scolaire|tout le monde bâille dans le car|on en parle encore|lieux nature culture musees-du-monde
Une raison d’arriver en retard|une petite minute|tout le monde est reparti|
Une excuse pour ne pas aller au sport|le prof lève les yeux au ciel|le prof appelle l’ambulance|corps-sante
Un cadeau pour la maîtresse|une gentille attention|tentative de corruption|desserts jardin objets
Un sujet de discours|on écoute jusqu’au bout|on compte les carreaux|
Un problème d’ordinateur ou de téléphone|un enfant le répare|même l’expert pleure|informatique informatique-code applis-smartphones
Un sujet de réunion au travail|réglé en cinq minutes|on y est encore|ecole-bureau
Ce qui peut arriver chez le docteur|un pansement et c’est fini|je m’évanouis|corps-sante medecine-hopital`,
  },
  {
    id: 'ecrans',
    nom: 'Écrans, livres et musique',
    aide: 'Films, chansons, séries et jeux.',
    depart: true,
    lignes: `
Un film ou une série qu’on aime ou pas|j’ai rendu la télé|vu dix fois|cinema films-cultes-francais disney-classiques pixar series-netflix
Un film qui fait peur|je m’endors devant|des cauchemars une semaine|cinema halloween-monstres disney-classiques
Un film qui fait pleurer|pas une larme|toute la boîte de mouchoirs|disney-classiques pixar cinema
Un film à voir avec ses grands-parents|un bon moment|je quitte la pièce|cinema films-cultes-francais
Un dessin animé qu’on aime ou pas|je zappe|je connais les répliques|dessins-animes-enfance disney-classiques pixar
Un personnage à avoir pour ami|je change de trottoir|mon meilleur ami|disney-classiques pixar dessins-animes-enfance
Un personnage comme colocataire|je repars le soir même|bail à vie|disney-classiques super-heros-mascottes contes
Un méchant de film ou de conte|un petit coquin|le mal absolu|disney-classiques contes mythologie
Un instrument à apprendre|en une heure|dix ans de larmes|instruments
Un instrument chez le voisin du dessus|j’écoute avec plaisir|je porte plainte|instruments
Un instrument à transporter|dans la poche|il faut un camion|instruments
Une musique calme ou agitée|pour s’endormir|pour casser le plancher|musique-danse danses instruments
Une danse fatigante|je peux la faire assis|trois jours de courbatures|danses musique-danse
Une chanson à chanter sous la douche|je la murmure|tout l’immeuble en profite|comptines-enfance chansons-disney chanson-francaise
Une chanson au karaoké|la salle se vide|la salle se lève|chanson-francaise chansons-disney tubes-annees-2000
Un livre qu’on aime ou pas|je m’en sers de cale|je le relis chaque année|litterature-jeunesse litterature-francaise contes
Un jeu de société qui fâche|on s’embrasse à la fin|on ne se parle plus|jeux jeux-de-societe
Un jeu dont il faut expliquer les règles|deux phrases suffisent|il faut un tableau|jeux jeux-de-societe
Un jeu vidéo qui énerve|très détendu|la manette vole|consoles-retro jeux-mobiles super-mario
Un super-pouvoir utile ou pas|franchement inutile|le monde à mes pieds|
Un super-pouvoir pour faire ses courses|aucun intérêt|fini en dix secondes|
Un objet transformé en gadget d’espion|il fait rire l’ennemi|il sauve la mission|objets objets-connectes ustensiles
Un message à laisser sur un répondeur|très professionnel|qui a enregistré ça|
Un truc d’internet à expliquer à mamie|elle m’en envoie déjà|elle appelle le docteur|memes emojis`,
  },
  {
    id: 'fete',
    nom: 'Fêtes et loisirs',
    aide: 'Cadeaux, sport, anniversaires.',
    depart: true,
    lignes: `
Un cadeau d’anniversaire à recevoir|merci, il ne fallait pas|je pleure de joie|jouets loisirs objets vetements
Un cadeau pour un bébé|parfait|les parents le confisquent|jouets objets vetements bricolage
Un cadeau de Noël qu’on garde ou pas|revendu le lendemain|gardé toute la vie|noel jouets objets
Un déguisement pour passer inaperçu|on me reconnaît tout de suite|ma mère me vouvoie|contes metiers halloween-monstres animaux
Un déguisement à fabriquer|deux minutes chrono|un mois de travail|contes metiers halloween-monstres
Un sport fatigant|je le fais assis|j’appelle un médecin|@sports
Un sport à regarder à la télé|une excellente sieste|je casse le canapé|@sports
Un sport à faire en costume cravate|je reste élégant|adieu le costume|@sports
Un jeu ou un loisir à voir aux Jeux olympiques|il y est déjà, ou presque|le comité en rit encore|sport loisirs jeux pelote-basque-sports-insolites
Un loisir bon marché ou ruineux|deux pièces suffisent|je vends la voiture|loisirs sport loisirs-creatifs
Une activité pour un dimanche de pluie|impossible|exactement ce qu’il faut|loisirs jeux loisirs-creatifs
Une fête de l’année qu’on attend|un jour comme un autre|je compte les dodos|fetes fetes-du-monde
Ce qui se passe à un anniversaire|très sage|les voisins s’en souviennent|fetes fetes-soirees
Une surprise à faire à quelqu’un|une petite attention|il s’évanouit|fetes animaux objets
Un jouet pour occuper un enfant|lassé en une minute|on ne l’entend plus de l’année|jouets jeux
Un objet sur lequel marcher pieds nus|une caresse|un cri dans la nuit|jouets objets
Une chose à collectionner|très chic|on s’inquiète pour toi|objets figurines-collection fromages insectes
Un tour de magie|on voit la ficelle|on appelle un prêtre|magie-illusion
Une chose avec laquelle jongler|même un débutant|il faut être fou|fruits-legumes ustensiles bricolage
Un numéro de cirque à essayer|je le fais ce soir|jamais de la vie|cirque
Un pari stupide|je le relève tout de suite|même pas pour un million|
Une activité à faire entre amis|on regarde l’heure|on ne voit pas la nuit passer|loisirs jeux sport
Un record du monde à battre|avant le dîner|dix ans d’entraînement|loisirs sport cuisine
Un bruit de fête|un petit pétillement|le chien est sous le lit|fetes instruments
Un projectile pour une bataille entre amis|doux comme un polochon|je me rends tout de suite|fruits-legumes desserts ustensiles`,
  },
  {
    id: 'gens',
    nom: 'La vie de tous les jours',
    aide: 'Manies, petites hontes et grandes joies.',
    depart: true,
    lignes: `
Un petit plaisir de la vie|sympa, sans plus|je ferme les yeux de bonheur|
Un petit malheur du quotidien|je hausse les épaules|la journée est fichue|
Une mauvaise habitude|on la pardonne|insupportable|
Une chose qu’on fait en cachette|je peux l’avouer|je nierai toujours|
Un mensonge plus ou moins gros|tout petit, tout blanc|le nez touche le mur|
Une excuse pour arriver en retard|on y croit|personne n’y croit|
Une raison de se lever le matin|je me recouche|je bondis du lit|
Une bonne nouvelle|tiens, chouette|j’appelle toute la famille|
Une mauvaise surprise|bof, tant pis|je m’assois par terre|
Une phrase à dire à son chien|un ordre sec|une déclaration d’amour|
Un compliment à recevoir|merci, c’est poli|je rougis une semaine|
Un gros mot pour toute la famille|je le dis devant mamie|je le dis dans un coussin|
Une émotion plus ou moins visible|personne ne devine|toute la rue le sait|emotions
Une phrase à dire dans un ascenseur|tout à fait normal|l’autre prend l’escalier|
Une façon de dire bonjour|glaciale|comme si on revenait de la guerre|
Un rêve qu’on fait la nuit|déjà oublié au réveil|je le raconte toute la journée|reves-sommeil contes animaux
Une chose à faire juste avant de dormir|je dors dans la minute|nuit blanche garantie|loisirs boissons
Un métier ou une passion de voisin|je ne l’entends jamais|je dors avec un casque|metiers instruments ferme
Un cadeau difficile à refuser poliment|un simple non merci|je m’invente une allergie|objets animaux vetements
Une situation gênante|un petit toussotement|je change de pays|
Une manie plus ou moins voyante|personne ne la voit|toute la famille en parle|
Une chose qu’on remet à demain|faite dans l’heure|faite dans dix ans|
Une chose qu’on perd|bon débarras|je n’en dors plus|objets
Une phrase que disent les parents|jamais entendue|entendue tous les jours|
Une bonne résolution du Nouvel An|tenue toute l’année|oubliée le lendemain|loisirs sport
Une chose qui fait rire|un petit sourire|j’en ai mal au ventre|
Une chose qui énerve|je respire calmement|je crie dans la forêt|
Une activité qui demande un effort|sans lever le petit doigt|trois jours au lit|loisirs sport`,
  },
  {
    id: 'legendes',
    nom: 'Monstres, contes et magie',
    aide: 'Le dragon, la fée, et ce qu’il y a sous le lit.',
    depart: true,
    lignes: `
Un monstre à trouver chez soi|je l’adopte|je déménage|halloween-monstres mythologie contes
Un monstre pour garder les enfants|ils le réclament|plus jamais|halloween-monstres mythologie contes
Un personnage de conte digne de confiance|je change la serrure|je lui prête ma voiture|contes andersen-grimm
Un personnage de conte au restaurant|des manières parfaites|on nous demande de partir|contes andersen-grimm
Une créature de légende comme chef|je démissionne|je la suis au bout du monde|@legendes
Un pouvoir de sorcier|juste pour amuser la galerie|interdit partout|magie-sorcellerie
Un objet magique plus ou moins puissant|un joli porte-clés|il plie le monde en deux|magie-sorcellerie contes mythologie
Une malédiction à subir|un peu agaçante|ruine toute la famille|
Un vœu à faire à un génie|petit joueur|le génie demande une pause|
Une chose à trouver sous son lit|un mouton de poussière|je dors debout au salon|halloween-monstres insectes jouets
Un déguisement d’Halloween qui fait peur|on me tapote la tête|on me jette les bonbons|halloween-monstres
Ce qui se passe dans une maison hantée|une porte grince|même le fantôme est parti|halloween-monstres maison
Un objet pour affronter un dragon|il éclate de rire|il se rend|moyen-age ustensiles bricolage
Un dieu ou un héros plus ou moins puissant|il ouvre un bocal, et encore|il éteint le soleil|mythologie dieux-grecs mythologie-nordique
Un ingrédient de sorcière à trouver|vendu au marché|une expédition de dix ans|insectes jardin epices-aromates halloween-monstres
Un rôle ou un métier au château|je balaie|je règne|moyen-age chevaliers-chateaux
Une quête de héros|finie avant le goûter|toute une trilogie|
Un sort raté|personne n’a rien vu|le chat parle encore|animaux objets
Ce que demande un extraterrestre|son chemin|la planète entière|espace
Un endroit de l’espace où s’installer|la banlieue de la Terre|personne n’entend mes appels|espace astronomie
Une prophétie inquiétante|il pleuvra peut-être|fin du monde mardi|
Un porte-bonheur plus ou moins efficace|il porte malheur|je gagne à tous les coups|superstitions objets
Un trésor à découvrir|de quoi acheter du pain|de quoi acheter une île|pirates pierres-mineraux`,
  },
  {
    id: 'jadis',
    nom: 'Autrefois et plus tard',
    aide: 'Le Moyen Âge, les pirates, l’an prochain.',
    depart: true,
    lignes: `
Une époque ou un monde où vivre|une minute suffit|je n’en reviens pas|@jadis
Ce qui peut arriver au Moyen Âge|une journée tranquille|on allume le bûcher|moyen-age
Un personnage à bord d’un bateau pirate|il épluche les légumes|la terreur des mers|pirates
Une chose à faire dans un saloon|personne ne lève la tête|le pianiste s’arrête de jouer|far-west
Une chose à rapporter dans sa caverne|la tribu applaudit|la tribu s’enfuit|prehistoire dinosaures
Un objet à montrer à un homme des cavernes|il s’en sert aussitôt|il fonde une religion|objets informatique bricolage
Un objet récent ou très ancien|sorti ce matin|au musée, sous verre|consoles-retro nostalgie-annees-90 objets
Un objet à emporter dans le passé|personne n’en veut|on me couronne roi|objets informatique bricolage
Une invention du futur|en vente la semaine prochaine|pas avant mille ans|robots-machines espace
Un souvenir d’enfance|un petit sourire|la larme à l’œil|jouets jeux nostalgie-annees-90 bonbons-gouters
Un objet à enterrer pour nos descendants|ils rebouchent le trou|ils ouvrent un musée|objets jouets informatique
Un exploit de chevalier|il est monté sur son cheval|on le chante mille ans après|moyen-age legendes-arthuriennes
Un château ou un monument où habiter|je préfère ma chambre|je pose mes valises|monuments-du-monde chevaliers-chateaux
Une chose à faire quand on sera vieux|comme tout le monde|les petits-enfants sont choqués|loisirs sport
Une nouvelle à crier sur la place du village|on hausse les épaules|on sonne les cloches|
Un habit d’autrefois à porter aujourd’hui|je le mets demain|une vraie torture|vetements moyen-age annees-folles
Une punition d’autrefois|on en rit|on ne recommence jamais|
Un moment du passé à visiter|cinq minutes et je rentre|je m’y installe|@jadis
Un voyage à l’ancienne|rentrés pour le dîner|on en parle cent ans après|grandes-explorations bateaux-navires
Un caprice de roi ou de reine|un oreiller de plus|un deuxième Versailles|`,
  },
  {
    id: 'sensations',
    nom: 'À vue de nez',
    aide: 'Le bruit, la taille, l’odeur, le poids.',
    depart: true,
    lignes: `
Une chose bruyante|on tend l’oreille|on se bouche les oreilles|instruments animaux transports bricolage
Une odeur agréable ou non|j’en ferais un parfum|j’ouvre toutes les fenêtres|cuisine fromages jardin animaux
Une chose petite ou grande|elle tient sous un ongle|on la voit depuis la Lune|animaux objets nature lieux
Une chose légère ou lourde|un souffle l’emporte|il faut une grue|animaux objets transports instruments
Une chose lente ou rapide|on s’endort en la regardant|on n’a rien vu passer|transports animaux sport
Une chose froide ou chaude|on claque des dents|on fond|meteo nature cuisine boissons
Une chose bon marché ou hors de prix|une pièce au fond de la poche|toute une vie d’économies|objets transports vetements cuisine
Une chose fragile ou solide|un souffle la casse|indestructible|objets nature bricolage
Une chose aux couleurs vives|un matin de brume|ça pique les yeux|fruits-legumes oiseaux jardin vetements
Une chose plus ou moins ronde|pleine d’angles|une bille parfaite|fruits-legumes objets jouets
Une chose plus ou moins douce|elle râpe la peau|plus douce qu’un chaton|animaux vetements maison
Une chose qui colle aux doigts|elle glisse des mains|soudée à vie|desserts cuisine bricolage
Une chose qui brille|toute terne|lunettes de soleil obligatoires|objets nature espace fetes
Une chose qui dure longtemps|un clin d’œil|une éternité|loisirs nature
Une chose plus ou moins rare|à tous les coins de rue|une seule au monde|objets animaux nature
Une chose qu’on a peur de casser|je marche dessus sans crainte|je n’ose pas respirer|objets ustensiles nature
Une chose sale ou propre|à désinfecter d’urgence|on mangerait dessus|maison lieux ustensiles
Une chose basse ou haute|je l’enjambe|il y a de la neige au sommet|lieux nature monuments-du-monde
Une chose plus ou moins profonde|une flaque|on n’a jamais vu le fond|nature marins grottes-speleologie
Une chose qui pique|du coton|aïe, aïe, aïe|jardin animaux bricolage plantes-etranges
Une chose sèche ou mouillée|sèche comme un biscuit|il faut l’essorer|nature meteo plage maison
Une chose qui consomme de l’électricité|une petite pile|toute une centrale|maison bricolage robots-machines transports`,
  },
  {
    id: 'absurde',
    nom: 'Franchement absurde',
    aide: 'Pour les tables qui n’ont peur de rien.',
    depart: true,
    lignes: `
Une chose à emporter dans une fusée|indispensable|qui a mis ça là|@objets animaux
Un objet à lâcher du haut d’un toit|personne ne lève la tête|la rue est évacuée|@objets
Un animal au volant|une conduite souple|permis retiré|@betes
Un animal élu président|on démissionne tous|réélu à vie|@betes
Un animal au téléphone|une excellente conversation|il a raccroché|@betes
Un objet à utiliser comme oreiller|une nuit parfaite|je me réveille avec une minerve|@objets
Un objet à porter comme chapeau|très élégant|je sors par derrière|ustensiles objets maison
Un objet à utiliser comme parapluie|bien au sec|trempé jusqu’aux os|ustensiles objets maison
Une phrase à dire à un ours|il s’assoit et écoute|il s’énerve|
Un mot comme prénom de poisson rouge|un prénom classique|le poisson porte plainte|cuisine objets metiers
Un plat à servir au roi|une médaille|le donjon|cuisine desserts insectes fruits-legumes
Une façon d’entrer dans une pièce|personne ne se retourne|tout le monde applaudit|transports danses animaux
Une façon de traverser une rivière|sans se mouiller|on a retrouvé une chaussure|transports animaux loisirs
Une façon de quitter une fête|personne ne remarque|on en parle encore|transports danses
Une raison d’appeler les pompiers|ils soupirent|toute la caserne arrive|
Une chose à trouver dans sa soupe|c’est dans la recette|j’appelle le patron|cuisine objets insectes
Une chose à voler dans un musée|personne ne remarque|mon visage est partout|culture objets egypte-ancienne
Un sport à inventer avec ce qu’on veut|bientôt olympique|interdit dans tous les pays|animaux objets ustensiles
Un complice pour un braquage|il parle à la police|un génie du crime|contes animaux metiers
Une chose à faire tomber en public|je ramasse|je pars sans me retourner|objets cuisine vetements
Un métier à confier à un chat|embauché|renvoyé avant midi|metiers
Un métier à confier à un éléphant|il est né pour ça|tout est cassé|metiers
Une chose à cacher sous son chapeau|ni vu ni connu|le chapeau bouge|fruits-legumes oiseaux objets
Une chose ou un personnage à épouser|plutôt rester seul|oui, tout de suite|desserts objets contes
Une arme pour une bataille de cuisine|les autres rient|les autres fuient|ustensiles cuisine
Une chose à gonfler à l’hélium|un ballon suffit|il en faut mille|animaux objets transports
Une phrase à se faire tatouer|un beau poème|je porte des manches longues|
Un bruit à imiter avec la bouche|facile|je crache partout|animaux transports instruments`,
  },
  {
    id: 'petits',
    nom: 'Pour les plus jeunes',
    aide: 'Dès qu’on sait compter jusqu’à cent.',
    depart: true,
    lignes: `
Un animal petit ou grand|tout petit|énorme|@betes
Un animal qui fait peur|je lui fais un bisou|je me cache|@betes
Une chose à manger|beurk|miam|cuisine desserts fruits-legumes
Un jouet qu’on aime|bof|mon préféré|jouets jeux
Une chose qui fait du bruit|chut|boum|instruments transports animaux meteo
Une chose qui vole|tout bas|tout là-haut|oiseaux insectes espace avions-aviation
Une chose qui roule, petite ou grande|elle tient dans ma main|un camion géant|transports voitures
Une chose froide|à peine fraîche|glacée|meteo montagne glaces-sorbets
Une bêtise|toute petite|énorme|
Un bobo|un bisou et c’est fini|on va à l’hôpital|corps-sante
Un monstre qui fait peur|il me fait rire|je me cache|halloween-monstres contes
Une maison pour y habiter|une niche|un palais|lieux
Un jeu pour la récré|on reste assis|on court partout|jeux loisirs sport
Un habit pour tous les jours ou pour la fête|un vieux pyjama|une tenue de prince|vetements
Une chose qui sent bon|pouah|encore|cuisine jardin desserts
Une bête de la mer, petite ou grande|petite comme une crevette|grande comme une baleine|marins
Un héros plus ou moins fort|je le bats|il porte une montagne|contes disney-classiques super-heros-mascottes
Une chose qui se casse|jamais|tout de suite|objets ustensiles jouets
Un outil qui peut faire mal|pour jouer|attention les doigts|bricolage
Un fruit ou un légume à finir|je le cache dans ma serviette|j’en veux encore|fruits-legumes`,
  },
  {
    id: 'piquant',
    nom: 'Le rayon piquant',
    aide: 'Entre adultes : amour, soirées et mauvaise foi.',
    depart: false,
    lignes: `
Une phrase de drague|elle me fait sourire|j’appelle la sécurité|
Une idée de premier rendez-vous|on se revoit demain|je sors par la fenêtre|lieux loisirs
Un plat à manger au premier rendez-vous|un très bon choix|adieu le premier baiser|cuisine fromages street-food
Une raison de rompre|on peut en parler|la valise est déjà prête|
Un message à envoyer après minuit|un simple coucou|je change de numéro|
Un objet à découvrir chez une conquête|quel bon goût|je remets mes chaussures|objets halloween-monstres insectes jouets
Une tenue pour dormir à deux|glaciale|torride|vetements
Un endroit où s’embrasser|très sage|on nous a filmés|lieux transports nature
Un mensonge dans un couple|par gentillesse|j’appelle mon avocat|
Un secret de famille|une recette de cuisine|le repas de Noël est annulé|
Un sujet au dîner de la belle-famille|je marque des points|on ne m’invite plus|cuisine metiers loisirs
Un surnom à donner à son amoureux|très mignon|on se sépare|animaux desserts fruits-legumes
Une phrase à dire à son ex|très polie|il appelle son avocat|
Une chose à faire en plein télétravail|tout à fait professionnel|surtout, coupe la caméra|loisirs maison
Une raison de se faire renvoyer|une petite erreur|une légende dans la profession|
Ce qui se passe à un pot de départ|un discours et des chips|la direction ouvre une enquête|fetes-soirees
Un réveil de lendemain de fête|frais comme un gardon|qui sont ces gens|fetes-soirees
Une façon de danser en boîte de nuit|très discrète|la piste se vide|danses animaux
Une photo à ne pas laisser traîner|un peu gênante|je quitte le pays|
Un cadeau de Saint-Valentin|l’amour fou|un mois sur le canapé|objets ustensiles bricolage desserts
Une anecdote de témoin à un mariage|tout le monde est ému|le divorce est prononcé|
Une dépense à passer en note de frais|remboursée sans question|remboursée au tribunal|cuisine loisirs transports
Un talent pour séduire|ça n’aide pas beaucoup|irrésistible|metiers instruments danses
Un bruit au lit|un petit ronflement|le voisin applaudit|animaux instruments
Une phrase de mauvaise foi|un petit oubli, peut-être|il faudrait un trophée|
Un achat à cacher à sa moitié|quelques pièces|on mange des pâtes trois mois|vetements bricolage-outils jouets
Un talent inavouable|je le raconte à table|je l’emporte dans la tombe|
Un péché mignon|un carré de chocolat|je préfère ne rien dire|desserts fromages loisirs`,
  },
];

/**
 * Les univers : chaque thème de la réserve d'Undertom (One Piece, le rugby, les volcans…)
 * devient un thème de jeu : son nom, ce qu'il faut y chercher, et deux bouts.
 * `personnes` : quand le rayon parle de gens qui existent, on ne juge que ce qu'on en sait,
 * jamais ce qu'ils valent.
 */
export const AXES = {
  univers: [
    ['un souvenir marquant', 'vite oublié', 'inoubliable'],
    ['un truc utile en vrai', 'il ne servirait à rien', 'il servirait tous les jours'],
    ['un truc à ramener chez soi', 'je le laisse aux autres', 'je le veux tout de suite'],
    ['un truc impressionnant', 'personne ne remarque', 'on reste bouche bée'],
    ['un truc plus ou moins connu', 'tout le monde connaît', 'seuls les vrais connaissent'],
    ['un truc à dessiner', 'un enfant y arrive', 'même un artiste renonce'],
    ['un truc à mimer', 'on devine tout de suite', 'on cherche encore demain'],
  ],
  musique: [
    ['un truc calme ou agité', 'pour la sieste', 'pour casser le plancher'],
    ['un nom ou un titre connu', 'inconnu à cette table', 'connu de toute la table'],
    ['un truc que je connais', 'je n’en sais presque rien', 'je sais tout par cœur'],
    ['un truc à faire deviner', 'on devine tout de suite', 'on cherche encore demain'],
  ],
  sport: [
    ['un truc à expliquer', 'deux mots suffisent', 'il faut un tableau'],
    ['un nom ou un mot connu', 'inconnu à cette table', 'connu de toute la table'],
    ['un truc à mimer', 'on devine tout de suite', 'on cherche encore demain'],
    ['un truc passionnant', 'on bâille', 'on saute au plafond'],
  ],
  personnes: [
    ['un nom connu', 'inconnu à cette table', 'connu de toute la table'],
    ['un nom à faire deviner', 'on devine tout de suite', 'on cherche encore demain'],
    ['un nom dont on parle', 'on n’en parle jamais', 'on en parle tout le temps'],
  ],
  savoir: [
    ['un truc à expliquer', 'deux mots suffisent', 'il faut toute la soirée'],
    ['un truc plus ou moins connu', 'tout le monde connaît', 'seuls les vrais connaissent'],
    ['un truc à dessiner', 'un enfant y arrive', 'même un artiste renonce'],
    ['un truc étonnant', 'tout à fait banal', 'incroyable mais vrai'],
  ],
  delices: [
    ['un truc à goûter', 'je le laisse aux autres', 'j’en reprends trois fois'],
    ['un truc plus ou moins fort en goût', 'tout doux', 'il faut s’accrocher'],
    ['un truc à préparer soi-même', 'un enfant y arrive', 'réservé aux grands chefs'],
  ],
} as const satisfies Record<string, readonly (readonly [string, string, string])[]>;
