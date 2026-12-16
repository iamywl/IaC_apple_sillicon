# [Claude 작성] INFRA STUDY 4주차 — Tart 멀티클러스터 K8s

Claude(Anthropic AI)가 저장소 코드와 문서를 읽고 만든 스터디 발표 자료. 같은 `study/` 폴더의 Gemini 결과물과는 별도로 관리함.

| 파일 | 설명 |
|---|---|
| `Claude_INFRA_STUDY_4주차_Tart_K8s.pptx` | 발표 덱 27장 (16:9, Google Slides 호환) |
| `build_deck.js` | 덱 생성 스크립트 (pptxgenjs). 수정은 이 파일에서 하고 다시 빌드 |

근거 자료: [`docs/infra-study-tart-k8s.md`](../../docs/infra-study-tart-k8s.md)

## 다시 빌드

```bash
cd study/claude
npm install pptxgenjs     # 최초 1회
node build_deck.js Claude_INFRA_STUDY_4주차_Tart_K8s.pptx
```

## 구성

표지 → #0 이 프로젝트는 뭐 했나? → #1 구축 과정 → Background → #2 Trouble Shooting → #3 고려한 점 → #4 아직 부족한 점 → #5 남은 질문 → 부록(용어)

## 그림 규칙

- 회색조 + 강조색(빨강) 1개, 가는 선, 가로·세로 직선 화살표만
- 점선 = 미구현·막힘·포함 안 됨, 그림 아래 "그림 N.", 표 위 "표 N."
- 모든 도형은 편집 가능한 기본 도형, 글꼴은 Noto Sans KR (Google Slides 기본 제공)
