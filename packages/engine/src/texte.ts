/** Les textes tapés : prénoms et exemples, nettoyés et bornés. */
export const NOM_MAX = 14;
/** Un exemple doit tenir sur un vêtement, à douze sur un téléphone. */
export const EXEMPLE_MAX = 30;

/** Minuscules, sans accents ni ligatures, ponctuation remplacée par des espaces. */
export function aplatir(texte: string): string {
  return texte
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Un texte tapé, nettoyé : ni caractères de contrôle, ni espaces en trop, longueur bornée. */
export function nettoyer(texte: string, max: number): string {
  const propre = texte
    .normalize('NFC')
    .replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return [...propre].slice(0, max).join('').trim();
}

/** Deux prénoms de même clé se confondraient (« Léa » et « lea »). */
export const cleNom = (nom: string): string => aplatir(nom).replace(/ /g, '') || nom.toLowerCase();

const NOMBRES = new Set(
  'zero un une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt vingts trente quarante cinquante soixante septante octante nonante cent cents et sur pour pourcent'.split(' '),
);
const CREUX = new Set(['un', 'une', 'et', 'sur', 'pour']);

/**
 * L'exemple dit-il un nombre ? Tout chiffre, ou une phrase qui n'est faite que de nombres
 * (« quarante-deux », « neuf sur dix »). « Un mille-feuille » et « Cent ans de sommeil » passent.
 */
export function ditUnNombre(texte: string): boolean {
  if (/\p{N}/u.test(texte)) return true;
  const mots = aplatir(texte).split(' ').filter(Boolean);
  return mots.length > 0 && mots.every((m) => NOMBRES.has(m)) && mots.some((m) => !CREUX.has(m));
}
