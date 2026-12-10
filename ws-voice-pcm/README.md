# ws-voice-pcm

브라우저 마이크가 주는 Float32 샘플(44.1kHz 또는 48kHz)을 음성 인식 서버가 받는 16kHz, 16비트, 모노 PCM으로 바꾸고, 9600바이트(0.3초) 조각으로 자르는 예제입니다.

글: [socket.io 없이 순수 WebSocket으로 만든 AI 음성 채팅: 재연결, 핑퐁, AudioWorklet 16kHz PCM](https://velog.io/@parkjisu6239)

## 실행

의존성은 없습니다. Node 18 이상에서 바로 실행합니다.

```bash
cd ws-voice-pcm
npm start   # 또는 node src/run.js
```

## 파일

| 파일 | 내용 |
|---|---|
| `src/pcm.js` | 선형 보간 리샘플링(`resampleLinear`), Float32 → Int16 변환(`toInt16`), RMS 볼륨(`rms`), 고정 크기 청크 자르기(`takeChunks`) |
| `src/pcm16-worklet.js` | 위 함수로 마이크 입력을 8192샘플씩 모아 16kHz Int16 PCM으로 바꿔 메인 스레드에 보내는 `AudioWorkletProcessor` |
| `src/run.js` | 440Hz 사인파 8192샘플로 변환 길이·값·청크 계산을 확인하는 셀프 체크 |

`src/pcm16-worklet.js`는 브라우저에서 `audioContext.audioWorklet.addModule()`로 불러옵니다. Node에서는 `src/run.js`가 같은 순수 함수만 확인합니다.

## 예상 출력

```
8192샘플(44.1kHz) → 2973샘플(16kHz) → 5946바이트, 9600바이트 청크 = 0.3초
```

검사가 하나라도 틀리면 `Assertion failed` 줄이 함께 찍힙니다.
