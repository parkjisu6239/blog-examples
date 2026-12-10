import { resampleLinear, toInt16, rms, takeChunks } from './pcm.js';

const frame = new Float32Array(8192).map((_, i) => Math.sin((2 * Math.PI * 440 * i) / 44100) * 0.5);
const down = resampleLinear(frame, 44100);
console.assert(down.length === 2973, 'length', down.length);

const pcm = toInt16(new Float32Array([-1, -0.5, 0, 0.5, 1, 2]));
console.assert(pcm.join() === '-32768,-16384,0,16383,32767,32767', pcm.join());

console.assert(rms(new Float32Array(100)) === 0);
console.assert(Math.abs(rms(frame) - 0.5 / Math.SQRT2) < 0.01);

const bytes = new Uint8Array(toInt16(down).buffer); // 5946바이트
const first = takeChunks(bytes, 9600);
console.assert(first.chunks.length === 0 && first.rest.length === 5946);
const merged = new Uint8Array([...first.rest, ...bytes]);
const second = takeChunks(merged, 9600);
console.assert(second.chunks.length === 1 && second.rest.length === 2292);

console.log(`8192샘플(44.1kHz) → ${down.length}샘플(16kHz) → ${bytes.length}바이트, 9600바이트 청크 = ${9600 / 2 / 16000}초`);
