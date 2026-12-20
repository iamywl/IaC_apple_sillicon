# Tart 멀티클러스터 K8s — 프로젝트 소개 · 포트폴리오

> Mac 한 대 안에 멀티클러스터 쿠버네티스 플랫폼을 코드로 세우고 부하를 걸어 관찰하는 프로젝트. 다음 목표는 장애를 주입하고 복구 시간을 수치로 남기는 것임

사람이 읽는 자료(소개 · 교육 · 발표)를 모아 둔 폴더임. 저장소 루트의 [`README.md`](../README.md)는 설치·운영 매뉴얼임.

| 폴더 | 내용 |
|---|---|
| 이 문서 | 프로젝트 소개와 포트폴리오. 도해 중심 |
| [`PPT/`](./PPT/) | 이 프로젝트를 소개하는 발표 덱(PPTX) |
| [`EDU/`](./EDU/) | 인프라 스터디 교육자료. 원본 문서, Claude 덱, Gemini 덱 |
| [`DISCUSSION/`](./DISCUSSION/) | 논의 문서. 범위 · 한계 · 개선점, MLOps 확장 방향 (페르소나 검토 기록 포함) |
| [`AI의심사례보고/`](./AI의심사례보고/) | AI가 코드만 보고 의심한 버그·미연결 기능 16건과 Mac 확인 명령, 문서 감사 상세. 판정 전 |

---

## 1. 이 프로젝트의 목표

- 지원 직무: 관측(Observability) · DevOps · DevSecOps · SRE · 미들웨어(M/W)
- 직무마다 작은 레포를 따로 만드는 대신, **트래픽과 트랜잭션이 흐르는 플랫폼 1개**를 구축·운영·장애 복구까지 실측하는 것이 목표임 (지금은 구축 · 부하 관찰까지 왔고, 장애 · 복구 실측은 다음 단계)
- 서비스는 무대(수단)임. 증명할 주인공은 인프라 · 미들웨어 · 보안 · 관측 · 부하/장애 복구(MTTR)임

```mermaid
flowchart TB
    subgraph STAGE["무대 — 트래픽이 흐르는 서비스"]
        APP["웹 · API · 캐시 · DB · MQ"]
    end
    subgraph HERO["주인공 — 증명할 역량"]
        direction LR
        I["인프라<br/>IaC · K8s"]
        M["미들웨어<br/>Redis · Postgres · RabbitMQ"]
        S["보안<br/>제로 트러스트 · mTLS · 정책"]
        O["관측<br/>메트릭 · 로그 · 플로우"]
        R["SRE<br/>부하 · 장애 · 복구"]
    end
    STAGE --> HERO
    HERO --> P["포트폴리오<br/>README · PPT · 교육자료"]
```

## 2. 한눈에 보기

| 항목 | 값 | 근거 |
|---|---|---|
| 호스트 | Apple Silicon Mac 1대 (M4 Max · 16코어 · 128GB) | 루트 `README.md` |
| 클러스터 / VM | 4개 / 10대 (vCPU 21 · RAM 약 68GB) | `config/clusters.json` |
| 쿠버네티스 | kubeadm v1.31, kube-proxy 없이 Cilium eBPF | `scripts/install/` |
| 자동화 | 명령 하나로 17단계 설치, 재부팅 복구 스크립트 | `scripts/install.sh`, `scripts/boot.sh` |
| 부하 시나리오 | k6 · stress-ng 프리셋 16개 | `dashboard/` |
| 알림 규칙 | Prometheus 규칙 8개 | `manifests/alerting/` |
| 트러블슈팅 기록 | 25건 이상, 포트폴리오에 7건 정리 | `docs/bug-reports/`, `portfolio/README.md` |

> CKS 실습용 `cks` · `seclab` 클러스터는 `clusters.json` 밖에서 따로 만든 실습 환경임([`k8scert/`](../k8scert/)). 위 숫자에는 넣지 않음.

## 3. 전체 구성

```mermaid
flowchart LR
    subgraph HOST["macOS 호스트 — Tart (Virtualization.framework)"]
        direction LR
        subgraph PF["platform · VM 3대"]
            PF1["Prometheus · Grafana<br/>Loki · Alertmanager"]
            PF2["Jenkins · ArgoCD · Harbor"]
            PF3["Sealed Secrets · Velero"]
        end
        subgraph DEV["dev · VM 2대"]
            D1["데모 앱 + 미들웨어"]
            D2["Istio · Cilium 정책<br/>HPA · PDB · Gatekeeper"]
        end
        subgraph STG["staging · VM 2대"]
            S1["metrics-server · 쿼터"]
        end
        subgraph PRD["prod · VM 3대"]
            P1["워커 2대"]
        end
        DASH["SRE 대시보드<br/>React + Express"]
    end
    PF1 -. "수집 (미연결)" .-> DEV
    PF2 -. "배포 (dev 미등록)" .-> DEV
    DASH -- SSH · kubectl --> PF & DEV & STG & PRD
```

