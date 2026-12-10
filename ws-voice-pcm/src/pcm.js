// 마이크 Float32 샘플을 16kHz Int16 PCM으로 바꾸는 순수 함수들.
// AudioWorkletProcessor 안에서도, Node에서도 그대로 돌아간다.

export const TARGET_RATE = 16000;

// 선형 보간 리샘플링
export function resampleLinear(input, fromRate, toRate = TARGET_RATE) {
  const ratio = fromRate / toRate;
  const out = new Float32Array(Math.ceil(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const pos = i * ratio;
    const left = Math.floor(pos);
    const right = Math.min(left + 1, input.length - 1);
    out[i] = input[left] + (input[right] - input[left]) * (pos - left);
  }
  return out;
}

// [-1, 1] 실수를 16비트 부호 있는 정수로
export function toInt16(samples) {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

// 무음 판정용 RMS 볼륨 (0~1)
export function rms(samples) {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return Math.sqrt(sum / samples.length);
}

// 바이트를 고정 크기 청크로 자르고 남은 바이트를 돌려준다
export function takeChunks(bytes, chunkSize) {
  const chunks = [];
  let offset = 0;
  while (bytes.length - offset >= chunkSize) {
    chunks.push(bytes.subarray(offset, offset + chunkSize));
    offset += chunkSize;
  }
  return { chunks, rest: bytes.slice(offset) };
}
