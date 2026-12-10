// AudioWorklet 쪽 코드. 브라우저에서 audioWorklet.addModule()로 불러온다.
// 실제로 쓸 때는 pcm.js의 함수를 이 파일 안에 함께 번들하거나 복사해 넣는다.
import { resampleLinear, toInt16, rms } from './pcm.js';

const FRAME = 8192; // 이만큼 모이면 메인 스레드로 보낸다

class Pcm16Worklet extends AudioWorkletProcessor {
  buf = new Float32Array(FRAME);
  len = 0;

  process(inputs) {
    const ch = inputs[0][0];
    if (!ch) return true; // 입력이 아직 없을 때
    this.buf.set(ch.subarray(0, FRAME - this.len), this.len);
    this.len = Math.min(FRAME, this.len + ch.length);
    if (this.len === FRAME) this.flush();
    return true;
  }

  flush() {
    const pcm = toInt16(resampleLinear(this.buf, sampleRate));
    this.port.postMessage({ pcm, volume: rms(this.buf) }, [pcm.buffer]);
    this.len = 0;
  }
}

registerProcessor('pcm16-worklet', Pcm16Worklet);
