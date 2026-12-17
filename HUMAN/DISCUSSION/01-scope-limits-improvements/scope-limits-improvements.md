# [Claude 작성] 프로젝트가 다루는 것 · 한계점 · 개선점

- 작성: Claude (Anthropic AI) · 2026-12-17 · v2 (페르소나 검토 반영, 검토 기록은 [`REVIEW.md`](./REVIEW.md))
- 근거: 저장소의 `config/`, `scripts/`, `manifests/`, `terraform/`, `dashboard/`와 [`../../EDU/infra-study-tart-k8s.md`](../../EDU/infra-study-tart-k8s.md). 근거는 `파일:줄`로 적음
- 목적: "지금 무엇을 증명할 수 있고, 무엇이 비어 있으며, 무엇부터 고칠지"를 한 장에서 논의하기 위함
- 용어
  - **무대 서비스**: 트래픽 · 트랜잭션을 실제로 흘려 인프라를 시험하는 서비스. 증명 대상은 서비스가 아니라 그 아래 인프라임
  - **관측(Observability)**: 메트릭 · 로그 · 트레이스 등으로 시스템 내부 상태를 밖에서 알아내는 능력
  - **이상치 격리(outlier detection)**: 오류를 반복하는 파드를 잠시 트래픽에서 빼는 Istio 기능

---

## 1. 한 줄 요약

- 세우는 것(구축 자동화 · 정책 · 메시 · 부하 실험)은 충분히 다룸
- 비어 있는 것은 **클러스터 사이 연결**(관측 · 배포 · 백업)과 **깨졌을 때 돌아오는 시간의 수치**(SLO 기준 위의 MTTR · RTO · RPO)임

## 2. 이 프로젝트가 다루는 것

```mermaid
flowchart TB
    subgraph S1["가상화 · IaC"]
        A1["Tart VM 10대"] --- A2["install.sh 17단계"] --- A3["Terraform 3모듈"]
    end
    subgraph S2["클러스터 · 네트워크"]
        B1["kubeadm v1.31 × 4"] --- B2["Cilium eBPF<br/>kube-proxy 대체"] --- B3["Hubble"]
    end
    subgraph S3["보안 · 메시"]
        C1["CiliumNetworkPolicy<br/>기본 차단"] --- C2["Istio STRICT mTLS<br/>카나리 · 이상치 격리"] --- C3["Gatekeeper<br/>Sealed Secrets"]
    end
    subgraph S4["운영"]
        D1["HPA · PDB"] --- D2["Prometheus · Loki<br/>Alertmanager"] --- D3["SRE 대시보드<br/>k6 16개"]
        D4["Jenkins · ArgoCD<br/>Harbor"] --- D5["etcd 스냅샷<br/>Velero"]
    end
    S1 --> S2 --> S3 --> S4
```

| 영역 | 다루는 내용 | 근거 |
|---|---|---|
| 가상화 · IaC | Tart VM 10대(클러스터 4개) 생성, 17단계 설치를 명령 하나로 실행, Terraform 3모듈 | `config/clusters.json`, `scripts/install/`, `terraform/` |
| 재부팅 복구 | DHCP로 바뀐 IP를 인증서 SAN · 정적 Pod · kubelet · Cilium 네 곳에 다시 반영 | `scripts/boot.sh`, `scripts/fix-cluster-ip-drift.sh` |
| 네트워크 | Cilium eBPF로 kube-proxy 대체, Hubble 플로우 관측 | `manifests/cilium-values.yaml`, `hubble-values.yaml` |
| 접근 제어 | dev에 기본 차단 + 경로별 허용 정책 10개, L7(GET만) 정책 | `manifests/network-policies/` |
| 서비스 메시 | STRICT mTLS, 카나리 80/20 + 헤더 라우팅, 이상치 격리, 연결 제한, istio-ingressgateway(NodePort) | `manifests/istio/`, `scripts/install/12-install-istio.sh:29-34` |
| 가용성 | HPA 5개(CPU 50%, 확장 30초 · 축소 120초), PDB 6개 | `manifests/hpa/` |
| 정책 · 시크릿 | Gatekeeper 제약 4개(차단 1 · 경고 3), Sealed Secrets 컨트롤러, RBAC | `manifests/gatekeeper/`, `sealed-secrets/`, `rbac/` |
| 관측 | Prometheus · Grafana · Loki · Alertmanager(규칙 8개), 자체 SRE 대시보드 | `manifests/monitoring-values.yaml`, `alerting/`, `dashboard/` |
| 부하 · 장애 실험 | k6 · stress-ng 프리셋 16개, p95/p99 · RPS · 에러율 | `dashboard/` |
| 배포 | Jenkins 7단계 파이프라인 정의, ArgoCD Application 정의, Harbor 레지스트리 | `manifests/jenkins/`, `argocd/`, `harbor-values.yaml` |
| 백업 | master별 etcd 스냅샷 cron, Velero 스케줄 | `scripts/install/15-install-backup.sh`, `manifests/backup/` |
| 미들웨어 | Redis · Postgres · RabbitMQ · Keycloak 데모 배포 | `manifests/demo/` |