- 관제(platform)와 워크로드(dev · staging · prod)를 클러스터 단위로 나눔. 워크로드가 죽어도 관측과 배포는 살아 있게 하려는 설계임
  - 다만 아직 연결이 안 됨: platform Prometheus는 다른 클러스터를 수집하지 않고(federation · remote_write 없음), ArgoCD에는 dev 클러스터가 등록되지 않음 (점선)
- 클러스터마다 Pod · Service 대역을 겹치지 않게 나눔 (`10.10~10.40.0.0/16`, `10.96~10.99.0.0/16`)
- 모든 클러스터에 Cilium + Hubble을 깖. 정책 · 메시 · 오토스케일링은 dev에 집중함

## 4. 명령 하나로 세우는 17단계

```mermaid
flowchart LR
    A["01<br/>VM 10대 복제·기동<br/>IP 확보"] --> B["02~04<br/>노드 준비<br/>swap · 커널 · containerd"]
    B --> C["05<br/>kubeadm init/join<br/>kube-proxy 생략"]
    C --> D["06<br/>Cilium + Hubble"]
    D --> E["07~09<br/>관측 · CI/CD · 알림<br/>(platform)"]
    E --> F["10~12<br/>정책 · HPA · Istio<br/>(dev)"]
    F --> G["13~17<br/>시크릿 · Gatekeeper<br/>백업 · 쿼터 · Harbor"]
```

- Terraform은 이 체인의 일부만 다룸: 01~08은 모듈 3개로, 11 · 12는 `null_resource`로 실행함. 09 · 10 · 13~17(알림 · 정책 · 보안 · 백업 · 쿼터 · Harbor)은 `install.sh`에만 있음
  - VM · 클러스터 모듈은 스크립트를 부르는 래퍼이고, Helm 모듈만 실제 `helm_release` 리소스임
- 재부팅하면 DHCP로 IP가 바뀜 → `boot.sh`가 인증서 SAN · 정적 Pod · kubelet · Cilium 네 곳에 새 IP를 다시 반영함

## 5. dev 클러스터의 요청 흐름

```mermaid
flowchart LR
    U(("사용자 · k6")) -- "NodePort 30080" --> N["nginx"]
    U -- "NodePort 30880" --> K["keycloak"]
    N -- "GET만 허용 (L7)" --> H["httpbin<br/>v1 80% · v2 20%"]
    N -- 6379 --> R[("redis")]
    K -- 5432 --> PG[("postgres")]
    H -. "Egress 없음 → 막힘" .-> MQ["rabbitmq"]
    H -. 막힘 .-> PG
    H -. 막힘 .-> K
```

| 겹 | 도구 | 설정 |
|---|---|---|
| 접근 제어 | CiliumNetworkPolicy | 기본 전부 차단 + 경로별 허용 정책 10개 (+ 12단계에서 Istio용 1개) |
| 암호화 | Istio PeerAuthentication | STRICT mTLS (keycloak · postgres는 사이드카 제외) |
| 카나리 | Istio VirtualService | httpbin v1 80% / v2 20%, `x-canary: true` 헤더면 v2 |
| 장애 격리 | Istio DestinationRule | 5xx 3번 연속이면 30초부터 격리(최대 50%), 연결 최대 100개 |
| 오토스케일링 | HPA | CPU 50%, 확장 30초 · 축소 120초 안정화 |
| 가용성 | PDB | nginx 최소 2개, 나머지 최소 1개 |

## 6. 관측 — 직접 만든 SRE 대시보드

```mermaid
flowchart LR
    VM["VM 10대"] -- "SSH 5초" --> L1["노드 수집 루프"]
    CL["클러스터 4개"] -- "kubectl 5~30초" --> L2["스케일링 · 트래픽<br/>서비스 수집 루프"]
    L1 --> C[("메모리 캐시")]
    L2 --> C
    C --> API["REST API 11개"] --> UI["React 6페이지<br/>Overview · Cluster · Testing<br/>Traffic · Scaling · Analysis"]
```

- 수집과 조회를 분리함. 요청은 캐시만 읽어 바로 응답하고, VM 하나가 죽어도 `Promise.allSettled`로 나머지 결과는 살림
- 플랫폼 관측: Prometheus(메트릭) · Loki(로그) · Hubble(네트워크 플로우) · Alertmanager(알림 8개)
  - 한계: Prometheus는 platform만 수집하고, 알림 수신처는 webhook-logger뿐이라 사람에게 전달되지 않음

## 7. 배포 파이프라인

```mermaid
flowchart LR
    G["Git"] --> J1["Validate<br/>매니페스트 dry-run"] --> J2["Security<br/>시크릿 · limits · :latest 점검"] --> J3["Deploy<br/>argocd app sync"]
    J3 --> AR["ArgoCD<br/>Git 기준 동기화"] -. "dev 미등록 → 실제 반영 안 됨" .-> DEV["dev 클러스터"]
    J3 --> J4["Rollout → Health<br/>→ Integration → Smoke"]
    J4 -. 확인 .-> DEV
```

