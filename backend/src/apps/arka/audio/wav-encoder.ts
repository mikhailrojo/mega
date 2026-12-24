import {
  BITS_PER_SAMPLE,
  CHANNEL_COUNT,
  WAV_HEADER_BYTES,
} from './audio.constants.js';

const BITS_PER_BYTE = 8;
const PCM_FORMAT = 1;
const FMT_CHUNK_BYTES = 16;
const RIFF_SIZE_OFFSET = 8;

export const encodeWav = (samples: Int16Array, sampleRate: number): Buffer => {
  const bytesPerSample = BITS_PER_SAMPLE / BITS_PER_BYTE;
  const dataBytes = samples.length * bytesPerSample * CHANNEL_COUNT;
  const header = Buffer.alloc(WAV_HEADER_BYTES);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(WAV_HEADER_BYTES - RIFF_SIZE_OFFSET + dataBytes, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(FMT_CHUNK_BYTES, 16);
  header.writeUInt16LE(PCM_FORMAT, 20);
  header.writeUInt16LE(CHANNEL_COUNT, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * bytesPerSample * CHANNEL_COUNT, 28);
  header.writeUInt16LE(bytesPerSample * CHANNEL_COUNT, 32);
  header.writeUInt16LE(BITS_PER_SAMPLE, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataBytes, 40);
  const data = Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength);
  return Buffer.concat([header, data]);
};