### 다루지 않는 것 (범위 밖)

- 실제 트랜잭션이 흐르는 서비스: 데모 앱은 nginx · httpbin 같은 테스트용이고, 미들웨어가 하나의 요청 흐름으로 묶여 있지 않음 → P3에서 다룸
- **control plane 고가용성**: Mac 한 대 자원으로는 master 3대 × 4클러스터를 감당하기 어려워 **범위 밖으로 둠**. 단일 장애점이라는 사실은 L13으로 남김
- 외부 진입 일원화: istio-ingressgateway는 설치돼 있으나, 데모 진입은 nginx 30080 · keycloak 30880 NodePort로 직접 들어와 gateway를 우회함 → L9 · P0에서 다룸
- 비용 관측, 여러 호스트에 걸친 구성

## 3. 한계점

심각도: 🔴 높음 = 증명하려는 주장을 무너뜨림 · 🟠 중간 = 운영 품질에 직접 영향 · 🟡 낮음 = 개선하면 좋음

### 3-1. 연결 — 설계는 있는데 이어지지 않은 곳

| # | 한계 | 근거 | 심각도 |
|---|---|---|---|
| L1 | ArgoCD Application과 Jenkins 파이프라인을 클러스터에 적용하는 스크립트가 없음. Application 목적지 `dev-cluster`를 등록하는 단계도 없음. 파이프라인의 sync 실패는 `\|\| echo`로 삼켜짐 | `manifests/argocd/demo-app.yaml:13`, `manifests/jenkins/demo-pipeline.yaml:91`, `scripts/`에서 두 파일 참조 0건 | 🔴 높음 |
| L2 | platform Prometheus · Loki가 다른 클러스터를 수집하지 않음 (federation · remote_write · 원격 로그 수집 없음). Loki는 persistence도 꺼져 있어 재시작하면 로그가 사라짐 | `manifests/monitoring-values.yaml`, `manifests/loki-values.yaml:3-4` | 🔴 높음 |
| L3 | Alertmanager 수신처가 webhook-logger뿐이라 알림이 사람에게 안 감 | `manifests/monitoring-values.yaml:70-84` | 🟠 중간 |
| L4 | Harbor가 Jenkins 파이프라인과 연결되지 않음 (이미지 빌드 · 푸시 단계 없음) | `manifests/jenkins/demo-pipeline.yaml` | 🟡 낮음 |

### 3-2. 백업 · 복구 — 걸어 놨지만 증명 못 함

| # | 한계 | 근거 | 심각도 |
|---|---|---|---|
| L5 | Velero가 가리키는 S3 저장소(`minio.velero.svc`)와 자격 증명 Secret을 배포하는 단계가 없어 백업 자체가 불가. 스케줄 적용 실패도 `\|\| true`로 성공 처리 | `manifests/velero-values.yaml:9`, `scripts/install/15-install-backup.sh:84` | 🔴 높음 |
| L6 | etcd 스냅샷 cron은 SSH로 `/etc/cron.d`에 쓰지만 etcdctl 설치 단계가 없고, 백업이 master 자기 디스크에만 남음 | `scripts/install/15-install-backup.sh:44-80` | 🟠 중간 |
| L7 | 복원 훈련 · RTO/RPO 목표와 실측 없음 (etcd 하루 1회면 RPO 최대 24시간) | — | 🔴 높음 |

### 3-3. 보안 · 정책

