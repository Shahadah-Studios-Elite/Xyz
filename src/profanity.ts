// Add or remove words in this list anytime
const BANNED_WORDS = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'pussy',
  'cunt',
  'slut',
  'whore',
  'fag',
  'faggot',
  'nigger',
  'nigga',
  'retard',
  'kys',
  'motherfucker',
  'bullshit',
  'dumbass',
  'jackass',
  'cock',
  'porn',
  'sex',
  'nude',
  'nudes',
  'merde',
  'putain',
  'salope',
  'connard',
  'connasse',
  'encule',
  'fdp',
  'ntm',
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[@4]/g, 'a')
    .replace(/[3]/g, 'e')
    .replace(/[1!|]/g, 'i')
    .replace(/[0]/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/[7]/g, 't')
    .replace(/[*._-]+/g, '');
}

export function containsProfanity(text: string): boolean {
  if (!text) return false;
  const cleaned = normalizeText(text);
  const words = cleaned.split(/\s+/);

  return BANNED_WORDS.some((bad) => {
    const regex = new RegExp(`\\b${bad}\\b`, 'i');
    return regex.test(cleaned) || words.includes(bad);
  });
}

export function censorProfanity(text: string): string {
  if (!text) return text;
  let result = text;

  BANNED_WORDS.forEach((bad) => {
    const regex = new RegExp(`\\b${bad}\\b`, 'gi');
    result = result.replace(regex, (match) => '*'.repeat(match.length));
  });

  return result;
}
