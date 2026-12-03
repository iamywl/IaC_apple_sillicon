# 🚀 Tart Multi-Cluster Kubernetes Infrastructure — 포트폴리오 & 기술 문서

> **"재현 불가능한 인프라는 기술 부채다 — 코드로 검증하고, 관측으로 증명한다."**
>
> Apple Silicon Mac(M4 Max · 128GB RAM) 한 대 위에 **프로덕션급 멀티클러스터 Kubernetes 환경(6개 클러스터 · 14대 VM)**을 17단계 IaC 파이프라인으로 자동 구축하고, **풀스택 SRE 운영 대시보드**로 부하 테스트·오토스케일링·eBPF 네트워크 관측·보안 실습까지 End-to-End로 검증한 프로젝트입니다.

- **GitHub Repository**: https://github.com/iamywl/IaC_apple_sillicon
- **포트폴리오 슬라이드 (웹 바로 보기)**: [IaC_Apple_Silicon_Portfolio.pdf](./IaC_Apple_Silicon_Portfolio.pdf) · [slides.md (Marp 마크다운 원본)](./slides.md) · [IaC_Apple_Silicon_Portfolio.pptx (편집용)](./IaC_Apple_Silicon_Portfolio.pptx)
  - *Marp 재빌드*: `marp --html portfolio/slides.md -o portfolio/IaC_Apple_Silicon_Portfolio.pdf` (또는 `--pptx` / `.html`)
- **프로젝트 기간**: 2026.02 ~ 2026.06 (지속 고도화 · 총 **144 커밋**)
- **핵심 규모**: **6개 K8s 클러스터** · **14대 ARM64 VM** · **36개 자동화 스크립트** · **13개 Terraform 모듈 파일** · **71개 K8s/Helm 매니페스트** · **40개 TS/React 대시보드 파일** · **791장 실측 검증 캡처**

---

## 📑 목차 (Quick Navigation)

