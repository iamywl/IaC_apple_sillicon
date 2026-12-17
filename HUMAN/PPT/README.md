# PPT — 프로젝트 소개 발표 덱

Claude(Anthropic AI)가 저장소 코드와 문서를 읽고 만든 프로젝트 소개 덱임. 같은 내용의 문서판은 [`../README.md`](../README.md)임.

| 파일 | 설명 |
|---|---|
| `Claude_프로젝트소개_Tart_K8s.pptx` | 소개 덱 14장 (16:9, Google Slides 호환) |
| `build_intro_deck.js` | 덱 생성 스크립트 (pptxgenjs). 수정은 이 파일에서 하고 다시 빌드 |

## 구성 (14장)

```mermaid
flowchart LR
    A["표지"] --> B["01 왜 만들었나<br/>목표 · 한눈에 보기"] --> C["02 무엇을 만들었나<br/>구성 · 17단계 · 재부팅 복구"]
    C --> D["03 어떻게 지키나<br/>요청 흐름 · 보안·메시"] --> E["04 어떻게 보고 배포하나<br/>대시보드 · CI/CD"]
    E --> F["05 무엇을 겪었나<br/>트러블슈팅 4건"] --> G["06 어디까지 왔나<br/>직무별 수준 · 로드맵"] --> H["부록<br/>자료 안내"]
```

- 그림 8개, 표 5개. 회색조 + 강조색(빨강) 1개, 가로·세로 직선 화살표만 씀
- 점선 상자 = 아직 구현하지 않음, 빨간 점선 화살표 = 의도했지만 막힌 길
- 모든 도형은 편집 가능한 기본 도형이고, 글꼴은 Noto Sans KR(Google Slides 기본 제공)

## 다시 빌드

```bash
cd HUMAN/PPT
npm install pptxgenjs jszip   # 최초 1회
node build_intro_deck.js Claude_프로젝트소개_Tart_K8s.pptx
```

빌드하면 글자 넘침 추정 검사 결과가 함께 출력됨(`fit check: OK`).
