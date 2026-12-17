# 3인 페르소나 교차 검수 & v2 반영 리포트

`INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.md` / `.pptx` 및 도해 SVG 5종은 초안(v1) 작성 후 **3명의 독립 페르소나 서브에이전트**로 병렬 교차 검수를 수행하고, 도출된 핵심 피드백을 v2에 전부 반영했습니다.

---

## 검수 참여 페르소나

| 페르소나 | 역할 및 관점 | 주요 도출 건수 |
|---|---|---|
| **페르소나 1 — 인프라 스터디원** | Docker 경험 백엔드 2년차 (K8s 멀티클러스터·eBPF·Istio 입문 청중) | 8건 (용어 풀이 · 도해 분리 · Q&A 보강) |
| **페르소나 2 — 현업 시니어 SRE** | 실제 저장소 코드·매니페스트·버그리포트 전수 대조 팩트체커 | 16건 (Critical 4 · High 5 · Medium 5 · Low 2) |
| **페르소나 3 — 한국어 테크니컬 에디터** | AI 번역투 제거, 개조식 윤문, 슬라이드 밀도 및 표기 일관성 검수 | 14건 (윤문 · 가독성 · 슬라이드 레이아웃 · 표기 통일) |

---

## 주요 피드백 및 v2 실제 반영 내역

