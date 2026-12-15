"""필기 인식 결과를 정답과 비교하는 지표 세 가지.

- exact: 공백을 무시하고 정답과 같은가
- cer: 문자 오류율 = 편집 거리 / 정답 길이 (공백 무시)
- invented_ratio: 결과의 한글 낱말 중 정답에 부분 문자열로 없는 낱말의 비율.
  띄어쓰기만 다른 것은 지어내기로 보지 않는다. 맞춤법을 고친 것은 지어내기로 본다.

사용: python3 score.py answers.json results.json
  answers.json: {"id": "정답"}, results.json: {"id": ["1회 결과", "2회 결과", ...]}
"""
import json
import re
import sys

MATH = re.compile(r"\\\(.*?\\\)")
HANGUL = re.compile(r"[가-힣]")


def _squash(s: str) -> str:
    return re.sub(r"\s+", "", s)


def edit_distance(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def cer(answer: str, result: str) -> float:
    a, r = _squash(answer), _squash(result)
    return edit_distance(a, r) / max(len(a), 1)


def invented_words(answer: str, result: str) -> tuple[int, int]:
    """(지어낸 낱말 수, 한글 낱말 수)"""
    truth = _squash(MATH.sub("", answer))
    words = [w for w in MATH.sub(" ", result).split() if HANGUL.search(w)]
    return sum(w not in truth for w in words), len(words)


def report(answers: dict, results: dict) -> dict:
    runs = [(k, r) for k, rs in results.items() for r in rs]
    inv = [invented_words(answers[k], r) for k, r in runs]
    return {
        "runs": len(runs),
        "exact": sum(_squash(answers[k]) == _squash(r) for k, r in runs),
        "cer": round(sum(cer(answers[k], r) for k, r in runs) / len(runs), 3),
        "invented_ratio": round(sum(i for i, _ in inv) / max(sum(n for _, n in inv), 1), 3),
        "stable": sum(len({_squash(r) for r in rs}) == 1 for rs in results.values()),
    }


if __name__ == "__main__":
    if len(sys.argv) == 3:
        with open(sys.argv[1]) as fa, open(sys.argv[2]) as fr:
            print(json.dumps(report(json.load(fa), json.load(fr)), ensure_ascii=False, indent=2))
        sys.exit()

    answers = {"a": "새 8마리 중 3마리가 날아갔어요", "b": r"\(1500000+1200000=2700000\)"}
    results = {
        "a": ["새 8 마리 중 3 마리가 날아갔어요", "한 개에 8보다 작은 수가 없어요"],
        "b": [r"\(1500000+120000=2700000\)", r"\(1500000+1200000=2700000\)"],
    }
    got = report(answers, results)
    assert got["exact"] == 2, got           # 띄어쓰기만 다른 것은 일치
    assert got["stable"] == 0, got           # 두 이미지 모두 실행마다 결과가 다름
    assert 0 < got["invented_ratio"] < 1, got
    assert cer("1200000", "120000") == 1 / 7
    print("score ok", got)
