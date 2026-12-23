// Short forms for card labels. A card is narrow (about 140px of text on a phone), so a long name or series is
// shortened here on purpose, instead of being cut off with "…" or wrapped onto a second line. The full text stays
// in the detail dialog.

const SHORT_NAME: Readonly<Record<string, string>> = {
  'Agatsuma Zenitsu': 'Zenitsu',
  'Fushiguro Megumi': 'Megumi',
  'Cadis Etrama Di Raizel': 'Cadis Raizel',
  'Khun Aguero Agnis': 'Khun Agnis',
  'Kitamura Motoyasu': 'Motoyasu',
  'Maka Albarn & Soul': 'Maka & Soul',
  'Rak Wraithraiser': 'Rak',
  'Shinazugawa Sanemi': 'Sanemi',
};

const SHORT_WORK: Readonly<Record<string, string>> = {
  "A Returner's Magic Should Be Special": "Returner's Magic",
  'Certain Scientific Railgun': 'Railgun',
  'Cyberpunk: Edgerunners': 'Edgerunners',
  'Darling in the FranXX': 'FranXX',
  "JoJo's Bizarre Adventure": "JoJo's Adventure",
  'Kaguya-sama: Love is War': 'Kaguya-sama',
  'Legend of the Northern Blade': 'Northern Blade',
  'My Dress-Up Darling': 'Dress-Up Darling',
  "Omniscient Reader's Viewpoint": 'Omniscient Reader',
  'One Piece Film: Red': 'One Piece Red',
  'Return of the Mount Hua Sect': 'Mount Hua Sect',
  'Tengen Toppa Gurren Lagann': 'Gurren Lagann',
  'Tensei Shitara Slime Datta Ken': 'Tensei Slime',
  'The Eminence in Shadow': 'Eminence in Shadow',
  'The Greatest Estate Developer': 'Estate Developer',
};

/** The hero name as printed on a card. */
export const cardName = (name: string): string => SHORT_NAME[name] ?? name;

/** The series name as printed on a card or a group header. */
export const cardWork = (work: string): string => SHORT_WORK[work] ?? work;