| 출처 | 심각도 / 유형 | 지적 내용 (v1 문제점) | v2 실제 반영 결과 |
|---|---|---|---|
| **시니어 SRE** | Critical | `PDB`가 HPA 스케일다운에 적용된다는 오개념 + 1-replica 앱 `minAvailable: 1`의 단일 워커 `drain` 데드락 누락 | "HPA 축소 하한은 `minReplicas`, PDB는 `kubectl drain` 등 Eviction API 자발적 중단에만 동작"으로 정정 + 1-replica `drain` 타임아웃 한계 명시 (MD, Slide 14, `04-hpa-scaling.svg`) |
| **시니어 SRE · 스터디원** | Critical | Istio `STRICT mTLS`와 Cilium L7 HTTP 필터링의 충돌 및 두 Envoy(Cilium vs Istio) 역할 혼동 | Slide 11에 "Cilium Envoy vs Istio Envoy" 비교 Q&A 추가, mTLS 암호화 시 Cilium HTTP 파싱 불가 및 실무 `AuthorizationPolicy` 일원화 주의점 명시 (`02-zerotrust-l7-flow.svg`, MD, Slide 11) |
| **시니어 SRE** | Critical | `platform-worker1`/`worker2` 물리 전담처럼 묘사했으나 실제 `nodeSelector` 미적용(`BUG-008`에서 Grafana가 `worker2`에 스케줄링됨) | `01-project-infra.svg` 및 본문을 "워커 2대 풀에 동적 스케줄링 (논리적 역할 구분)"으로 교정 |
| **시니어 SRE** | Critical | `01-project-infra.svg`에서 `redis` 호출자를 `httpbin`으로 오기(실제는 `nginx-web`) + Jenkins/ArgoCD가 자동 적용·차단 중인 것처럼 과장 | `01-project-infra.svg` 화살표를 `nginx-web → redis` 실선, `httpbin → DB/MQ` 점선(Egress 미개방)으로 교정 + Jenkins/ArgoCD 템플릿 상태 및 non-blocking 한계 명시 |
| **시니어 SRE · 스터디원** | High | OPA Gatekeeper 4종 모두 자동 차단으로 서술 (실제는 `disallow-privileged` 1종만 `deny`, 3종은 `warn`) + Sealed Secrets 평문 커밋 상태 누락 | "1종 `deny` 차단 + 3종 `warn` 감사/경고"로 정정(데모 앱 NodePort 공존 이유 자연 해소) + Sealed Secrets 향후 `kubeseal` 전환 상태 및 백업/관제/포트 드리프트 한계 정리 (Slide 16, MD) |
| **시니어 SRE** | High | `fix-cluster-ip-drift.sh`를 완전 멱등으로 과장 + Terraform `local-exec` 래핑 및 누락 Phase(9·10·13~17) 미기재 | "결과 수렴형 자동 복구(`02-wait-clusters.sh` 로컬 kubeconfig 갱신 선행)" + Terraform 실제 선언형 범위(`helm_release` 4종) 명시 (Slide 7, 17, `05-ip-drift-recovery.svg`) |
| **스터디원 · SRE** | High | `04-hpa-ip-drift.svg`에 무관한 2개 주제 혼재 + HPA 그래프에 CPU 곡선 없이 Y축 혼용 + `Cache-Aside` 용어 오해 + DB HPA 안티패턴 미언급 | **`04-hpa-scaling.svg`(이중 Y축: 파드 수 + CPU % 곡선)**와 **`05-ip-drift-recovery.svg`** 2장으로 분리(총 20슬라이드), 명칭을 **백그라운드 스냅샷 캐시(Read/Write 분리)**로 교정, DB HPA 로컬 실험용 각주 + 쿨다운(60초 vs 120초) 타이밍 인사이트 추가 |
| **스터디원** | High | 초심자 막히는 인프라 용어(`SAN`, `정적 파드`, `SystemdCgroup`, `softnet`, `etcd` vs `Velero`, `Harbor`, `VUs`, `HTTP 302`) 및 현실 Q&A(16GB 맥북, 고정 IP) 부재 | 용어 첫 등장 시 짧은 생활형 풀이 병기 + "16GB/32GB 맥북 축소 실행", "고정 IP 왜 안 쓰나?" Q&A 반영 (Slide 2, 5, 17, `05-ip-drift-recovery.svg`) |
| **시니어 SRE** | Medium | `conntrack` `SYN-ACK` 순서 정교화, Egress DROP 증상(`Connection reset` → `TCP 타임아웃`), Hubble `items[0]` 200건 샘플링, API `< 10ms` 추정 완화, Istio `x-canary` / `baseEjectionTime` 누적, `kube-proxy` 기본 `iptables` 한정, `BUG-008` ConfigMap 패치 구분 | 전부 코드 사실에 맞게 정밀 수정 (MD, PPTX, `02`/`03` SVG) |
| **테크니컬 에디터** | 슬라이드 밀도 | Slide 4(850자 텍스트 벽), Slide 17~19 긴 배지로 제목 2줄 넘침·구분선 충돌 위험, Slide 17 `③ & ④` 합체 불릿, Slide 2 하단 여백 부족 | Slide 4를 좌/우 2컬럼 카드로 재구성, 배지를 `TS #1~#3`으로 슬림화 및 제목 폭 자동 폰트 조정, `①~④` 4불릿 분리, Slide 2 중복 박스 제거, Slide 20 보너스 팁 콜아웃 분리 |
| **테크니컬 에디터** | 윤문 · 일관성 | AI 번역체(`적층`, `동작 고리`, `단일 진실 공급원`, `Day-2 생존성`, `사살`, `폭탄 투하`, `까보고`), `## ##` 마크다운 잔재, `까나리`/`깨알`/`무기` 반복, 리소스명 오기(`allow-kc-to-postgres`, `readonly`) | 자연스러운 한국 엔지니어 구어·개조식으로 전면 윤문, `allow-keycloak-to-postgres` · `cluster-readonly` · `11개 REST API` · `5초/10초/30초` 표기 통일 |
| **사용자 추가 요청** | 파일·제목 | 기존 파일과 분리된 별도 파일로 생성 + PPT 제목에 **Gemini 4** 제작 명시 | `study/INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.pptx` / `.md`로 분리, Slide 1 메인 제목 `INFRA STUDY (Gemini 4)` · 배지 · `core_properties.title` · 푸터 모두 반영 |