| # | 한계 | 근거 | 심각도 |
|---|---|---|---|
| L8 | httpbin Egress 정책이 없어 httpbin → postgres · rabbitmq · keycloak 경로가 막힘 (받는 쪽 Ingress만 열려 있음) | `manifests/network-policies/allow-httpbin-to-*.yaml` 3개, httpbin Egress 파일 없음 | 🟠 중간 |
| L9 | NodePort 평문 요청 + STRICT mTLS, Cilium L7 + mTLS 조합이 충돌할 가능성 (실측 필요). 사실이면 P3 트래픽 경로가 깨짐 | `manifests/istio/`, `network-policies/` | 🟠 중간 |
| L10 | Sealed Secrets 예제가 평문 `Secret`, 컨트롤러(platform)와 적용 대상(dev)이 다름 | `manifests/sealed-secrets/` | 🟠 중간 |
| L11 | Gatekeeper 제약 4개 중 3개가 경고만 함 (NodePort 금지도 경고) | `manifests/gatekeeper/` | 🟡 낮음 |
| L12 | 비밀번호 평문: `clusters.json` SSH, Grafana `admin`, Jenkins `admin` | `config/clusters.json`, `manifests/monitoring-values.yaml:3`, `manifests/jenkins-values.yaml:3` | 🟡 낮음 |
| L23 | 파이프라인 Security 단계는 grep 점검만 하고 막지 않음. 이미지 스캔 · SBOM · 서명이 파이프라인에 없음 | `manifests/jenkins/demo-pipeline.yaml:48-84` | 🟠 중간 |

### 3-4. 가용성 · 재현성

| # | 한계 | 근거 | 심각도 |
|---|---|---|---|
| L13 | 모든 클러스터가 master 1대 · etcd 1개 → prod도 단일 장애점 (HA는 범위 밖, 2절) | `config/clusters.json` | 🟠 중간 |
| L14 | 파드 1개인 서비스에 PDB "최소 1개" → drain이 끝나지 않음 | `manifests/hpa/` | 🟠 중간 |
| L15 | postgres에 PVC가 없고 HPA 대상이라, 늘어난 파드마다 서로 다른 빈 DB가 생김 | `manifests/demo/postgres-app.yaml`, `manifests/hpa/` | 🟠 중간 |
| L16 | 버전 미고정: Helm 차트 `--version` 없음(스크립트 · Terraform 모두), base 이미지 `ubuntu:latest`, 앱 이미지 `kong/httpbin:latest` · `rabbitmq:3-…` | `scripts/install/`, `terraform/modules/helm-releases/main.tf`, `config/clusters.json`, `manifests/demo/httpbin-app.yaml:21` | 🟠 중간 |
| L17 | staging · prod에 앱이 없어 dev → staging → prod 승격 흐름이 없음 | `manifests/` | 🟡 낮음 |
| L18 | 재부팅 경로 `boot/02`가 `--service-cidr`를 넘기지 않아 dev · staging · prod 인증서 SAN에 실제 Service IP가 빠짐 → CoreDNS가 API 인증서 검증에 실패할 수 있음 | `scripts/boot/02-wait-clusters.sh:42`, `scripts/fix-cluster-ip-drift.sh:9` | 🟠 중간 |
| L25 | 설치 스크립트 곳곳의 `\|\| true` · `\|\| echo`로 설치 성공이 실제 동작을 보장하지 않음. 설치 후 검증 단계도 없음 | `scripts/install/*.sh` | 🟠 중간 |

### 3-5. 관측 · SRE · 문서

| # | 한계 | 근거 | 심각도 |
|---|---|---|---|
| L19 | 분산 트레이스 · 프로파일링 없음 → 메트릭 → 로그 → 트레이스로 이어 보기 불가 | 저장소 전체에 OpenTelemetry · Tempo 없음 | 🟠 중간 |
| L20 | 대시보드 트래픽 화면은 Cilium 파드 1개의 최근 200건 샘플 | `dashboard/server/` | 🟡 낮음 |
| L21 | 포트폴리오 문서의 "6 클러스터 / 14 VM"은 저장소 설정에 근거가 없음(설정은 4 / 10, cks · seclab은 별도 실습), "Hypervisor.framework"도 틀림 → 수치 불일치는 신뢰를 가장 크게 깎음 | `portfolio/README.md:5,11,34,51,103` | 🔴 높음 |
| L22 | **SLI · SLO · 에러 버짓 정의가 없음** → 기준선 없이 MTTR만 재면 해석할 수 없음 | 저장소 전체에 SLO 정의 없음 | 🔴 높음 |

## 4. 개선점

### 4-1. 영향 대비 노력

```mermaid
quadrantChart
    title 개선 항목 - 영향 대비 노력
    x-axis "노력 적음" --> "노력 많음"
    y-axis "영향 작음" --> "영향 큼"
    quadrant-1 "계획해서 진행"
    quadrant-2 "바로 착수"
    quadrant-3 "틈날 때"
    quadrant-4 "보류"
    "ArgoCD 적용·등록": [0.2, 0.85]
    "S3 저장소 + Velero": [0.4, 0.9]
    "Prometheus·Loki 연결": [0.42, 0.8]
    "SLO 정의": [0.15, 0.9]
    "httpbin Egress": [0.1, 0.45]
    "문서 수치 정정": [0.08, 0.7]
    "버전 고정": [0.3, 0.6]
    "postgres PVC": [0.25, 0.55]
    "무대 서비스": [0.8, 0.95]
    "트레이스": [0.65, 0.75]
    "장애 주입 MTTR": [0.6, 0.9]
```

