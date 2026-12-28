/**
 * Les dix tissus. Chacun a le sien : une couleur et un motif, pour qu'on se reconnaisse même
 * sans voir les couleurs. Les motifs sont dessinés dans `composants/Motifs.tsx`.
 */
export interface Tissu {
  nom: string;
  /** La couleur unie, sous le texte. */
  corps: string;
  /** Ce qui s'écrit dessus. */
  encre: string;
  /** Les coutures et le contour. */
  fil: string;
}

export const TISSUS: readonly Tissu[] = [
  { nom: 'rayures', corps: '#fdfbf3', encre: '#17334a', fil: '#8fa3b3' },
  { nom: 'pois', corps: '#c4281a', encre: '#ffffff', fil: '#84150b' },
  { nom: 'citrons', corps: '#ffd02e', encre: '#17334a', fil: '#b88500' },
  { nom: 'vichy', corps: '#17734a', encre: '#ffffff', fil: '#0b4a2e' },
  { nom: 'fleurs', corps: '#fbb7ce', encre: '#17334a', fil: '#c65c84' },
  { nom: 'jean', corps: '#27589c', encre: '#ffffff', fil: '#f3a03c' },
  { nom: 'chevrons', corps: '#f89a3a', encre: '#17334a', fil: '#b05a08' },
  { nom: 'écossais', corps: '#74295f', encre: '#ffffff', fil: '#47123a' },
  { nom: 'étoiles', corps: '#1a2a52', encre: '#ffffff', fil: '#0b1530' },
  { nom: 'torchon', corps: '#b5ebe3', encre: '#17334a', fil: '#3d958a' },
];

export const tissu = (i: number): Tissu => TISSUS[((i % TISSUS.length) + TISSUS.length) % TISSUS.length]!;
export const motif = (i: number): string => `url(#motif-${((i % TISSUS.length) + TISSUS.length) % TISSUS.length})`;
