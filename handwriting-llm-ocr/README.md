# handwriting-llm-ocr

손글씨 풀이 이미지를 LLM으로 읽을 때 쓰는 두 가지 조각입니다.

- `normalize.py`: 모델이 낸 줄·조각 JSON을 **고정 출력 규격** 하나로 바꿉니다. 모델을 바꿔도 화면 쪽 코드는 이 규격만 알면 됩니다. 식은 일반 글자(`12÷4=3`, `180°-70°=110°`)로, 분수·거듭제곱만 `\( \)` 수식으로 남깁니다.
- `score.py`: 인식 결과를 정답과 비교합니다. 완전 일치, 문자 오류율(CER), **지어낸 낱말 비율**, 같은 이미지를 여러 번 돌렸을 때 결과가 같은지를 셉니다.

글: [손글씨 수학 답안을 LLM으로 읽어 보기: Tesseract 50%에서 LLM 워크플로 프로토타입까지](https://velog.io/@parkjisu6239)

## 실행

의존성은 없습니다. Python 3.10 이상에서 바로 실행합니다.

```bash
cd handwriting-llm-ocr
python3 normalize.py   # 셀프 체크
python3 score.py       # 셀프 체크
python3 score.py answers.json results.json
```

`answers.json`은 `{"이미지 id": "정답"}`, `results.json`은 `{"이미지 id": ["1회 결과", "2회 결과"]}` 모양입니다.

## 출력 규격

| 필드 | 값 |
|---|---|
| `status` | `ok` / `empty`(쓴 내용 없음) / `error`(모델 출력을 읽지 못함) |
| `text` | 줄 구분 `\n`, 수식은 `\(` LaTeX `\)` 인라인 |
| `error` | 진단용, 정상이면 빈 문자열 |