1. [개발자 철학 · 이력 · 스킬스택 · Contact](#1-개발자-철학--이력--스킬스택--contact)
2. [프로젝트 서머리 (Project Summary & 빠른 탐색)](#2-프로젝트-서머리-project-summary--빠른-탐색)
3. [아키텍처 설계 & 왜 이런 구조를 선택했는가 (ADR 8선)](#3-아키텍처-설계--왜-이런-구조를-선택했는가-adr-8선)
4. [기술 스택별 역할 & 더 좋은 스택을 쓰지 못한 이유](#4-기술-스택별-역할--더-좋은-스택을-쓰지-못한-이유)
5. [시나리오별 동작 흐름 (6대 End-to-End 도해)](#5-시나리오별-동작-흐름-6대-end-to-end-도해)
6. [실전 트러블슈팅 7선 (원인 분석 · 해결 · 재발 방지)](#6-실전-트러블슈팅-7선-원인-분석--해결--재발-방지)
7. [습득한 핵심 스킬 & 아키텍처 원칙 (배운 점)](#7-습득한-핵심-스킬--아키텍처-원칙-배운-점)
8. [이직 · 싸피(SSAFY) 취업박람회 자소서 & 면접 STAR 카드](#8-이직--싸피ssafy-취업박람회-자소서--면접-star-카드)

---

## 1. 개발자 철학 · 이력 · 스킬스택 · Contact

### 💡 슬로건 & 개발자로서의 철학

> **"문서에만 존재하는 아키텍처는 믿지 않는다. 직접 띄우고, 깨뜨리고, 자동화로 복구한다."**

1. **선언과 자동화 (Everything as Code)**: 수동 SSH 100회 대신 `clusters.json` 단일 진실 공급원(SSoT) 하나로 14대 VM과 6개 클러스터를 재현합니다.
2. **관측 기반 문제 해결 (Observability-First)**: 감으로 추측하지 않고 Hubble L7 패킷 플로우, Prometheus 메트릭, `openssl`/`ss`/`crictl` 실측 데이터로 근본 원인을 특정합니다.
3. **관심사의 철저한 분리 (Separation of Concerns)**: 관제(Platform)와 비즈니스(Workload), 데이터 수집(Polling)과 조회(API), 선언형 상태 관리(Terraform)와 명령형 운영(Bash)을 명확히 분리합니다.

### 👤 이력 및 활동 (※ 본인 세부 이력에 맞게 보완 가능)

| 구분 | 기간 | 내용 |
|------|------|------|
| **목표 직무** | — | DevOps / SRE / Cloud & Kubernetes Infrastructure Engineer |
| **핵심 프로젝트** | 2026.02 ~ 2026.06 | **Tart Multi-Cluster K8s IaC & SRE Dashboard** 단독 설계·구축·운영 (144 커밋) |
| **자격증 / 심화 연구** | 2026.03 ~ 2026.06 | CNCF 5종(KCNA·KCSA·CKA·CKAD·CKS) 실측 랩 구축(110문서·791캡처) + 21개 오픈소스 심화 문서(156문서) |
| **교육 / 경력** | *(기재 예정)* | SSAFY / 취업박람회 · 이직 포트폴리오 연계 |

### 🛠 핵심 스킬스택 (Skill Stack)

| 영역 | 보유 기술 및 실전 활용 수준 |
|------|------------------------------|
| **Virtualization & IaC** | Tart (Apple Hypervisor.framework), Terraform (모듈화 3-tier), Bash Scripting (멱등성·라이브러리화), Golden Image 패턴 |
| **Kubernetes & Runtime** | kubeadm v1.31 부트스트래핑, containerd 2.x (SystemdCgroup, config v3), gVisor(`runsc`), HPA/PDB, ResourceQuota/LimitRange, etcd 스냅샷·Velero |
| **Networking & Service Mesh** | Cilium eBPF CNI (kube-proxy 완전 대체), Hubble L3/L4/L7 플로우 관측, Istio (STRICT mTLS, Canary 80/20, Circuit Breaker) |
| **Security & DevSecOps** | CiliumNetworkPolicy Zero-Trust (Default Deny + L7 HTTP 필터링), OPA Gatekeeper, Kyverno, Falco, Trivy, Sealed Secrets, Keycloak IAM/SSO, RBAC |
| **Observability & Load Test** | Prometheus, Grafana, Loki, AlertManager (8개 규칙), k6 (16개 부하 시나리오), stress-ng 장애 주입 |
| **CI/CD & GitOps** | Jenkins (K8s 동적 에이전트 · 7단계 CI), ArgoCD (Auto-Sync · Self-Heal · Prune), Harbor 프라이빗 레지스트리, Helm v3 |
| **Full-Stack SRE Tooling** | TypeScript, React 19, Vite, Tailwind CSS, Recharts, Node.js, Express (SSH Connection Pool + Cache-Aside `<10ms` API) |

### 📬 Contact

- **GitHub**: [https://github.com/iamywl](https://github.com/iamywl) (Project: [IaC_apple_sillicon](https://github.com/iamywl/IaC_apple_sillicon))
- **Email**: `yoonwoodev@kakao.com`
- **Blog / LinkedIn**: *(링크 추가 자리)*

---

## 2. 프로젝트 서머리 (Project Summary & 빠른 탐색)

### 📌 프로젝트 한눈에 보기 & 모듈별 바로가기

| 모듈 / 하위 프로젝트 | 핵심 역할 | 규모 / 산출물 | 상세 바로가기 |
|----------------------|-----------|---------------|---------------|
| **① 멀티클러스터 IaC 파이프라인** | [`clusters.json`](../config/clusters.json) 기반 17단계 원클릭 구축 + [Terraform](../terraform/) + [골든 이미지](../scripts/build-golden-image.sh) | 36 Bash · 13 `.tf` · 6 클러스터(14 VM) | [아키텍처](#3-아키텍처-설계--왜-이런-구조를-선택했는가-adr-8선) · [시나리오 A](#시나리오-a-zero-to-cluster-원클릭-프로비저닝) |
| **② Zero-Trust 네트워크 & Istio 메시** | [Cilium eBPF](../manifests/cilium-values.yaml) + [L7 정책 10종](../manifests/network-policies/) + [Istio mTLS/카나리/CB](../manifests/istio/) | 71 YAML 매니페스트 · 6개 데모 앱 | [시나리오 C](#시나리오-c-l7-zero-trust--istio-mtls--카나리--서킷브레이커) · [트러블슈팅 #2](#2-cilium-kube-proxy-대체-시-부트스트랩-순환의존성-bug-004-critical) · [#3](#3-keycloak-crashloopbackoff-3중-복합-장애-2026-03-24) |
| **③ 풀스택 SRE 운영 대시보드** | [SSH Pool + 백그라운드 수집](../dashboard/server/) + k6 부하 테스트 + [React 6페이지](../dashboard/src/pages/) | 40 TS/React 파일 · 6페이지 · 16 시나리오 | [시나리오 D](#시나리오-d-k6-부하-주입--hpa-연쇄-오토스케일링--성능-분석) · [F](#시나리오-f-sre-대시보드-실시간-관측-cache-aside) · [트러블슈팅 #7](#7-sre-대시보드-esm-빌드--recharts-타입-불일치--zero-trust-테스트-충돌) |
| **④ CI/CD & GitOps 파이프라인** | [Jenkins 7단계 CI](../manifests/jenkins/) + [ArgoCD GitOps](../manifests/argocd/) + [Harbor](../manifests/harbor-values.yaml) + [Sealed Secrets](../manifests/sealed-secrets/) | Jenkinsfile · ArgoCD App · Harbor | [시나리오 E](#시나리오-e-jenkins-7단계-ci--argocd-gitops-cd) |
| **⑤ Day-2 운영 & IP Drift 자동 복구** | DHCP IP 변경 시 TLS SAN·정적 파드·kubelet·Cilium 4중 자동 복구 | [`fix-cluster-ip-drift.sh`](../scripts/fix-cluster-ip-drift.sh) · [`boot.sh`](../scripts/boot.sh) | [시나리오 B](#시나리오-b-vm-재부팅-후-dhcp-ip-drift-자동-복구) · [트러블슈팅 #1](#1-tart-vm-재부팅-시-dhcp-ip-drift로-인한-클러스터-4중-붕괴) |
| **⑥ CNCF 5종 실측 랩 & 21개 도구 문서** | `cks`/`seclab` 보안 클러스터 확장 + Falco/Kyverno/Trivy/gVisor 실측 검증 | [k8scert](../k8scert/README.md)(110문서·791캡처) · [certification](../certification/README.md)(156문서) | [트러블슈팅 #5](#5-신규-cks-클러스터-프로비저닝-중-dns--gpg-키링-버그-2026-06-15) · [#6](#6-gvisorrunsc가-containerd-2x-config-v3에서-미인식된-문제) |

### 🔍 포트폴리오 핵심 질문 4가지에 대한 답

1. **가장 큰 규모의 프로젝트는 무엇인가?**
   - 본 프로젝트 **`IaC_apple_sillicon`** 입니다. 단순 데모 앱 배포가 아니라 **가상화(VM 14대) → OS/커널 튜닝 → K8s 6개 클러스터 부트스트래핑 → eBPF CNI → 서비스 메시 → Observability → CI/CD → 보안/정책 → 백업/DR → 풀스택 SRE 대시보드 → CNCF 5종 실측 검증**까지 인프라 전체 수명주기를 1인이 코드로 통합 구축했습니다.
2. **어떤 것을 주로 연구하였던 사람인가?**
   - **"클라우드 네이티브 인프라의 재현성·관측성·보안성"**을 집중 연구했습니다.
   - 특히 `kubeadm` 내부 동작(인증서·정적 파드·etcd), **eBPF 기반 네트워킹(Cilium/Hubble)**, **Zero-Trust(L7 정책 + Istio mTLS + gVisor + Falco + Kyverno)**, 그리고 **부하 테스트 기반 오토스케일링(k6 → HPA → PDB) 정량 분석**을 실측 중심으로 깊이 파고들었습니다.
3. **기술 스택을 사용하게 된 동기는?**
   - "로컬에서 Minikube/Docker Desktop으로 흉내만 내는 학습"의 한계를 깨고, **실제 기업 IDC/Cloud의 망분리 멀티클러스터와 동일한 제약 조건(다중 노드, 독립 CIDR, kube-proxy 제거, 관제 분리, 실제 장애 재현)**을 비용 0원의 로컬 Apple Silicon 환경에서 구현하기 위해 각 계층의 프로덕션 표준 오픈소스를 선정했습니다.
4. **배웠던 핵심 설계 원칙은?**
   - **관제와 비즈니스의 분리**: 모니터링(Prometheus/Grafana/Loki)과 CI/CD(Jenkins/ArgoCD)는 반드시 `platform` 클러스터로 분리해야 워크로드 장애 시에도 관측과 복구가 가능합니다.
   - **수집(Write)과 조회(Read)의 분리**: 대시보드에서 요청 시마다 10대 VM에 SSH를 붙으면 10~30초 지연 + 부분 장애 시 전체 실패가 발생합니다. 백그라운드 수집 루프(5~30초)와 인메모리 캐시(Cache-Aside)를 분리해 API 응답을 `< 10ms`로 단축했습니다.
   - **Zero-Trust의 양방향성**: Ingress만 열면 안 되고 Egress(DNS + 대상 포트)까지 대칭 설계해야 합니다.

---

## 3. 아키텍처 설계 & 왜 이런 구조를 선택했는가 (ADR 8선)

### 🏗 전체 멀티클러스터 아키텍처

```mermaid
flowchart TB
    subgraph HOST["Apple Silicon MacBook Pro (M4 Max · 16 Core · 128GB RAM)"]
        subgraph TART["Tart VM Layer (Apple Hypervisor.framework · ARM64 Native · softnet)"]
            subgraph PLATFORM["platform (관제 · 3 VM · 7C/24G · 10.10.0.0/16)"]
                PM["platform-master\nControl Plane"]
                PW1["platform-worker1\nPrometheus · Grafana\nLoki · AlertManager"]
                PW2["platform-worker2\nJenkins · ArgoCD\nHarbor · Velero"]
            end
            subgraph DEV["dev (개발/실험 · 2 VM · 4C/12G · 10.20.0.0/16)"]
                DM["dev-master\nControl Plane"]
                DW1["dev-worker1\nIstio · Cilium L7 · HPA/PDB\nnginx/httpbin/redis/pg/mq/keycloak"]
            end
            subgraph STG["staging (사전검증 · 2 VM · 4C/12G · 10.30.0.0/16)"]
                SM["staging-master"]
                SW1["staging-worker1\nmetrics-server · Quota"]
            end
            subgraph PROD["prod (운영 HA · 3 VM · 6C/20G · 10.40.0.0/16)"]
                PRM["prod-master"]
                PRW1["prod-worker1"]
                PRW2["prod-worker2 (이중화)"]
            end
            subgraph LABS["보안/자격증 확장 (4 VM · 8C/24G)"]
                CKS["cks (10.50.0.0/16)\nKyverno · gVisor · Trivy"]
                SECLAB["seclab (10.60.0.0/16)\nFalco · Istio STRICT"]
            end
        end

        subgraph CTRL["Host Control & Automation Layer"]
            IAC["IaC Layer\nclusters.json (SSoT)\nBash 17-Phase + Terraform 3-Module"]
            DASH["SRE Operations Dashboard\nReact 19 + Express + SSH Pool\n6 Pages · 16 k6 Scenarios · <10ms Cache"]
        end
    end

    IAC -->|프로비저닝 / IP Drift 복구| TART
    DASH -->|SSH Pool + kubectl + Hubble| TART
    PW2 -.->|GitOps Sync| DEV
    PW1 -.->|메트릭/로그 수집| DEV
```

### 🧠 8대 핵심 아키텍처 의사결정 (Why This Architecture?)

| # | 아키텍처 결정 | 대안과 비교 | 선택한 이유 (Why) |
|---|---|---|---|
| **ADR-1** | **Tart VM (Apple Hypervisor)** | Docker Desktop(단일노드), VirtualBox(x86 에뮬레이션), UTM(GUI 중심) | 네이티브 ARM64 성능 + CLI(`tart clone/run/ip`) 완전 자동화 + `--net-softnet-allow`로 VM 간 직접 통신 |
| **ADR-2** | **4+2 멀티클러스터 분리** | 단일 클러스터 + Namespace 분리 | Namespace는 장애·리소스·컨트롤플레인 격리가 불완전. 관제(`platform`)와 서비스(`dev/staging/prod`) 및 보안 실험(`cks/seclab`)을 물리 VM 단위로 완전 분리 |
| **ADR-3** | **kubeadm 부트스트래핑** | k3s, kind, minikube | 내부 동작(swap off, `br_netfilter`, containerd, PKI 인증서, Static Pod)을 숨기지 않고 직접 제어. `--skip-phases=addon/kube-proxy` 지원 |
| **ADR-4** | **Bash + Terraform 이중 IaC** | Bash 단독 / Terraform 단독 | Tart 공식 Provider 부재로 Terraform 단독 구현 한계 → Terraform으로 상태/의존성 관리(`tart-vm → k8s-cluster → helm-releases`), Bash로 단계별 디버깅 및 Day-2 운영(부팅/드레인/IP복구) |
| **ADR-5** | **Cilium eBPF (kube-proxy 대체)** | kube-proxy(iptables) + Flannel/Calico | iptables의 `O(n)` 규칙 탐색을 eBPF 해시맵 `O(1)`로 대체 + L7 HTTP 메소드 필터링 + Hubble 네트워크 관측성을 단일 컴포넌트로 통합 |
| **ADR-6** | **softnet 네트워킹** | NAT(VM간 불가), Bridged(macOS Wi-Fi 미지원) | 워커 노드의 `kubeadm join`을 위해 VM↔VM L3 직접 통신이 필수. softnet DHCP의 IP 변동 단점은 `fix-cluster-ip-drift.sh`로 극복 |
| **ADR-7** | **Golden Image 패턴** | 매번 10대 VM에 개별 APT/이미지 설치 | OS 설정·containerd·kubeadm·컨테이너 이미지를 사전 베이킹(`k8s-golden`)해 설치 시간을 **45~60분 → 15~20분(약 67% 단축)** |
| **ADR-8** | **백그라운드 수집 + Cache-Aside** | 요청 시 실시간 SSH/kubectl 조회 | 실시간 조회 시 10~30초 지연 및 1대 장애 시 전체 실패 → 4개 비동기 수집 루프(5~30초) + `Promise.allSettled` + 인메모리 캐시로 **`< 10ms` 응답 및 부분 장애 격리** |

---

## 4. 기술 스택별 역할 & 더 좋은 스택을 쓰지 못한 이유

### 🧩 계층별 기술 스택과 역할 (Top-Down)

| 계층 | 기술 스택 | 프로젝트 내 정확한 역할 | 관련 경로 |
|------|-----------|------------------------|-----------|
| **L7. SRE UI & 부하테스트** | React 19, TypeScript, Express, Recharts, k6, stress-ng | 6개 운영 페이지(Overview, ClusterDetail, Testing, Traffic, Scaling, LoadAnalysis), 16개 k6 시나리오 실행·p95/p99 분석 | `dashboard/` |
| **L6. CI/CD & GitOps** | Jenkins (K8s Plugin), ArgoCD, Harbor, Helm v3 | 7단계 CI(검증→보안스캔→배포→헬스체크→통합/스모크테스트), GitOps Auto-Sync/Self-Heal, 사설 레지스트리 | `manifests/jenkins/`, `manifests/argocd/`, `manifests/harbor-values.yaml` |
| **L5. Observability** | Prometheus, Grafana, Loki, Promtail, AlertManager, Hubble | 30초 메트릭 수집, 8개 장애 알림 규칙, LogQL 중앙 로그, eBPF L7 트래픽 토폴로지 | `manifests/monitoring-values.yaml`, `manifests/alerting/`, `manifests/loki-values.yaml` |
| **L4. Security & Mesh** | Istio (Envoy), CiliumNetworkPolicy, OPA Gatekeeper, Kyverno, Falco, Trivy, Sealed Secrets, Keycloak, RBAC | STRICT mTLS, 카나리(80/20), 서킷브레이커, L7 Zero-Trust, 정책 강제, 런타임 침입 탐지, CVE 스캔, Git 시크릿 암호화, OAuth2/OIDC SSO | `manifests/istio/`, `manifests/network-policies/`, `manifests/gatekeeper/`, `manifests/sealed-secrets/`, `manifests/rbac/` |
| **L3. Orchestration** | Kubernetes v1.31 (`kubeadm`), metrics-server, HPA, PDB, ResourceQuota, Velero, etcd | 6개 클러스터 오케스트레이션, 6개 앱 CPU 오토스케일링 및 최소 가용성 보장, etcd 스냅샷 + Velero DR | `scripts/install/05~16-*.sh`, `manifests/hpa/`, `manifests/backup/` |
| **L2. CNI & Runtime** | Cilium eBPF, containerd 2.x, gVisor(`runsc`), Ubuntu ARM64 | kube-proxy 대체 고속 패킷 처리, OCI 컨테이너 런타임(SystemdCgroup), 샌드박스 커널 격리 | `manifests/cilium-values.yaml`, `scripts/lib/k8s.sh` |
| **L1. Virtualization & IaC** | Tart VM, Terraform (3모듈), Bash (36스크립트), `clusters.json` | 14대 VM 생명주기 관리, SSoT 기반 선언/명령형 이중 자동화 | `config/clusters.json`, `terraform/`, `scripts/` |

### ⚖️ 더 좋은(또는 엔터프라이즈급) 기술 스택을 사용하지 못한 이유 & 현실적 트레이드오프

포트폴리오 면접에서 **"왜 AWS EKS나 Datadog, Ansible, MetalLB 대신 이걸 썼나요?"**라는 질문에 대한 명확한 공학적 근거입니다.

| 이상적/엔터프라이즈 대안 | 본 프로젝트의 선택 | 사용하지 못한 현실적 이유 & 얻은 트레이드오프 |
|--------------------------|-------------------|-----------------------------------------------|
| **AWS EKS / GKE / 멀티리전 클라우드** | 로컬 Apple Silicon + Tart VM + `kubeadm` | 6개 클러스터(14노드) + NAT Gateway + ALB + 모니터링 스택을 AWS에 상시 가동하면 **월 수백만 원의 과금** 발생. 로컬 128GB RAM을 활용해 **비용 0원**으로 무제한 파괴/재구축 실험이 가능했고, 오히려 관리형 K8s가 숨기는 **Control Plane 내부(etcd, PKI, Static Pod)**를 직접 다룰 수 있었음 |
| **Terraform 전용 프로비저닝 (AWS/GCP Provider)** | Terraform(`null_resource`) + Bash 하이브리드 | Tart 공식 Terraform Provider가 존재하지 않아 순수 HCL 리소스 관리에 한계가 있음. 대신 3개 모듈 체인(`tart-vm → k8s-cluster → helm-releases`)으로 선언형 의존성 그래프를 설계하고, 실제 SSH/VM 제어는 검증된 `scripts/lib/` 함수를 재사용하는 실용적 절충안을 택함 |
| **Ansible (Configuration Management)** | 모듈화된 Bash (`scripts/lib/{common,vm,ssh,k8s}.sh`) | 대상 호스트가 동적 DHCP IP를 쓰는 Tart VM이고 10~14대 규모에서 Python/인벤토리 동기화 오버헤드를 줄이고 즉각적인 파이프라인 제어·골든 이미지 스킵을 구현하기 위해 멱등성 함수를 직접 작성. *(※ 100대 이상 확장 시 Ansible/Packer 전환이 적절함을 인지)* |
| **Datadog / New Relic (SaaS APM)** | kube-prometheus-stack + Loki + Hubble + 자체 SRE 대시보드 | 유료 SaaS 라이선스 제약. 오픈소스 스택을 직접 통합하면서 **Helm 차트 간 Datasource 충돌(BUG-008)**, **PromQL/LogQL**, **eBPF 플로우 시각화**를 바닥부터 경험 |
| **MetalLB / Cloud LoadBalancer + ExternalDNS** | NodePort + softnet 고정 라우팅 + 자체 IP Drift 복구 스크립트 | macOS Hypervisor의 softnet은 L2 ARP/BGP 브로드캐스트와 고정 IP 임대 제어가 제한적. 이를 회피하는 대신 `fix-cluster-ip-drift.sh`로 재부팅 후 IP 변경 시 인증서·정적파드·CNI까지 자동 복구하는 메커니즘을 직접 구현 |
| **HashiCorp Vault (동적 시크릿)** | Bitnami Sealed Secrets + K8s RBAC | 14대 VM 메모리 예산(128GB) 내에서 Vault HA 클러스터까지 올리면 리소스 과부하. GitOps 친화적인 비대칭키 기반 Sealed Secrets로 "Git에 평문 시크릿 금지" 원칙을 경량 구현 |

---

## 5. 시나리오별 동작 흐름 (6대 End-to-End 도해)

### 시나리오 A: Zero-to-Cluster 원클릭 프로비저닝
```mermaid
flowchart LR
    SSOT["clusters.json\n(SSoT)"] --> P1["Phase 01\nTart VM 10대 복제\nsoftnet · IP 폴링"]
    P1 --> G{"k8s-golden\n존재?"}
    G -->|No| P24["Phase 02~04\nswap off · containerd\nkubeadm (45~60분)"]
    G -->|Yes| SKIP["Phase 02~04 스킵\n(15~20분 · 67% 단축)"]
    P24 --> P5["Phase 05\nkubeadm init ×4\nworker join · SCP"]
    SKIP --> P5
    P5 --> P6["Phase 06\nCilium eBPF + Hubble\n(kube-proxy 대체)"]
    P6 --> P79["Phase 07~09\nPrometheus · Grafana\nLoki · Jenkins · ArgoCD"]
    P79 --> P1017["Phase 10~17\nZero-Trust · HPA · Istio\nSealedSecrets · DR · Harbor"]
```

### 시나리오 B: VM 재부팅 후 DHCP IP Drift 자동 복구
```mermaid
flowchart LR
    REBOOT["Mac/VM 재부팅\nDHCP 새 IP 할당"] --> FAIL["4중 장애 발생\nSAN 불일치 · Static Pod\nWorker NotReady · Cilium 다운"]
    FAIL --> S1["① openssl x509 검증\n--service-cidr 포함\napiserver 인증서 재생성"]
    S1 --> S2["② control-plane .conf\nIP 치환 + manifests\n이동/복귀 정적파드 재기동"]
    S2 --> S3["③ Worker kubelet.conf\nIP 갱신 + kubelet 재시작"]
    S3 --> S4["④ Cilium DaemonSet\nKUBERNETES_SERVICE_HOST\n패치 + 롤아웃 확인"]
    S4 --> OK["전체 클러스터\nReady 자동 복구"]
```

### 시나리오 C: L7 Zero-Trust + Istio mTLS + 카나리 + 서킷브레이커
```mermaid
flowchart LR
    CLI["Client"] --> NGX["nginx-web\n(NodePort)"]
    NGX -->|"① Cilium L7\nHTTP GET만 허용\n(POST/DEL 차단)"| MESH["② Istio STRICT mTLS\n③ VirtualService 80/20\n④ Outlier Detection\n(5xx 3회→30s 격리)"]
    MESH -->|80%| V1["httpbin v1"]
    MESH -->|20%| V2["httpbin v2"]
    V1 --> DB["redis(:6379)\npostgres(:5432)"]
    V2 --> MQ["rabbitmq(:5672)\nkeycloak(:8080)"]
    DB -.->|"FORWARDED / DROPPED"| HUB["Hubble eBPF\n→ SRE Traffic SVG 맵"]
    MQ -.->|"Default Deny + 10 화이트리스트"| HUB
```

### 시나리오 D: k6 부하 주입 → HPA 연쇄 오토스케일링 → 성능 분석
```mermaid
flowchart LR
    K6["k6 부하 주입\n(16 시나리오 · 10~200 VU)"] --> APP["dev 3-Tier 앱\nnginx → httpbin → DB/MQ"]
    APP --> MS["metrics-server\n15초 주기 CPU 수집"]
    MS --> HPA["HPA (CPU 50%)\nnginx 3→10 · httpbin 2→6\nredis/pg 1→4 · mq 1→3"]
    HPA -->|"Scale-Down 보호"| PDB["PDB\nminAvailable 보장"]
    HPA -.->|"5초 · 360pt 링버퍼"| COL["Scaling Collector\n→ LoadAnalysisPage\np95/p99 · Pod당 RPS"]
```

### 시나리오 E: Jenkins 7단계 CI + ArgoCD GitOps CD
```mermaid
flowchart TB
    subgraph CI["Jenkins CI (platform-worker2 · K8s 동적 빌드 Pod)"]
        direction LR
        J1["1. Validate\nYAML 검증"] --> J2["2. Security Scan\n시크릿·리소스·태그"] --> J3["3-4. Deploy &\nRollout 확인"] --> J4["5-7. Health · 통합\nL7 스모크 테스트"]
    end
    subgraph CD["ArgoCD GitOps CD (Single Source of Truth)"]
        direction LR
        GIT["Git Repo\n(Sealed Secrets)"] --> ARGO["ArgoCD Controller\nAuto-Sync · Self-Heal · Prune"] --> CLU["dev / staging / prod\n선언적 동기화"]
    end
    CI --> GIT
```

### 시나리오 F: SRE 대시보드 실시간 관측 (Cache-Aside)
```mermaid
flowchart LR
    subgraph VMS["10~14 Tart VMs"]
        V1["SSH / kubectl / Hubble"]
    end
    subgraph BE["Express Backend (dashboard/server/)"]
        POOL["SSH Connection Pool\n(상시 연결 유지)"]
        LOOP["4개 비동기 수집 루프\n(Promise.allSettled)\nMain 5s · Scaling 5s\nTraffic 10s · Svc 30s"]
        CACHE["In-Memory Cache\n+ 360pt 링 버퍼"]
        API["REST API (11+)\n< 10ms 즉시 응답"]
    end
    subgraph FE["React 19 + TypeScript UI"]
        UI["6 Pages\nOverview · Cluster · Testing\nTraffic · Scaling · LoadAnalysis"]
    end
    V1 <--> POOL --> LOOP --> CACHE --> API --> UI
```

---

## 6. 실전 트러블슈팅 7선 (원인 분석 · 해결 · 재발 방지)

실제 구축·운영·검증 과정에서 발생한 **총 25건+ 버그 중 포트폴리오 핵심 7건**을 정리했습니다. (상세 로그: `docs/bug-reports/`, `evaluation/test-report-20260324.md`, `codex/BUG-REPORT-cks-build.md`)

### 1. Tart VM 재부팅 시 DHCP IP Drift로 인한 클러스터 4중 붕괴
- **증상**: Mac 재부팅 후 `tart run`으로 VM을 다시 켜면 DHCP가 새 IP를 할당하여 `kubectl` TLS 인증서 에러, CoreDNS 실패, Worker `NotReady`, Cilium Crash가 동시 발생.
- **원인 분석**: 기존 `boot.sh`가 apiserver advertise 주소만 갱신하고 4가지를 누락: ① `--service-cidr` 미지정으로 SAN에 실제 Kubernetes Service IP(`10.97.0.1`) 누락 ② Static Pod가 이전 `.conf`를 메모리에 유지 ③ Worker `kubelet.conf`의 옛 Master IP ④ Cilium `KUBERNETES_SERVICE_HOST` 환경변수 하드코딩.
- **해결**: `scripts/fix-cluster-ip-drift.sh`를 작성해 `openssl x509` SAN 검증 → `--service-cidr` 포함 인증서 재생성 → 정적 파드 manifests 이동/복귀 재기동 → Worker `kubelet.conf` 갱신 → Cilium env 패치까지 4단계 완전 자동화.
- **배운 점**: `kubeadm` 클러스터의 제어 평면 결합 지점(PKI SAN, Static Pod, kubelet, CNI env)을 실전 복구 수준으로 체득.

### 2. Cilium kube-proxy 대체 시 부트스트랩 순환의존성 (BUG-004, Critical)
- **증상**: `--skip-phases=addon/kube-proxy`로 초기화 후 Cilium Helm 설치 시 `cilium-agent`가 `10.96.0.1:443` 접속 타임아웃으로 CrashLoopBackOff.
- **원인 분석**: kube-proxy가 없으므로 ClusterIP(`10.96.0.1`) 라우팅을 Cilium이 담당해야 하는데, Cilium 자신이 API 서버에 붙기 위해 ClusterIP를 호출하는 **닭과 달걀(순환의존성)** 발생.
- **해결**: Helm 설치 시 `--set k8sServiceHost=<MASTER_IP> --set k8sServicePort=6443`을 명시해 ClusterIP를 우회하고 호스트 IP로 직접 API 서버에 연결하도록 수정.
- **배운 점**: CNI와 kube-proxy의 부트스트랩 계층 의존성을 이해하고, 선언적 자동화에 동적 Master IP 주입 파이프라인을 설계.

### 3. Keycloak CrashLoopBackOff 3중 복합 장애 (2026-03-24)
- **증상**: `dev` 클러스터의 Keycloak Pod가 40회 이상 재시작하며 JDBC `Connection reset` 발생.
- **원인 분석** (9단계 단계적 격리 테스트로 3개 복합 원인 동시 규명):
  1. **CiliumNetworkPolicy Egress 누락**: `default-deny-all`이 Egress를 DNS만 허용. Postgres의 Ingress는 열었으나 Keycloak의 TCP 5432 Egress 정책이 누락됨.
  2. **Istio STRICT mTLS 충돌**: `demo-strict-mtls`(STRICT)와 `postgres-disable-mtls`(DISABLE)가 충돌해 plain TCP vs mTLS 불일치 발생.
  3. **Keycloak 26.x Breaking Change**: v26부터 Health Endpoint가 `8080` → Management Port `9000`으로 이동해 Readiness/Liveness Probe가 정상 기동 앱을 강제 종료.
- **해결**: `allow-keycloak-egress.yaml` 신규 추가 + Keycloak/Postgres에 `sidecar.istio.io/inject: "false"` 명시 + Probe 포트를 `9000`으로 수정 및 이미지 태그 `26.1` 고정 → `1/1 Running (11.3s 기동, HTTP 302)` 정상화.
- **배운 점**: 네트워크 정책(L4)·서비스 메시(mTLS)·애플리케이션 메이저 버전 변경이 겹칠 때, DNS → TCP → Sidecar → Policy → Probe 순으로 계층을 분리해 진단하는 체계적 트러블슈팅 방법론 습득.

### 4. Grafana CrashLoopBackOff — Helm 차트 간 Datasource `isDefault` 충돌 (BUG-008, High)
- **증상**: `platform` 클러스터 Grafana 메인 컨테이너가 9시간 동안 Exit Code 1로 반복 크래시 (`Only one datasource per organization can be marked as default`).
- **원인 분석**: `kube-prometheus-stack`과 `loki-stack` Helm 차트가 각각 독립적으로 프로비저닝하는 ConfigMap에 둘 다 `isDefault: true`를 설정해 Grafana 조직당 단일 기본값 제약을 위반.
- **해결**: `loki-loki-stack` ConfigMap의 `isDefault`를 `false`로 패치하고 재발 방지를 위해 Helm values에 `grafana.sidecar.datasources.isDefault: false` 명시 → `3/3 Running` 복구.
- **배운 점**: 복수의 오픈소스 Helm 차트를 한 네임스페이스에 통합할 때 기본값(Default) 충돌 가능성을 사전 점검해야 함.

### 5. 신규 CKS 클러스터 프로비저닝 중 DNS & GPG 키링 버그 (2026-06-15)
- **증상**: 비-골든 이미지 경로로 `cks` 클러스터 신규 빌드 시 ① `prod-cdn.packages.k8s.io` DNS 해석 실패 ② 재실행 시 `NO_PUBKEY` GPG 서명 검증 실패.
- **원인 분석**: ① VM `systemd-resolved`가 upstream DHCP DNS의 CloudFront CNAME 응답을 `Received invalid reply`로 거부 ② `gpg --dearmor -o`는 이전 실패로 남은 빈 파일이 존재하면 덮어쓰기를 거부하는데, `2>/dev/null`이 에러를 은폐.
- **해결**: `scripts/lib/k8s.sh`의 `prepare_node()`에 `resolved.conf.d/k8s-dns.conf`(8.8.8.8/1.1.1.1) 고정 주입, `install_kubeadm()`에서 키링 `rm -f` 선행 및 `2>/dev/null` 제거 → 전체 클러스터 빌드 파이프라인 영구 안정화.
- **배운 점**: 자동화 스크립트에서 `2>/dev/null`로 에러를 숨기면 근본 원인을 가리며, 모든 설치 단계는 중간 실패 후 재실행해도 안전한 **멱등성(Idempotency)**을 갖춰야 함.

### 6. gVisor(`runsc`)가 `containerd 2.x (config v3)`에서 미인식된 문제
- **증상**: `cks` 노드에 `runsc install` 후 `RuntimeClass: gvisor` Pod 생성 시 `no runtime for "runsc" is configured`로 `ContainerCreating` 멈춤.
- **원인 분석**: 노드의 `containerd 2.2.1`은 설정 스키마 **`version = 3`**(`io.containerd.cri.v1.runtime`)을 사용하지만, `runsc install`은 구버전 v2 경로(`io.containerd.grpc.v1.cri`)에 런타임을 등록함.
- **해결**: `/etc/containerd/config.toml`에 v3 스탠자 `[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runsc]`를 직접 주입 후 재시작 → gVisor 샌드박스 Pod 정상 기동 실측.
- **배운 점**: OCI 런타임 메이저 업그레이드(containerd 1.x → 2.x)에 따른 CRI 스키마 변화와 샌드박스 격리 구조를 깊이 이해.

### 7. SRE 대시보드 ESM 빌드 · `recharts` 타입 불일치 · Zero-Trust 테스트 충돌
- **증상**: ① `"type": "module"` 전환 후 `__dirname is not defined` ② `recharts` 업데이트로 `Tooltip formatter` TypeScript 빌드 실패 ③ `dev` 클러스터에서 k6 부하 테스트 Pod가 `default-deny`에 차단됨.
- **해결**: ① `import.meta.url` + `fileURLToPath` 전환 ② `formatter={(value: unknown) => ...}` 타입 가드 수정(`built in 1.06s`) ③ 테스트 Pod 라벨 기반 예외 정책 추가 및 `SCRIPT_DIR` 셸 변수 스코핑 충돌(`_LIB_DIR` 접두사) 해결.

---

## 7. 습득한 핵심 스킬 & 아키텍처 원칙 (배운 점)

| 역량 영역 | 구체적으로 습득한 실무 스킬 | 증빙 산출물 |
|-----------|------------------------------|-------------|
| **IaC & 인프라 자동화** | SSoT 기반 멀티클러스터 프로비저닝, Terraform 모듈 체인, Bash 멱등성 라이브러리, Golden Image 패턴 | `scripts/`(36개), `terraform/`(13개) |
| **K8s 내부 구조 & Day-2 운영** | `kubeadm` PKI/SAN 갱신, Static Pod 재기동, containerd 2.x CRI v3, etcd 스냅샷·Velero DR, 안전한 노드 드레인 | `fix-cluster-ip-drift.sh`, `k8scert/`(110문서·791캡처) |
| **eBPF 네트워킹 & Zero-Trust** | Cilium kube-proxy 대체, Hubble L7 트래픽 분석, Default-Deny + 양방향(Ingress/Egress) 화이트리스트, Istio STRICT mTLS·카나리·서킷브레이커 | `manifests/network-policies/`, `manifests/istio/` |
| **성능 공학 & Observability** | k6 16종 부하 시나리오 설계, p95/p99 분석, HPA behavior(scaleUp/Down 안정화 윈도우) 튜닝, Prometheus/Loki/AlertManager 통합 | `dashboard/`, `manifests/hpa/`, `manifests/alerting/` |
| **DevSecOps & 보안** | Kyverno/OPA Gatekeeper 정책 강제, Falco 런타임 탐지, Trivy CVE 스캔, gVisor 샌드박스, Sealed Secrets, Keycloak IAM/SSO | `cks`/`seclab` 클러스터, `manifests/sealed-secrets/` |
| **풀스택 SRE 도구 개발** | Node.js SSH Connection Pool, Cache-Aside 패턴(`<10ms`), `Promise.allSettled` 부분 장애 격리, React/TypeScript/SVG 토폴로지 시각화 | `dashboard/server/`, `dashboard/src/` |

---

## 8. 이직 · 싸피(SSAFY) 취업박람회 자소서 & 면접 STAR 카드

자소서 항목("가장 도전적이었던 기술 문제", "아키텍처 설계 경험", "협업/운영 효율화")에 바로 활용할 수 있는 **STAR(Situation-Task-Action-Result)** 요약입니다.

| 자소서 주제 | S / T (상황·과제) | A (행동) | R (정량적 결과) |
|---|---|---|---|
| **① 대규모 인프라 자동화 & 생산성 개선** | 4~6개 K8s 클러스터(10~14 VM)를 수동 구축 시 1~2시간 소요 및 잦은 휴먼 에러 발생 | `clusters.json` SSoT + 17단계 Bash/Terraform 이중 IaC + Golden Image(`k8s-golden`) 파이프라인 설계 | 원클릭 구축 달성, 설치 시간 **45~60분 → 15~20분(67% 단축)**, 32+ 스크립트 문법·검증 100% 통과 |
| **② 복합 장애 근본 원인 규명 (트러블슈팅)** | `dev` 클러스터 Keycloak Pod가 40회 이상 CrashLoopBackOff 발생 | DNS → DB → Istio Sidecar → CiliumNetworkPolicy → Probe 9단계 계층 격리 진단으로 3중 복합 원인(Egress 누락 + STRICT mTLS 충돌 + v26 포트 9000 변경) 규명 및 패치 | Pod `1/1 Running (11.3s 기동)` 복구, Zero-Trust 양방향 설계 체크리스트 표준화 |
| **③ 가용성 & Day-2 운영 자동화** | Tart VM 재부팅 시 DHCP IP 변경으로 클러스터 전체 붕괴 | apiserver SAN(`--service-cidr`) 재생성·정적 파드 재기동·worker kubelet·Cilium env까지 4단계 복구 스크립트(`fix-cluster-ip-drift.sh`) 구현 | 재부팅 후 수동 재설치 없이 **수 분 내 멀티클러스터 무손실 자동 복구** 달성 |
| **④ 시스템 성능 최적화 & 관측성** | 10대 VM 실시간 모니터링 시 API 응답 10~30초 지연 및 1대 장애 시 전체 실패 우려 | SSH Connection Pool + 4개 백그라운드 수집 루프 + Cache-Aside + `Promise.allSettled` 부분 장애 격리 구조 설계 | 대시보드 API 응답 **`< 10ms` 단축**, 16개 k6 부하 시나리오로 HPA 연쇄 스케일링 정량 검증 |

---

> 🔗 **참고 내부 문서**: [전체 README](../README.md) · [아키텍처 결정(ADR)](../docs/analysis/02-architecture-decisions.md) · [직무 매핑](../docs/portfolio-job-mapping.md) · [버그 리포트 인덱스](../docs/bug-reports/README.md) · [기능 테스트 보고서](../evaluation/test-report-20260324.md)
