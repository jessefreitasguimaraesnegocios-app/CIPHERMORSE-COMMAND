/**
 * Advanced scrambling mechanism based on an access code.
 * Combines a Fisher-Yates shuffle with a stream cipher substitution
 * for enhanced security while maintaining efficiency.
 */

const SALT = "MIL-SPEC-2026-CIPHERMORSE-V2";
const ALPHABET = ['.', '-', '/', ' '];
const ALPHABET_MAP: Record<string, number> = { '.': 0, '-': 1, '/': 2, ' ': 3 };

/**
 * 32-bit FNV-1a hash for robust seed generation
 */
function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Xorshift PRNG for high-quality pseudo-random numbers
 */
class Xorshift {
  private state: number;
  constructor(seed: number) {
    this.state = seed || 1;
  }
  next(): number {
    let x = this.state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    this.state = x >>> 0;
    return this.state / 4294967296;
  }
}

export function scrambleMorse(morse: string, accessCode: string): string {
  if (!accessCode) return morse;
  
  const seed = hashString(accessCode + SALT);
  const prng = new Xorshift(seed);
  const chars = morse.split('');
  const alphabetSize = ALPHABET.length;
  
  // 1. Stream Cipher Substitution (Vigenere-style shift)
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (ALPHABET_MAP[char] !== undefined) {
      const shift = Math.floor(prng.next() * alphabetSize);
      const newIdx = (ALPHABET_MAP[char] + shift) % alphabetSize;
      chars[i] = ALPHABET[newIdx];
    } else {
      // Still advance PRNG to keep sequence consistent if we ever add non-alphabet chars
      prng.next();
    }
  }
  
  // 2. Fisher-Yates Shuffle (Position Scrambling)
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(prng.next() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  
  return chars.join('');
}

export function unscrambleMorse(scrambled: string, accessCode: string): string {
  if (!accessCode) return scrambled;
  
  const seed = hashString(accessCode + SALT);
  const prng = new Xorshift(seed);
  const chars = scrambled.split('');
  const alphabetSize = ALPHABET.length;
  
  // Phase 1: Substitution shifts
  const shifts: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    shifts.push(Math.floor(prng.next() * alphabetSize));
  }
  
  // Phase 2: Shuffle indices
  const swapSequence: number[] = [];
  for (let i = chars.length - 1; i > 0; i--) {
    swapSequence.push(Math.floor(prng.next() * (i + 1)));
  }
  
  // Reverse Phase 2: Undo Shuffle
  for (let i = swapSequence.length - 1; i >= 0; i--) {
    const j = swapSequence[i];
    const originalIdx = i + 1;
    [chars[originalIdx], chars[j]] = [chars[j], chars[originalIdx]];
  }
  
  // Reverse Phase 1: Undo Substitution
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (ALPHABET_MAP[char] !== undefined) {
      const shift = shifts[i];
      const newIdx = (ALPHABET_MAP[char] - shift + alphabetSize) % alphabetSize;
      chars[i] = ALPHABET[newIdx];
    }
  }
  
  return chars.join('');
}
