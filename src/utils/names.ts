const ADJECTIVES = ['Swift', 'Bright', 'Calm', 'Eager', 'Gentle', 'Happy', 'Kind', 'Lively', 'Noble', 'Quick', 'Silent', 'Wise', 'Bold', 'Clever', 'Daring'] as const;
const NOUNS = ['Fox', 'Eagle', 'Bear', 'Wolf', 'Owl', 'Hawk', 'Deer', 'Lion', 'Tiger', 'Panda', 'Falcon', 'Otter', 'Raven', 'Swan', 'Lynx'] as const;

const pick = <T>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)];

export function generateName(): string {
  return `${pick(ADJECTIVES)} ${pick(NOUNS)}`;
}
