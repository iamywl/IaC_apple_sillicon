# DISCUSSION — 논의 문서

결정 전에 함께 읽고 의견을 모으기 위한 문서를 둠. 문서마다 폴더를 따로 두고, 어떤 페르소나가 무엇을 검토해 어떻게 고쳤는지 `REVIEW.md`에 남김.

```mermaid
flowchart LR
    D1["01 범위 · 한계 · 개선점<br/>L1~L25, P0~P5"] -->|"P0~P2 뒤, P3와 함께"| D2["02 MLOps 확장 방향<br/>D → C → A, B 보류"]
```

| 폴더 | 문서 | 검토 기록 | 페르소나 |
|---|---|---|---|
| [`01-scope-limits-improvements/`](./01-scope-limits-improvements/) | 프로젝트가 다루는 것 · 한계점 · 개선점 | [`REVIEW.md`](./01-scope-limits-improvements/REVIEW.md) | 시니어 SRE 팩트체커 · 채용 면접관 · 테크니컬 에디터 |
| [`02-mlops-direction/`](./02-mlops-direction/) | MLOps 확장 — 어느 방향으로 가야 하나 | [`REVIEW.md`](./02-mlops-direction/REVIEW.md) | MLOps 엔지니어 · 포트폴리오 전략가 · 테크니컬 에디터 |

## 검토 방식

1. Claude가 저장소 코드와 문서를 근거로 v1 초안을 씀
2. 작성에 참여하지 않은 별도 검토 에이전트가 페르소나 셋으로 **읽기만** 하며 독립 검토함 (근거 파일 직접 확인, 외부 사실은 웹 · 레지스트리 조회)
3. Claude가 지적된 근거를 다시 확인한 뒤 v2에 반영하고, 반영 여부와 이유를 `REVIEW.md`에 표로 남김
