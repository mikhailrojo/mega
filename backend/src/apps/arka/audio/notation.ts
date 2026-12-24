import type { MelodyNote } from '../domain/melody.js';

const REST_SYMBOL = '-';
const NOTE_SEPARATOR = ':';

export const parseNotation = (notation: string): MelodyNote[] =>
  notation
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [pitch, beats] = token.split(NOTE_SEPARATOR);
      if (pitch === undefined || beats === undefined) {
        throw new Error(`Invalid note token: ${token}`);
      }
      return { pitch: pitch === REST_SYMBOL ? null : pitch, beats: Number(beats) };
    });
