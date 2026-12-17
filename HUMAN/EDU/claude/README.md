# [Claude 작성] INFRA STUDY 4주차 — Tart 멀티클러스터 K8s

Claude(Anthropic AI)가 저장소 코드와 문서를 읽고 만든 스터디 발표 자료. `../gemini/`의 Gemini 결과물과는 별도로 관리함.

| 파일 | 설명 |
|---|---|
| `Claude_INFRA_STUDY_4주차_Tart_K8s.pptx` | 발표 덱 61장 (16:9, Google Slides 호환) |
| `build_deck.js` | 덱 생성 스크립트 (pptxgenjs). 수정은 이 파일에서 하고 다시 빌드 |

근거 자료: [`../infra-study-tart-k8s.md`](../infra-study-tart-k8s.md)

## 다시 빌드

```bash
cd HUMAN/EDU/claude
npm install pptxgenjs jszip     # 최초 1회
node build_deck.js Claude_INFRA_STUDY_4주차_Tart_K8s.pptx
```

빌드하면 글자 넘침 추정 검사 결과가 함께 출력됨(`fit check: OK`).

## 구성 (61장 = 표지 1 + 그림 30 × 2)

표지 → #0 프로젝트 개요 → #1 구축 과정 → Background → #2 트러블슈팅 → #3 고려한 점 → #4 아직 부족한 점 → #5 남은 질문 → 부록(용어 지도)

- 장표 하나에 그림 하나만 둠. 표만 있던 장표도 모두 도해로 바꿈
- 그림 장표 바로 다음에 그 그림을 설명하는 장표가 옴 (그림 30개 → 설명 30장)
- 그림 장표에는 그림 · 범례 · 캡션만 두고 글머리 설명은 넣지 않음

## 그림 규칙

- 버블 인덱스: 그림 위 요소에 번호 원(①②…)을 달고, 설명 장표에서 같은 번호 순서대로 설명함
  - 검은 버블 = 일반 항목, 빨간 버블 = 문제 · 막힌 곳
  - 설명은 버블 → 굵은 제목 → 탭(들여쓰기) 1단계 `–` → 2단계 `·` 개조식
- 회색조 + 강조색(빨강) 1개, 가는 선, 가로 · 세로 직선 화살표만
- 점선 = 미구현 · 막힘 · 포함 안 됨, 그림 아래 "그림 N." 캡션
- 모든 도형은 편집 가능한 기본 도형, 글꼴은 Arial
  - Arial에는 한글 글리프가 없어 한글은 보는 환경의 기본 한글 글꼴로 대체 표시됨
