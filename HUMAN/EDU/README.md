# EDU — 인프라 스터디 교육자료

Tart 멀티클러스터 K8s 프로젝트를 스터디에서 발표하려고 만든 자료를 모아 둔 폴더임.
프로젝트 소개는 [`../README.md`](../README.md), 소개용 발표 덱은 [`../PPT/`](../PPT/)에 있음.

```mermaid
flowchart LR
    SRC["infra-study-tart-k8s.md<br/>스터디 원본 문서<br/>(코드와 대조해 정정함)"]
    C["claude/<br/>4주차 발표 덱 27장"]
    G["gemini/<br/>스터디 덱 20장 + 문서 + SVG 도해"]
    SRC --> C
    SRC -. 별도 작성 .- G
```

| 경로 | 내용 | 만든 도구 |
|---|---|---|
| [`infra-study-tart-k8s.md`](./infra-study-tart-k8s.md) | 스터디 원본 문서. 배경지식, 구축 과정, 트러블슈팅, 한계를 개조식으로 정리함 | Claude |
| [`claude/`](./claude/) | 4주차 발표 덱(PPTX 27장)과 생성 스크립트 `build_deck.js` | Claude |
| [`gemini/`](./gemini/) | 스터디 덱(PPTX 20장), 정리 문서, 페르소나 리뷰, SVG 도해 5종 | Gemini |

## 다시 빌드

```bash
# Claude 덱
cd HUMAN/EDU/claude && npm install pptxgenjs jszip && node build_deck.js Claude_INFRA_STUDY_4주차_Tart_K8s.pptx

# Gemini 덱 (python-pptx, Pillow, rsvg-convert 필요)
python HUMAN/EDU/gemini/generate_study_pptx.py
```