- 검사와 확인은 Jenkins가, 반영은 ArgoCD가 맡는 설계임 (`manifests/jenkins/demo-pipeline.yaml`)
- 다만 ArgoCD Application의 목적지 `dev-cluster`를 등록하는 단계가 설치 스크립트에 없어, GitOps 반영은 실제로 돌지 않음
- Security 단계는 grep 기반 점검이고 경고만 함
- Harbor(프라이빗 레지스트리 + Trivy 스캔)는 platform에 있지만 아직 이 파이프라인과 연결되지 않음

## 8. 대표 트러블슈팅

```mermaid
flowchart TB
    T1["① IP drift<br/>재부팅 후 클러스터 4곳이 동시에 깨짐"] --> F1["SAN · 정적 Pod · kubelet · Cilium<br/>4곳 자동 복구 스크립트"]
    T2["② Cilium 부트스트랩 순환<br/>kube-proxy 없이 ClusterIP에 못 붙음"] --> F2["k8sServiceHost = master IP:6443<br/>로 API 서버 직접 연결"]
    T3["③ Keycloak 40회 재시작<br/>원인 3개가 겹침"] --> F3["Egress 정책 추가 · mTLS 충돌 해소<br/>프로브 포트 9000"]
    T4["④ Grafana 크래시<br/>두 Helm 차트가 기본 데이터소스 중복"] --> F4["Loki 쪽 isDefault=false<br/>values에 고정"]
```

- 공통으로 배운 점: 네트워크 정책(L4) → 메시(mTLS) → 애플리케이션 순으로 계층을 나눠 진단함
- 상세: [`portfolio/README.md` 6장](../portfolio/README.md), [`EDU/infra-study-tart-k8s.md`](./EDU/infra-study-tart-k8s.md)

## 9. 직무별 증거와 현재 수준

| 직무 | 보여 줄 수 있는 것 | 수준 |
|---|---|---|
| DevOps | 17단계 IaC, Terraform, Jenkins 7단계 파이프라인 | ⚠️ ArgoCD에 dev 미등록, 버전 고정 없음 |
| SRE (부하) | k6 16개 시나리오, HPA 연쇄 확장, p95/p99 분석 도구 | ⚠️ 도구는 갖췄으나 저장소에 실측 수치 기록이 없음 |
| DevSecOps | Cilium 제로 트러스트, STRICT mTLS, Gatekeeper, Sealed Secrets, Trivy | ⚠️ 시크릿이 아직 평문 예제임 |
| 관측 | 메트릭 · 로그 · 네트워크 플로우 · 알림 | ⚠️ 트레이스 없음, 다른 클러스터 미수집, 알림이 사람에게 안 감 |
| 미들웨어 | Redis · Postgres · RabbitMQ · Keycloak 운영 | ⚠️ 하나의 트랜잭션 흐름으로 묶여 있지 않음 |
| SRE (장애 복구) | 재부팅 IP drift 자동 복구 | ❌ MTTR · RTO · RPO 실측 수치 없음 |

## 10. 남은 과제 (로드맵)

```mermaid
flowchart LR
    S1["① 무대 서비스<br/>주문·결제 같은 트랜잭션 1개<br/>캐시 → DB → MQ → 워커"] --> S2["② 관측 보강<br/>OpenTelemetry + Tempo<br/>메트릭 → 로그 → 트레이스 연결"]
    S2 --> S3["③ 장애 주입 실측<br/>Pod · DB · 노드 · 네트워크<br/>MTTD · MTTR 표"]
    S3 --> S4["④ 백업 복구 실측<br/>S3 저장소 배포 → Velero 복구<br/>RTO · RPO"]
    S4 --> S5["⑤ 포트폴리오 갱신<br/>수치 · 도해 반영"]
```

- 지금 알려진 빈틈
  - Velero가 가리키는 S3 저장소(MinIO)가 배포되지 않아 복구 리허설을 못 함 (MinIO 커뮤니티판은 공식 이미지 배포가 멈춰 다른 S3 호환 저장소도 검토 필요)
  - httpbin의 Egress 정책이 없어 rabbitmq · postgres · keycloak으로 가는 길이 막혀 있음
  - istio-ingressgateway는 설치돼 있으나 데모 진입은 NodePort로 직접 들어와 gateway를 우회함
  - ArgoCD에 dev 클러스터가 등록되지 않음, platform Prometheus가 다른 클러스터를 수집하지 않음
  - NodePort 평문 요청과 STRICT mTLS, Cilium L7과 mTLS의 조합은 실제 클러스터에서 확인이 필요함

## 11. 자료 바로가기

| 자료 | 경로 |
|---|---|
| 프로젝트 소개 발표 덱 | [`PPT/`](./PPT/) |
| 스터디 교육자료 (원본 문서 · 4주차 덱) | [`EDU/`](./EDU/) |
| 한계 · 개선점, MLOps 방향 논의 | [`DISCUSSION/`](./DISCUSSION/) |
| 설치 · 운영 매뉴얼 | [`../README.md`](../README.md) |
| 상세 포트폴리오 (ADR · STAR 카드) | [`../portfolio/README.md`](../portfolio/README.md) |
| 학습 문서 | [`../LEARN/`](../LEARN/), [`../docs/`](../docs/) |
