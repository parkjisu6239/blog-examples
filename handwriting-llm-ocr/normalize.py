r"""LLM이 낸 줄·조각 JSON을 고정 출력 규격 하나로 바꾼다.

입력(모델 출력): {"lines": [[{"kind": "text"|"math", "value": "..."}]]}
출력: {"status": "ok"|"empty"|"error", "text": str, "error": str}
  - text: 줄은 \n, 수식은 \( ... \) 인라인. 분수·거듭제곱만 수식으로 남기고
    나머지 식은 학생이 한 글자씩 고칠 수 있게 일반 글자로 바꾼다.
모델을 바꿔도 이 함수의 출력 모양은 바뀌지 않는다.
"""
import json
import re

# LaTeX 명령 → 일반 글자
PLAIN = {
    r"\times": "×", r"\cdot": "×", r"\div": "÷",
    r"\le": "≤", r"\ge": "≥", r"\ne": "≠",
    "^{\\circ}": "°", r"^\circ": "°",
}
STRIP = (r"\displaystyle", r"\left", r"\right")
# 수식으로 남길 것: \frac{a}{b}(앞에 붙은 정수까지 = 대분수), x^{n}
KEEP_MATH = re.compile(r"\d*\\frac\{[^{}]*\}\{[^{}]*\}|[0-9A-Za-z]+\^\{[^{}]*\}")


def _clean_math(src: str) -> str:
    s = src.strip()
    for a, b in (("$", "$"), (r"\(", r"\)"), (r"\[", r"\]")):
        if s.startswith(a) and s.endswith(b):
            s = s[len(a):len(s) - len(b)]
    for cmd in STRIP:
        s = s.replace(cmd, "")
    s = s.replace(r"\dfrac", r"\frac").replace("−", "-")
    return s.strip()


def _math_to_line(src: str) -> str:
    """수식 조각 하나를 '일반 글자 + 분수·거듭제곱만 \\( \\)' 로 바꾼다."""
    s = _clean_math(src)
    for k in sorted(PLAIN, key=len, reverse=True):  # 긴 명령부터 바꾼다
        s = s.replace(k, PLAIN[k])
    out, pos = [], 0
    for m in KEEP_MATH.finditer(s):
        out.append(s[pos:m.start()].replace(" ", ""))
        out.append(r"\(" + m.group(0) + r"\)")
        pos = m.end()
    out.append(s[pos:].replace(" ", ""))
    return "".join(out)


def _clean_text(src: str) -> str:
    s = re.sub(r"[\x00-\x1f]", "", src).replace(r"\(", "").replace(r"\)", "")
    return re.sub(r"\s+", " ", s)


def normalize(model_output: str) -> dict:
    raw = model_output.strip()
    raw = re.sub(r"^```(?:json)?|```$", "", raw).strip()
    start, end = raw.find("{"), raw.rfind("}")
    try:
        lines = json.loads(raw[start:end + 1])["lines"]
        if not isinstance(lines, list):
            raise ValueError
    except (ValueError, KeyError, TypeError):
        return {"status": "error", "text": "", "error": "parse_failed"}

    rows = []
    for line in lines:
        parts = []
        for piece in line:
            value = str(piece.get("value", ""))
            if piece.get("kind") == "math":
                value = _clean_math(value)
                # 숫자 하나뿐인 수식은 글자로
                parts.append(value if value.isdigit() else _math_to_line(value))
            else:
                parts.append(_clean_text(value))
        row = "".join(parts).strip()
        if row:
            rows.append(row)

    text = "\n".join(rows)
    return {"status": "ok" if text else "empty", "text": text, "error": ""}


if __name__ == "__main__":
    sample = json.dumps({"lines": [
        [{"kind": "text", "value": "연필은 "}, {"kind": "math", "value": r"$12\div 4=3$"}, {"kind": "text", "value": "자루씩"}],
        [{"kind": "text", "value": "남은 양 "}, {"kind": "math", "value": r"1\dfrac{1}{4}-\frac{3}{4}=\frac{2}{4}"}],
        [{"kind": "math", "value": r"180^{\circ}-70^{\circ}=110^{\circ}"}],
        [{"kind": "math", "value": "7"}],
    ]}, ensure_ascii=False)
    got = normalize("```json\n" + sample + "\n```")
    assert got["status"] == "ok", got
    assert got["text"].split("\n") == [
        "연필은 12÷4=3자루씩",
        r"남은 양 \(1\frac{1}{4}\)-\(\frac{3}{4}\)=\(\frac{2}{4}\)",
        "180°-70°=110°",
        "7",
    ], got["text"]
    assert normalize('{"lines": []}')["status"] == "empty"
    assert normalize("모르겠어요")["error"] == "parse_failed"
    print("normalize ok")
