# INFRA STUDY 정리 산출물 (`Gemini 4` 제작)

이 디렉터리는 기존 저장소 파일(`portfolio/`, `docs/`, 루트 `README.md`)을 수정하지 않고 별도로 생성한 **인프라 스터디 공유·발표용 정리 세트**입니다.

## 파일 구성

- **[INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.md](./INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.md)** — 도해 5종이 임베드된 개조식 스터디 정리 문서 (배경지식 · 인프라 구조 · 고려한 점 · 현재 한계 · 트러블슈팅 3선)
- **[INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.pptx](./INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.pptx)** — Google Slides에 바로 올려 발표·편집할 수 있는 20장 와이드스크린(16:9) 슬라이드
- **[PERSONA_REVIEW.md](./PERSONA_REVIEW.md)** — 3인 페르소나(인프라 스터디원 · 시니어 SRE 팩트체커 · 한국어 테크니컬 에디터) 교차 검수 및 v2 반영 내역
- **[diagrams/](./diagrams/)** — 본문 및 PPTX에 사용된 커스텀 SVG 도해 5종
  - `01-project-infra.svg`: 전체 멀티클러스터 & 로컬 관제 아키텍처
  - `02-zerotrust-l7-flow.svg`: 제로 트러스트 양방향 정책(`Egress+Ingress`) & Cilium L7 HTTP 필터링
  - `03-dashboard-cache-aside.svg`: SRE 대시보드 안티패턴 vs 백그라운드 스냅샷 캐시 구조
  - `04-hpa-scaling.svg`: `k6` 부하 → CPU 50% 돌파 → HPA 확장·쿨다운·축소 이중 Y축 타임라인
  - `05-ip-drift-recovery.svg`: Tart 재부팅 DHCP IP Drift 발생 구조 & 4단계 자동 복구 흐름
- **[generate_study_pptx.py](./generate_study_pptx.py)** — SVG를 고해상도 PNG로 변환해 PPTX를 재빌드하는 스크립트

## PPTX 재빌드 방법

```bash
/home/ywlee/.cache/ti-doc-tools/venv/bin/python HUMAN/EDU/gemini/generate_study_pptx.py
```

*(필요 도구: `python-pptx`, `Pillow`, `rsvg-convert`, `Noto Sans CJK KR`)*
