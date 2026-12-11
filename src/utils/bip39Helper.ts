import { validateMnemonic, entropyToMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english';

export const WORDLIST: readonly string[] = wordlist;

export function isValidMnemonic(phrase: string): boolean {
  return validateMnemonic(phrase, wordlist);
}

export function generateMnemonicWords(wordCount: 12 | 24): string {
  const byteLength = wordCount === 12 ? 16 : 32;
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return entropyToMnemonic(bytes, wordlist);
}

export function findMissingWordsAtPosition(words: string[], position: number): string[] {
  const found: string[] = [];
  const insertAt = position - 1;
  for (let i = 0; i < WORDLIST.length; i++) {
    const candidate = [...words];
    candidate.splice(insertAt, 0, WORDLIST[i]);
    const phrase = candidate.join(' ');
    if (validateMnemonic(phrase, wordlist)) {
      found.push(phrase);
    }
  }
  return found;
}

export function shuffleWords(words: string[]): string[] {
  const arr = [...words];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}