### 4-2. 단계별 개선안

| 단계 | 개선 | 해결하는 한계 | 완료 기준 | 증명되는 직무 |
|---|---|---|---|---|
| **P0 바로잡기** (1주) | 문서 수치 정정 · SLO 초안 · httpbin Egress · `--service-cidr` 추가 · NodePort와 mTLS 조합 실측(L9) · **현재 상태 기준선 MTTR 1회 측정**(파드 강제 종료) · ArgoCD Application · 파이프라인 적용과 dev 등록 (**먼저 k6 · stress Job을 `manifests/demo` 밖으로 분리** — 등록하면 자동 동기화로 부하 Job이 실행됨) | L1 · L8 · L9 · L18 · L21 · L22 | ArgoCD 화면에서 dev Synced, 기준선 MTTR 수치 1개, SLO 문서 | DevOps · SRE |
| **P1 기반 다지기** (2주) | S3 호환 저장소 배포 + Velero 백업 성공 확인, etcdctl 설치 · 스냅샷 호스트 복사, 버전 고정, postgres PVC · HPA 제외, PDB 정정, 설치 후 검증 단계 추가 | L5 · L6 · L14 · L15 · L16 · L25 | `velero backup describe` Completed, 재설치 시 같은 버전 | SRE · DevOps |
| **P2 연결하기** (2주) | Prometheus federation 또는 remote_write, 원격 로그 수집 · Loki persistence, Alertmanager 수신처, Sealed Secrets 실사용 · 평문 비밀번호 제거, 대시보드 트래픽 샘플 확대 | L2 · L3 · L10 · L12 · L20 | platform Grafana에서 dev 메트릭 · 로그 조회, 알림 수신 캡처 | 관측 · DevSecOps |
| **P3 무대 세우기** (4주) | 트랜잭션 서비스 1개(API → Redis → Postgres → RabbitMQ → 워커), OpenTelemetry + Tempo, Harbor 빌드 · 푸시 · 스캔 연결 | L4 · L19 · L23, 범위 밖 1번 | 트레이스 1건이 메트릭 · 로그와 연결된 화면 | 미들웨어 · 관측 · DevSecOps |
| **P4 실측하기** (2주) | 장애 주입(Pod · DB · 노드 · 네트워크) + k6 부하 동시 실행 → SLO 대비 MTTD · MTTR 표, Velero 복원 → RTO · RPO | L7 | 시나리오별 MTTD · MTTR 표, RTO · RPO 실측값 | SRE |
| **P5 다듬기** (2주) | Gatekeeper 차단 전환, 진입을 ingressgateway로 일원화, staging · prod 승격 | L11 · L17 | 승격 1회 기록, NodePort 직접 진입 제거 | DevSecOps · SRE |

- 순서의 근거: 연결(P0~P2)이 안 된 상태에서 무대(P3)를 세우면, 무대에서 나는 장애를 관측 · 복구할 길이 없음
- P0에서 기준선 MTTR을 먼저 재 두어야 P4에서 "개선 전 → 후"를 비교할 수 있음
- L13(control plane HA)은 범위 밖이라 단계에 넣지 않음

## 5. 논의할 질문

1. P3 무대 서비스는 어떤 도메인이 좋은가 (주문 · 결제, 예약, 재고 등) — 트랜잭션과 미들웨어를 가장 자연스럽게 보여 주는 것은?
2. control plane HA를 범위 밖으로 둔 판단을 포트폴리오에서 어떻게 설명할 것인가?
3. MTTR 실측 결과를 어떤 형식으로 남길 것인가 (표 · 그래프 · 대시보드 캡처)?
4. MLOps 확장은 P0~P2 뒤, P3와 함께 검토 → [`../02-mlops-direction/`](../02-mlops-direction/)

### 면접에서 나올 만한 질문 (검토자 제안)

- "ArgoCD Application이 실제로 sync된 적이 있나?"
- "PDB minAvailable 1에 replica 1이면 drain 때 어떻게 되나?"
- "postgres를 HPA로 늘리면 데이터는 어떻게 되나?"
- "MTTR을 재기 전에 SLO는 무엇으로 잡았나?"
- "NodePort 평문 요청과 STRICT mTLS는 실제로 같이 동작했나?"
