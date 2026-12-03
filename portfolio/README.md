# 🚀 Cloud-Native Infra · DevSecOps · WEB/WAS Middleware 통합 포트폴리오

> **"재현 불가능한 인프라는 기술 부채다 — 코드로 검증하고, 관측으로 증명한다."**
>
> Apple Silicon Mac(M4 Max · 128GB RAM) 환경에서 **멀티클러스터 K8s IaC(`IaC_apple_sillicon`)**를 바닥부터 구축하고, 그 위에 **멀티클러스터 DevSecOps 보안 레이어(`devsecops`)**와 **WEB/WAS 미들웨어 이중화 · APM 관측 시스템(`Middleware_Hello`)**까지 3대 프로젝트를 유기적으로 통합·검증한 풀스택 인프라 포트폴리오입니다.

- **핵심 저장소**:
  - ① **Infra / IaC / SRE**: [`iamywl/IaC_apple_sillicon`](https://github.com/iamywl/IaC_apple_sillicon) *(6 클러스터 · 14 VM · 17단계 IaC · 144 커밋)*
  - ② **DevSecOps Platform**: [`iamywl/devsecops`](https://github.com/iamywl/devsecops) *(Terraform K8s · Ansible · Vault · Trivy Operator · Gatekeeper · Kustomize)*
  - ③ **WEB/WAS Middleware & APM**: [`iamywl/Middleware_Hello`](https://github.com/iamywl/Middleware_Hello) *(Nginx SSL/RR · Tomcat×2 · MySQL · Scouter APM · Keycloak OIDC · 26/26 PASS)*
- **포트폴리오 슬라이드 (16 Slides · 도해 중심)**:
  - 📑 **[PDF 미리보기 (GitHub 바로 보기)](./IaC_Apple_Silicon_Portfolio.pdf)** · ✍️ **[Marp 마크다운 원본 (slides.md)](./slides.md)** · 🖼 **[편집용 PPTX](./IaC_Apple_Silicon_Portfolio.pptx)**
  - *Marp 재빌드*: `marp --html --pdf portfolio/slides.md -o portfolio/IaC_Apple_Silicon_Portfolio.pdf`

---

## 📑 목차 (Quick Navigation)

1. [개발자 철학 · 이력 · 통합 스킬스택 · Contact](#1-개발자-철학--이력--통합-스킬스택--contact)
2. [3대 프로젝트 서머리 (Project Summary & 빠른 탐색)](#2-3대-프로젝트-서머리-project-summary--빠른-탐색)
3. [아키텍처 설계 & 왜 이런 구조를 선택했는가 (ADR 8선)](#3-아키텍처-설계--왜-이런-구조를-선택했는가-adr-8선)
4. [기술 스택별 역할 & 더 좋은 스택을 쓰지 못한 이유](#4-기술-스택별-역할--더-좋은-스택을-쓰지-못한-이유)
5. [시나리오별 동작 흐름 (Project 1 IaC 6대 도해)](#5-시나리오별-동작-흐름-project-1-iac-6대-도해)
6. [Project 2 DevSecOps Homelab Platform 상세 도해](#6-project-2-devsecops-homelab-platform-상세-도해)
7. [Project 3 Linux WEB/WAS Middleware & Scouter APM 상세 도해](#7-project-3-linux-webwas-middleware--scouter-apm-상세-도해)
8. [실전 트러블슈팅 10선 (원인 분석 · 해결 · 재발 방지)](#8-실전-트러블슈팅-10선-원인-분석--해결--재발-방지)
9. [습득한 핵심 스킬 & 아키텍처 원칙 (배운 점)](#9-습득한-핵심-스킬--아키텍처-원칙-배운-점)
10. [실제 서비스 규모 확장 로드맵 (Scale-Up Architecture)](#10-실제-서비스-규모-확장-로드맵-scale-up-architecture)
11. [이직 · 싸피(SSAFY) 취업박람회 자소서 & 면접 STAR 카드](#11-이직--싸피ssafy-취업박람회-자소서--면접-star-카드)

---

## 1. 개발자 철학 · 이력 · 통합 스킬스택 · Contact

### 💡 슬로건 & 개발자로서의 철학

> **"문서에만 존재하는 아키텍처는 믿지 않는다. 직접 띄우고, 깨뜨리고, 자동화로 복구한다."**

1. **선언과 자동화 (Everything as Code)**: 수동 SSH 100회 대신 `clusters.json` SSoT 하나로 14대 VM·6개 클러스터를 재현하고, 그 위에 Terraform·Ansible·Kustomize·Docker Compose로 보안/미들웨어까지 코드화합니다.
2. **관측 기반 문제 해결 (Observability-First)**: 감으로 추측하지 않고 Hubble L7 패킷 플로우, Prometheus 메트릭, Scouter XLog/JVM 힙, `openssl`/`ss`/`crictl` 실측 데이터로 근본 원인을 특정합니다.
3. **관심사의 철저한 분리 (Separation of Concerns)**: 관제(Platform)와 비즈니스(Workload), 데이터 수집(Polling)과 조회(API), 호스트 제어(macOS)와 런타임(VM), 검색(Read)과 생성(Write)을 명확히 분리합니다.

### 👤 이력 및 프로젝트 활동 (※ 본인 세부 이력에 맞게 보완 가능)

| 구분 | 기간 | 내용 | 저장소 |
|------|------|------|--------|
| **목표 직무** | — | DevOps / SRE / Cloud & Kubernetes Infrastructure · M/W 엔지니어 | — |
| **Project ①** | 2026.02 ~ 2026.06 | **Tart Multi-Cluster K8s IaC & SRE Dashboard** 단독 설계·구축 (144 커밋) | [`IaC_apple_sillicon`](https://github.com/iamywl/IaC_apple_sillicon) |
| **Project ②** | 2026.02 ~ 2026.03 | **DevSecOps Homelab Platform** — K8s 4클러스터 위 보안 파이프라인 통합 | [`devsecops`](https://github.com/iamywl/devsecops) |
| **Project ③** | 2026.03 | **Linux WEB/WAS 미들웨어 이중화 & Scouter APM 시스템** (26/26 검증 PASS) | [`Middleware_Hello`](https://github.com/iamywl/Middleware_Hello) |
| **자격증 / 연구** | 2026.03 ~ 2026.06 | CNCF 5종(KCNA·KCSA·CKA·CKAD·CKS) 실측 랩(110문서·791캡처) + 21개 도구 문서(156문서) | [`k8scert/`](../k8scert/README.md) |

### 🛠 통합 스킬스택 (Integrated Skill Stack)

| 영역 | 보유 기술 및 실전 활용 수준 |
|------|------------------------------|
| **Virtualization & IaC** | Tart (Apple Hypervisor.framework), Terraform (VM/Helm + K8s 멀티프로바이더), **Ansible (Playbook/Tags)**, **Kustomize (base/overlays)**, Bash (멱등성·라이브러리화), Golden Image 패턴 |
| **Kubernetes & Runtime** | kubeadm v1.31 부트스트래핑, containerd 2.x (SystemdCgroup, config v3), gVisor(`runsc`), HPA/PDB, ResourceQuota/LimitRange, etcd 스냅샷·Velero |
| **Networking & Service Mesh** | Cilium eBPF CNI (kube-proxy 완전 대체), Hubble L3/L4/L7 플로우 관측, Istio (STRICT mTLS, Canary 80/20, Circuit Breaker) |
| **DevSecOps & IAM** | **HashiCorp Vault (Agent Injector)**, **Trivy Operator (VulnerabilityReport/CIS)**, OPA Gatekeeper, Kyverno, Falco, CiliumNetworkPolicy Zero-Trust, Sealed Secrets, **Keycloak (OIDC/SSO)**, **OpenSSL 자체 CA** |
| **WEB/WAS Middleware & APM** | **Nginx 1.24 (SSL Termination · Round Robin · Failover)**, **Apache Tomcat 10 (2대 이중화)**, **Scouter APM (`-javaagent` · XLog · TPS · JVM Heap/GC)**, Spring Boot 3.x (Actuator/HikariCP), MySQL 8.0, Docker Compose |
| **Observability & Load Test** | Prometheus, Grafana, Loki, AlertManager (8개 규칙), Node/Nginx Exporter, k6 (16개 부하 시나리오), stress-ng |
| **CI/CD & Full-Stack SRE** | Jenkins (K8s 동적 에이전트 · 7단계 CI), ArgoCD (Auto-Sync · Self-Heal · Prune), Harbor 프라이빗 레지스트리, Helm v3, React 19, TypeScript, Express (SSH Pool + Cache-Aside `<10ms`) |

### 📬 Contact

- **GitHub**: [https://github.com/iamywl](https://github.com/iamywl)
- **Email**: `yoonwoodev@kakao.com`
- **Blog / LinkedIn**: *(링크 추가 자리)*

---

## 2. 3대 프로젝트 서머리 (Project Summary & 빠른 탐색)

### 📌 3대 핵심 프로젝트 통합 인덱스

| 프로젝트 | 핵심 역할 & 문제 해결 | 규모 / 검증 실적 | GitHub & 상세 바로가기 |
|---|---|---|---|
| **① `IaC_apple_sillicon`** | Mac 1대에서 6개 K8s 클러스터·14대 VM을 17단계로 원클릭 구축 + 풀스택 SRE 대시보드(`<10ms`) | 36 Bash · 13 `.tf` · 71 YAML · 40 TS/React · 144 커밋 · 791 실측 캡처 | [GitHub](https://github.com/iamywl/IaC_apple_sillicon) · [아키텍처](#3-아키텍처-설계--왜-이런-구조를-선택했는가-adr-8선) · [시나리오](#5-시나리오별-동작-흐름-project-1-iac-6대-도해) |
| **② `devsecops`** | ①이 구축한 4클러스터(10 VM) 위에 Terraform·Ansible·Vault·Trivy Operator·Gatekeeper·Kustomize 보안 레이어 통합 | 4클러스터 13종 컴포넌트 · 3대 Gatekeeper 정책 · 4편 핸즈온 블로그 | [GitHub](https://github.com/iamywl/devsecops) · [상세 도해](#6-project-2-devsecops-homelab-platform-상세-도해) |
| **③ `Middleware_Hello`** | Docker Compose 한 줄로 Nginx SSL/RR → Tomcat×2 → MySQL + Scouter APM + Keycloak SSO + Prometheus/Grafana 기동 | 10개 컨테이너 · 9개 운영 스크립트 · **26/26 테스트 PASS** · 10대 장애 대응 | [GitHub](https://github.com/iamywl/Middleware_Hello) · [상세 도해](#7-project-3-linux-webwas-middleware--scouter-apm-상세-도해) |

### 🔗 모듈별 빠른 탐색 (Quick Jump)

| 모듈 | 핵심 내용 | 실제 코드 / 문서 링크 | 상세 섹션 |
|---|---|---|---|
| **① 멀티클러스터 IaC 파이프라인** | [`clusters.json`](../config/clusters.json) SSoT · 17단계 구축 · [Terraform](../terraform/) · [골든 이미지](../scripts/build-golden-image.sh) | [`scripts/install.sh`](../scripts/install.sh) | [시나리오 A](#시나리오-a-zero-to-cluster-원클릭-프로비저닝) |
| **② Zero-Trust 네트워크 & Istio 메시** | [Cilium eBPF](../manifests/cilium-values.yaml) · [L7 정책 10종](../manifests/network-policies/) · [Istio mTLS/카나리/CB](../manifests/istio/) | [`manifests/istio/`](../manifests/istio/) | [시나리오 C](#시나리오-c-l7-zero-trust--istio-mtls--카나리--서킷브레이커) · [트러블슈팅 #2,#3](#2-cilium-kube-proxy-대체-시-부트스트랩-순환의존성-bug-004-critical) |
| **③ 풀스택 SRE 운영 대시보드** | [SSH Pool + 백그라운드 수집](../dashboard/server/) · k6 16시나리오 · [React 6페이지](../dashboard/src/pages/) | [`dashboard/`](../dashboard/) | [시나리오 D](#시나리오-d-k6-부하-주입--hpa-연쇄-오토스케일링--성능-분석) · [F](#시나리오-f-sre-대시보드-실시간-관측-cache-aside) · [트러블슈팅 #7](#7-sre-대시보드-esm-빌드--recharts-타입-불일치--zero-trust-테스트-충돌) |
| **④ DevSecOps 통합 보안 레이어** | macOS↔VM 실행환경 분리 · 13컴포넌트 매트릭스 · Vault · Trivy Operator · Gatekeeper | [`iamywl/devsecops`](https://github.com/iamywl/devsecops) | [Section 6. DevSecOps 도해](#6-project-2-devsecops-homelab-platform-상세-도해) |
| **⑤ WEB/WAS 미들웨어 & Scouter APM** | Nginx SSL/RR · Tomcat 10 이중화 · Scouter Java Agent · Keycloak OIDC · 26/26 PASS | [`iamywl/Middleware_Hello`](https://github.com/iamywl/Middleware_Hello) | [Section 7. Middleware 도해](#7-project-3-linux-webwas-middleware--scouter-apm-상세-도해) · [트러블슈팅 #8~#10](#8-was-1대-다운--nginx-자동-페일오버-middleware_hello) |
| **⑥ Day-2 복구 & CNCF 5종 실측 랩** | [`fix-cluster-ip-drift.sh`](../scripts/fix-cluster-ip-drift.sh) · [`k8scert/`](../k8scert/README.md)(110문서·791캡처) | [`certification/`](../certification/README.md) | [시나리오 B](#시나리오-b-vm-재부팅-후-dhcp-ip-drift-자동-복구) · [트러블슈팅 #1,#5,#6](#1-tart-vm-재부팅-시-dhcp-ip-drift로-인한-클러스터-4중-붕괴) |

### 🔍 포트폴리오 핵심 질문 4가지에 대한 답

1. **가장 큰 규모의 프로젝트는 무엇인가?**
   - **`IaC_apple_sillicon` + `devsecops` 통합 플랫폼**입니다. 물리 호스트 위의 VM 14대(6개 K8s 클러스터) 부트스트래핑부터 eBPF CNI, Istio 메시, Terraform/Ansible/Kustomize 기반 DevSecOps(Vault·Trivy Operator·Gatekeeper), 풀스택 SRE 대시보드, CNCF 5종 791장 실측 검증까지 인프라 전 계층을 코드로 연결했습니다.
2. **어떤 것을 주로 연구하였던 사람인가?**
   - **"재현 가능한 인프라 자동화, 커널·네트워크 관측성, 그리고 서비스 안정성(HA/APM/Zero-Trust)"**을 집중 연구했습니다.
   - K8s 레벨에서는 `kubeadm`·eBPF(Cilium/Hubble)·HPA 정량 튜닝·SecOps(Falco/gVisor/Vault/Trivy)를, OS/미들웨어 레벨에서는 Nginx-Tomcat 이중화·Scouter APM(XLog/GC/커넥션 풀)·OIDC/TLS 핸드셰이크를 실측으로 파고들었습니다.
3. **기술 스택을 사용하게 된 동기는?**
   - 클라우드 콘솔 클릭이나 단일 Minikube 학습에서 벗어나, **실제 기업 IDC/Cloud의 망분리 멀티클러스터와 3-Tier WEB/WAS 운영 장애(OOM, 커넥션 풀 고갈, WAS 다운, IP Drift)**를 비용 0원의 로컬 환경에서 그대로 재현하고 자동화하기 위해 프로덕션 표준 오픈소스를 선택했습니다.
4. **배웠던 핵심 설계 원칙은?**
   - **관제와 비즈니스의 분리**: 모니터링(`platform`)은 장애 대상(`dev/prod`)과 물리적으로 분리해야 합니다.
   - **수집과 조회의 분리**: 백그라운드 수집 + Cache-Aside로 `< 10ms` 응답 및 부분 장애 격리를 달성했습니다.
   - **실행 환경(Control Plane vs Runtime)의 분리**: `devsecops`에서 `kubectl`/`terraform`/`ansible`/`trivy`는 macOS 호스트에서 원격 API로 실행하고, VM 내부에는 오직 K8s 런타임만 두어 책임 경계를 명확히 했습니다.

---

## 3. 아키텍처 설계 & 왜 이런 구조를 선택했는가 (ADR 8선)

### 🏗 Project ① 전체 멀티클러스터 아키텍처

```mermaid
flowchart TB
    subgraph HOST["Apple Silicon MacBook Pro (M4 Max · 16 Core · 128GB RAM)"]
        subgraph TART["Tart VM Layer (Apple Hypervisor.framework · ARM64 Native · softnet)"]
            subgraph PLATFORM["platform (관제 · 3 VM · 7C/24G · 10.10.0.0/16)"]
                PM["platform-master\nControl Plane"]
                PW1["platform-worker1\nPrometheus · Grafana\nLoki · AlertManager"]
                PW2["platform-worker2\nJenkins · ArgoCD\nHarbor · Velero · Vault"]
            end
            subgraph DEV["dev (개발/실험 · 2 VM · 4C/12G · 10.20.0.0/16)"]
                DM["dev-master\nControl Plane"]
                DW1["dev-worker1\nIstio · Cilium L7 · HPA/PDB\nTrivy Operator · 6 Demo Apps"]
            end
            subgraph STG["staging (사전검증 · 2 VM · 4C/12G · 10.30.0.0/16)"]
                SM["staging-master"]
                SW1["staging-worker1\nmetrics-server · Quota"]
            end
            subgraph PROD["prod (운영 HA · 3 VM · 6C/20G · 10.40.0.0/16)"]
                PRM["prod-master"]
                PRW1["prod-worker1"]
                PRW2["prod-worker2 (이중화 · Gatekeeper · Harbor · Velero)"]
            end
            subgraph LABS["보안/자격증 확장 (4 VM · 8C/24G)"]
                CKS["cks (10.50.0.0/16)\nKyverno · gVisor · Trivy"]
                SECLAB["seclab (10.60.0.0/16)\nFalco · Istio STRICT"]
            end
        end

        subgraph CTRL["Host Control & Automation Layer"]
            IAC["IaC Layer\nclusters.json (SSoT)\nBash 17-Phase + Terraform + Ansible"]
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
| **ADR-2** | **4+2 멀티클러스터 분리** | 단일 클러스터 + Namespace 분리 | Namespace는 장애·리소스·컨트롤플레인 격리가 불완전. 관제(`platform`)와 서비스(`dev/staging/prod`) 및 보안(`cks/seclab`)을 물리 VM 단위로 완전 분리 |
| **ADR-3** | **kubeadm 부트스트래핑** | k3s, kind, minikube | 내부 동작(swap off, `br_netfilter`, containerd, PKI 인증서, Static Pod)을 숨기지 않고 직접 제어. `--skip-phases=addon/kube-proxy` 지원 |
| **ADR-4** | **Bash + Terraform + Ansible 계층화** | 단일 도구만 사용 | `IaC_apple_sillicon`에서는 Bash(디버깅·Day-2 복구) + Terraform(VM/클러스터 체인), `devsecops`에서는 Terraform K8s 멀티프로바이더 + Ansible(`--tags`)로 보안 리소스·도구 배포를 분리 |
| **ADR-5** | **Cilium eBPF (kube-proxy 대체)** | kube-proxy(iptables) + Flannel/Calico | iptables의 `O(n)` 규칙 탐색을 eBPF 해시맵 `O(1)`로 대체 + L7 HTTP 메소드 필터링 + Hubble 네트워크 관측성을 단일 컴포넌트로 통합 |
| **ADR-6** | **softnet 네트워킹** | NAT(VM간 불가), Bridged(macOS Wi-Fi 미지원) | 워커 노드의 `kubeadm join`을 위해 VM↔VM L3 직접 통신이 필수. softnet DHCP의 IP 변동 단점은 `fix-cluster-ip-drift.sh`로 극복 |
| **ADR-7** | **Golden Image 패턴** | 매번 10대 VM에 개별 APT/이미지 설치 | OS 설정·containerd·kubeadm·컨테이너 이미지를 사전 베이킹(`k8s-golden`)해 설치 시간을 **45~60분 → 15~20분(약 67% 단축)** |
| **ADR-8** | **백그라운드 수집 + Cache-Aside** | 요청 시 실시간 SSH/kubectl 조회 | 실시간 조회 시 10~30초 지연 및 1대 장애 시 전체 실패 → 4개 비동기 수집 루프(5~30초) + `Promise.allSettled` + 인메모리 캐시로 **`< 10ms` 응답 및 부분 장애 격리** |

---

## 4. 기술 스택별 역할 & 더 좋은 스택을 쓰지 못한 이유

### 🧩 계층별 기술 스택과 역할 (Top-Down)

| 계층 | 기술 스택 | 3대 프로젝트 내 정확한 역할 | 관련 경로 / 저장소 |
|------|-----------|-----------------------------|--------------------|
| **L7. SRE UI & 부하테스트** | React 19, TypeScript, Express, Recharts, k6, stress-ng | 6개 운영 페이지, 16개 k6 시나리오 실행·p95/p99 분석 + `devsecops` 클러스터 상태 대시보드 | `dashboard/` · `devsecops/dashboard/` |
| **L6. CI/CD & GitOps** | Jenkins, ArgoCD, Harbor, Helm v3, **Kustomize** | 7단계 CI(Lint→Test→Trivy Scan→Build→Harbor→ArgoCD Sync), Kustomize `overlays/{dev,staging,prod}`(replicas 1/2/3) | `manifests/` · `devsecops/kubernetes/` |
| **L5. Observability & APM** | Prometheus, Grafana, Loki, AlertManager, Hubble, **Scouter APM**, Node/Nginx Exporter | 클러스터 메트릭/로그/eBPF 트래픽 관측 + WAS 레벨 `-javaagent` TPS·XLog·JVM Heap/GC 실시간 분석 | `manifests/` · `Middleware_Hello` |
| **L4. Security & Mesh** | Istio, Cilium L7, OPA Gatekeeper, Kyverno, Falco, **Trivy Operator**, **Vault**, Sealed Secrets, Keycloak, **OpenSSL CA** | STRICT mTLS, 카나리/서킷브레이커, Admission 정책, CVE 지속 감시, 동적 시크릿 주입, OIDC SSO, 자체 CA HTTPS | `manifests/` · `devsecops` · `Middleware_Hello` |
| **L3. Orchestration & M/W** | Kubernetes v1.31 (`kubeadm`), HPA/PDB, Velero, **Nginx 1.24**, **Tomcat 10 (×2)**, **MySQL 8.0**, Docker Compose | 6개 K8s 클러스터 오케스트레이션 + Docker 기반 3-Tier WEB/WAS 이중화(Round Robin/Failover) | `scripts/` · `Middleware_Hello` |
| **L2. CNI & Runtime** | Cilium eBPF, containerd 2.x, gVisor(`runsc`), Ubuntu ARM64 | kube-proxy 대체 고속 패킷 처리, OCI 런타임(SystemdCgroup), 샌드박스 커널 격리 | `manifests/cilium-values.yaml`, `scripts/lib/k8s.sh` |
| **L1. Virtualization & IaC** | Tart VM, Terraform, **Ansible**, Bash, `clusters.json` | 14대 VM 생명주기 관리, K8s 멀티프로바이더 IaC + Ansible Playbook 태그별 배포 | `terraform/`, `scripts/`, `devsecops/infrastructure/` |

### ⚖️ 더 좋은(또는 엔터프라이즈급) 기술 스택을 사용하지 못한 이유 & 현실적 트레이드오프

| 이상적/엔터프라이즈 대안 | 본 프로젝트의 선택 | 사용하지 못한 현실적 이유 & 얻은 트레이드오프 |
|--------------------------|-------------------|-----------------------------------------------|
| **AWS EKS / GKE / 멀티리전 클라우드** | 로컬 Apple Silicon + Tart VM + `kubeadm` | 6개 클러스터(14노드) + NAT GW + ALB 상시 가동 시 **월 수백만 원 과금** 발생. 로컬 128GB RAM으로 **비용 0원** 무제한 파괴/재구축 실험 및 Control Plane 내부 직접 체득 |
| **Jennifer APM (상용)** | **Scouter APM (오픈소스)** | Jennifer는 상용 유료 제품으로 사이드 프로젝트 적용 불가 → 제니퍼소프트 출신 개발자가 만든 동계열 Java Agent 기반 **Scouter**로 TPS·응답시간·XLog·JVM 힙/GC 모니터링을 동일하게 구현 |
| **Datadog / New Relic (SaaS APM)** | Prom + Grafana + Loki + Hubble + 자체 UI | 유료 SaaS 제약 → 오픈소스 통합 충돌(BUG-008) 해결 및 Cache-Aside 대시보드 직접 설계 |
| **MetalLB / Cloud LoadBalancer** | NodePort + softnet + `fix-cluster-ip-drift.sh` | macOS softnet L2 BGP/고정 IP 제약 → 재부팅 IP 변경 시 인증서·정적파드·CNI 자동 복구 스크립트 직접 구현 |
| **단일 IaC 도구 (Ansible 단독 등)** | **Bash + Terraform → Ansible 확장** | 초기 VM 부트스트래핑(`IaC_apple_sillicon`)은 동적 DHCP VM 제어에 유리한 Bash+Terraform으로 구축하고, 이후 K8s 위 보안 도구 배포(`devsecops`)에서는 **Terraform(K8s 리소스) + Ansible(Playbook/Tags)**로 역할을 확장·분리 |

---

## 5. 시나리오별 동작 흐름 (Project 1 IaC 6대 도해)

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

## 6. Project 2 DevSecOps Homelab Platform 상세 도해

> **저장소**: [https://github.com/iamywl/devsecops](https://github.com/iamywl/devsecops)
>
> `IaC_apple_sillicon`이 프로비저닝한 **4개 클러스터(10대 Tart VM)** 위에 **Terraform(멀티프로바이더) + Ansible(Playbook/Tags) + Kustomize(base/overlays)**를 이용해 엔터프라이즈 DevSecOps 보안 레이어를 구축·운영하는 프로젝트입니다.

### 🖥 실행 환경 분리 아키텍처 (macOS Host Control vs Tart VM Runtime)

```mermaid
flowchart LR
    subgraph MAC["macOS 호스트 (Control Plane CLI · M4 Max 128GB)"]
        TART["tart (VM 기동/IP 조회)"]
        TF["Terraform\n(dev/staging/prod kubeconfig로\nNS · Quota · RBAC · NetPol 생성)"]
        ANS["Ansible Playbook\n(--tags trivy | gatekeeper | vault\n원격 K8s/Helm 배포)"]
        TRV["Trivy CLI · Docker Build\n(--config / --image 로컬 스캔)"]
        KUB["kubectl / helm / npm run dev"]
    end

    subgraph VM["Tart VM 10대 (Ubuntu ARM64 · Kubernetes Runtime)"]
        P["platform (3 VM · 10.10/16)\nPrometheus · Grafana · Loki · AlertManager\nArgoCD · Jenkins · Vault"]
        D["dev (2 VM · 10.20/16)\nIstio · metrics-server/HPA · Trivy Operator\nKustomize dev (replicas=1)"]
        S["staging (2 VM · 10.30/16)\n배포 전 검증 · Kustomize (replicas=2)"]
        PR["prod (3 VM · 10.40/16)\nOPA Gatekeeper · Sealed Secrets · Trivy Operator\nVelero DR · Harbor · Kustomize (replicas=3)"]
    end

    TF -->|"kubeconfig API (No SSH)"| VM
    ANS -->|"helm/kubectl API (No SSH)"| VM
    TRV -->|"Harbor Push / ctr import"| PR
```

### 📊 4-클러스터 13종 컴포넌트 & 6대 DevSecOps 보안 레이어

| 컴포넌트 | `platform` | `dev` | `staging` | `prod` | DevSecOps 보안 계층 역할 |
|---|:---:|:---:|:---:|:---:|---|
| **Cilium eBPF + Hubble** | O | O | O | O | L3/L4/L7 Zero-Trust + 네트워크 플로우 관측 |
| **Prometheus + Grafana + Loki** | O | — | — | — | 메트릭·대시보드·중앙 로그 관측 |
| **AlertManager** | O | — | — | — | 장애 알림 규칙 라우팅 |
| **ArgoCD + Jenkins** | O | — | — | — | `Lint → Test → Trivy Scan → Build → Push to Harbor → ArgoCD Sync` |
| **HashiCorp Vault** | O | — | — | — | 동적 시크릿 중앙 관리 + Agent Injector |
| **Istio (서비스 메시)** | — | O | — | — | STRICT mTLS · 카나리 · 서킷브레이커 |
| **metrics-server + HPA** | — | O | — | — | CPU 기반 자동 스케일링 |
| **Trivy Operator** | — | O | — | O | 클러스터 내 `VulnerabilityReport`·CIS 벤치마크·RBAC 지속 감시 |
| **OPA Gatekeeper** | — | — | — | O | **3대 정책 강제**: `:latest` 태그 금지 · 필수 라벨 강제 · 특권 컨테이너 금지 |
| **Sealed Secrets** | — | — | — | O | GitOps 암호화 시크릿 저장 |
| **Velero (백업)** | — | — | — | O | 클러스터 리소스 백업 & DR 복구 |
| **Harbor (레지스트리)** | — | — | — | O | 사설 컨테이너 이미지 레지스트리 |

- **핸즈온 블로그 문서**: [001 프로젝트 킥오프](https://github.com/iamywl/devsecops/blob/main/blogs/001-project-kickoff.md) · [002 Terraform 실습](https://github.com/iamywl/devsecops/blob/main/blogs/002-terraform-hands-on.md) · [003 Kubernetes 실습](https://github.com/iamywl/devsecops/blob/main/blogs/003-kubernetes-hands-on.md) · [004 DevSecOps 실습](https://github.com/iamywl/devsecops/blob/main/blogs/004-devsecops-hands-on.md)

---

## 7. Project 3 Linux WEB/WAS Middleware & Scouter APM 상세 도해

> **저장소**: [https://github.com/iamywl/Middleware_Hello](https://github.com/iamywl/Middleware_Hello)
>
> **미들웨어(M/W) 기술엔지니어 직무 대비** 프로젝트로, `docker-compose up -d` 한 줄로 **Nginx(WEB) → Tomcat×2 이중화(WAS) → MySQL(DB) + Scouter APM + Keycloak SSO + OpenSSL 자체 CA HTTPS + Prometheus/Grafana** 10개 컨테이너 전체 환경을 구동합니다.

### 🏛 3-Tier WEB/WAS 이중화 & APM 관측 아키텍처

```mermaid
flowchart LR
    CLI["클라이언트 브라우저"] -->|"HTTPS :443\n(OpenSSL 자체 CA 체인)"| NGX["Nginx 1.24\nSSL Termination +\nRound Robin LB\n(/stub_status)"]
    NGX -->|"/api/* 분산"| T1["Apache Tomcat 10 #1\nSpring Boot 3.x\n+ Scouter -javaagent"]
    NGX -->|"/api/* 분산"| T2["Apache Tomcat 10 #2\nSpring Boot 3.x\n+ Scouter -javaagent"]
    T1 -->|"HikariCP"| DB[("MySQL 8.0\nVolume 영속화")]
    T2 -->|"HikariCP"| DB
    T1 -.->|"OIDC /secured/**"| KC["Keycloak 24.0\nmiddleware-realm SSO"]
    T2 -.->|"OIDC /secured/**"| KC
    T1 -.->|"TPS · XLog · Heap/GC"| SCO["Scouter Server :6100\n→ Scouter Client XLog"]
    T2 -.-> SCO
    NGX -.->|"Nginx Exporter"| PROM["Prometheus (15s) +\nNode Exporter → Grafana"]
```

### 🔍 Scouter APM vs Jennifer (상용) 비교 & 검증 실적

| 비교 항목 | Jennifer (상용) | Scouter (본 프로젝트) | 확보한 M/W 엔지니어 역량 |
|---|---|---|---|
| **개발 배경 / 라이선스** | 제니퍼소프트 (유료 상용) | 제니퍼소프트 출신 개발자(LG CNS) / 오픈소스 | 상용 APM과 동일한 구조의 오픈소스로 비용 제약 극복 |
| **연동 방식 / 핵심 지표** | `-javaagent` / TPS · 응답시간 · XLog · JVM Heap/GC · 스레드 | **완전 동일** (`-javaagent` 부착, 6100 포트 수집, XLog 차트) | **26/26 통합 테스트 항목 PASS** (`nginx -t`, Round Robin 분산, MySQL, Scouter, Grafana, OIDC SSO) + 운영 스크립트 9종(`health-check.sh`, `cert-renew.sh`, `log-analyzer.sh`, `load-test.sh` 등) |

- **심화 문서**: [아키텍처](https://github.com/iamywl/Middleware_Hello/blob/main/docs/architecture.md) · [Scouter APM 가이드](https://github.com/iamywl/Middleware_Hello/blob/main/docs/scouter-guide.md) · [성능 튜닝](https://github.com/iamywl/Middleware_Hello/blob/main/docs/performance-tuning.md) · [장애 대응 10선](https://github.com/iamywl/Middleware_Hello/blob/main/docs/incident-response.md) · [테스트 보고서(26/26 PASS)](https://github.com/iamywl/Middleware_Hello/blob/main/docs/test-report.md)

---

## 8. 실전 트러블슈팅 10선 (원인 분석 · 해결 · 재발 방지)

### [Part A] `IaC_apple_sillicon` (인프라 · 네트워크 · 런타임 7선)

#### 1. Tart VM 재부팅 시 DHCP IP Drift로 인한 클러스터 4중 붕괴
- **증상**: 재부팅 후 `kubectl` TLS 에러, CoreDNS 실패, Worker `NotReady`, Cilium Crash 동시 발생.
- **원인**: `boot.sh`가 `--service-cidr`를 누락해 SAN에 `10.97.0.1`이 빠졌고, Static Pod 메모리 유지 + Worker `kubelet.conf` + Cilium `KUBERNETES_SERVICE_HOST`가 옛 IP를 가리킴.
- **해결**: [`scripts/fix-cluster-ip-drift.sh`](../scripts/fix-cluster-ip-drift.sh)로 ① `openssl x509` SAN 검증·재생성 ② control-plane 정적 파드 재기동 ③ Worker `kubelet.conf` 갱신 ④ Cilium env 패치 4단계 자동화.

#### 2. Cilium kube-proxy 대체 시 부트스트랩 순환의존성 (BUG-004, Critical)
- **증상**: `--skip-phases=addon/kube-proxy` 후 Cilium 설치 시 `10.96.0.1:443` 타임아웃으로 CrashLoopBackOff.
- **원인**: ClusterIP를 라우팅할 Cilium 자신이 기동 시 ClusterIP로 API 서버에 접속하려는 순환의존성 발생.
- **해결**: Helm 설치 시 `--set k8sServiceHost=<MASTER_IP> --set k8sServicePort=6443` 명시로 ClusterIP 우회.

#### 3. Keycloak CrashLoopBackOff 3중 복합 장애 (2026-03-24)
- **증상**: `dev` 클러스터 Keycloak Pod 40회+ 재시작 (`Connection reset`).
- **원인**: 9단계 계층 격리 진단으로 ① Cilium Postgres Ingress만 열고 Keycloak TCP 5432 Egress 누락 ② Istio STRICT mTLS + Postgres DISABLE 충돌 ③ Keycloak 26.x Health Endpoint `8080 → 9000` 변경 동시 규명.
- **해결**: `allow-keycloak-egress.yaml` 추가 + `sidecar.istio.io/inject: "false"` + Probe `9000` 및 이미지 `26.1` 고정 → `1/1 Running (11.3s, HTTP 302)`.

#### 4. Grafana CrashLoopBackOff — Helm 차트 간 Datasource `isDefault` 충돌 (BUG-008)
- **증상**: `platform` Grafana 9시간 반복 크래시 (`Only one datasource per organization can be marked as default`).
- **원인**: `kube-prometheus-stack`과 `loki-stack`이 둘 다 `isDefault: true`를 프로비저닝.
- **해결**: Loki `isDefault: false` 패치 및 Helm values 명시 → `3/3 Running` 복구.

#### 5. 신규 CKS 클러스터 프로비저닝 중 DNS & GPG 키링 버그 (2026-06-15)
- **증상**: `prod-cdn.packages.k8s.io` 해석 실패 + 재실행 시 `NO_PUBKEY` 실패.
- **원인**: VM `systemd-resolved`가 CDN CNAME 거부 + `gpg --dearmor -o`가 이전 실패의 빈 파일 덮어쓰기를 거부(`2>/dev/null`이 에러 은폐).
- **해결**: [`scripts/lib/k8s.sh`](../scripts/lib/k8s.sh)에 `resolved.conf.d` 공개 DNS(8.8.8.8/1.1.1.1) 고정 + 키링 `rm -f` 선행 및 `2>/dev/null` 제거.

#### 6. gVisor(`runsc`)가 `containerd 2.x (config v3)`에서 미인식된 문제
- **증상**: `RuntimeClass: gvisor` Pod가 `no runtime for "runsc" is configured`로 멈춤.
- **원인**: containerd 2.2.1은 `version = 3`(`io.containerd.cri.v1.runtime`)을 쓰지만 `runsc install`이 구버전 v2 경로(`grpc.v1.cri`)에 등록.
- **해결**: `config.toml`에 `[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runsc]` v3 스탠자 직접 주입 후 정상 기동.

#### 7. SRE 대시보드 ESM 빌드 · `recharts` 타입 불일치 · Zero-Trust 테스트 충돌
- **해결**: ESM `__dirname` → `import.meta.url` 전환, `recharts` `Tooltip formatter` 타입 가드 수정(`built in 1.06s`), 테스트 Pod 라벨 예외 정책 및 셸 `_LIB_DIR` 스코핑 충돌 해결.

### [Part B] `Middleware_Hello` (WEB/WAS 운영 장애 대응 3선)

#### 8. WAS 1대 다운 → Nginx 자동 페일오버 (`Middleware_Hello`)
- **시나리오**: `mw-tomcat1` 중단 시 간헐적 502 후 `Nginx upstream` Round Robin이 자동 감지해 `mw-tomcat2`로 트래픽 전환, Scouter 인스턴스 소실 경보 확인 및 `max_fails`/`fail_timeout`·`health-check.sh` 자동화.

#### 9. WAS OOM(Out of Memory) 발생 & G1GC 튜닝
- **시나리오**: Scouter Active Service 급증 및 `java.lang.OutOfMemoryError` 발생 → `jcmd GC.heap_info` 및 `jmap` 힙 덤프 분석 후 `-Xms512m -Xmx1024m -XX:+UseG1GC -XX:MaxGCPauseMillis=200 -XX:+HeapDumpOnOutOfMemoryError` + Grafana Heap 80% 알림 적용.

#### 10. DB 커넥션 풀(HikariCP) 고갈 진단 및 복구
- **시나리오**: `Connection is not available` 및 Scouter Active Service 정체 → MySQL `Threads_connected`·`SHOW FULL PROCESSLIST`와 Spring Actuator `hikaricp.connections.active/pending` 교차 진단 후 장기 쿼리 `KILL` 및 풀 크기/타임아웃 튜닝.

---

## 9. 습득한 핵심 스킬 & 아키텍처 원칙 (배운 점)

| 5대 아키텍처 원칙 | 핵심 교훈 | 적용 프로젝트 |
|---|---|---|
| **① 관제 ↔ 비즈니스 분리** | 모니터링/CI-CD(`platform`)가 서비스(`dev/prod`)와 같으면 장애 시 관측 불가 | `IaC_apple_sillicon` · `devsecops` |
| **② 수집 ↔ 조회 분리** | 실시간 SSH(10~30초) 대신 백그라운드 수집 + Cache-Aside로 **`<10ms`** & 부분장애 격리 | `IaC_apple_sillicon` (SRE Dashboard) |
| **③ 호스트 제어 ↔ 런타임 분리** | `terraform`/`ansible`/`trivy`/`kubectl`은 호스트에서 API 호출, VM은 순수 런타임만 유지 | `devsecops` |
| **④ Ingress ↔ Egress 대칭** | Zero-Trust는 수신만 열어선 불완전. DNS(:53) 포함 Egress까지 양방향 화이트리스트 필수 | `IaC_apple_sillicon` (Keycloak 장애) |
| **⑤ 다중화 + APM/GC 가시성** | Nginx RR 페일오버, HikariCP/G1GC 튜닝, `-javaagent` XLog 분석으로 WAS 병목 즉시 특정 | `Middleware_Hello` |

---

## 10. 실제 서비스 규모 확장 로드맵 (Scale-Up Architecture)

현재 구축한 **인프라(`IaC_apple_sillicon`) + 보안(`devsecops`) + 미들웨어/APM(`Middleware_Hello`)** 3대 자산을 하나로 합쳐, **실제 트래픽과 비즈니스 로직을 처리하는 대규모 서비스**로 확장하기 위한 4단계 로드맵입니다.

```mermaid
flowchart LR
    CF["Cloudflare Tunnel\n(외부 라이브 데모 URL)"] --> EDGE["Nginx Ingress / Istio GW\n(Rate Limit · WAF · TLS)"]
    EDGE -->|"Read 경로 (CQRS)"| READ["검색/조회 API\nRedis Cache-Aside\n+ Read Replica / OpenSearch"]
    EDGE -->|"Write 경로 (CQRS)"| WRITE["주문/예약 API\nRedisson 분산 락\n+ 멱등성 키 검증"]
    WRITE -->|"비동기 이벤트"| MQ["RabbitMQ Quorum / Kafka\n+ Dead Letter Queue(DLQ)"]
    MQ --> WORKER["결제/알림 Worker\n(HPA 오토스케일링)"]
    WRITE --> DB[("CloudNativePG\nPrimary ⇄ Standby HA\n자동 Failover")]
    READ -.-> DB
    ALL["전 구간 OpenTelemetry\n→ Tempo/Jaeger + Scouter\n+ Chaos Mesh 장애주입"] -.-> EDGE
```

| 단계 | 목표 | 구체적 구현 방안 (Action Plan) | 기대 효과 (포트폴리오 임팩트) |
|---|---|---|---|
| **Phase 1** | **실전 MSA 서비스 전환 (CQRS & 동시성 제어)** | `Middleware_Hello`의 Spring Boot를 K8s(`dev/prod`)로 이관해 **선착순 티켓팅 또는 이커머스 주문/결제 MSA** 구축.<br>• **검색/조회(Read)**와 **생성/주문(Write)** 서비스 물리 분리<br>• Write 경로에 **Redisson 분산 락** + **RabbitMQ/Kafka 비동기 이벤트 & DLQ** 적용 | "검색과 생성이 분리되어야 한다", "동시성/트래픽 스파이크 제어"를 실제 코드+부하테스트(k6)로 증명 |
| **Phase 2** | **데이터·메시징 계층 HA 고도화** | 현재 단일 Pod인 Postgres/Redis/RabbitMQ를 **CloudNativePG(Primary-Standby 자동 Failover)**, **Redis Sentinel**, **RabbitMQ Quorum Queue**로 전환 | DB/브로커 노드 1대 강제 종료 시에도 **무중단 Failover** 실측 가능 |
| **Phase 3** | **분산 추적(OTel) & Chaos Engineering** | Spring Boot + Envoy + Scouter에 **OpenTelemetry → Grafana Tempo** 연동해 E2E Trace ID 추적. **Chaos Mesh**로 Pod Kill·패킷 지연·DB Failover 주입 후 **MTTR(평균 복구 시간) 정량 측정** | "장애를 일부러 내고 몇 초 만에 복구되는지 숫자로 증명하는 SRE" 어필 |
| **Phase 4** | **무중단 자동 롤백 & 퍼블릭 데모** | **Argo Rollouts**(Prometheus 에러율 기반 Canary 자동 중단/롤백) + **Cilium ClusterMesh**(`dev`↔`prod` 연동) + **Cloudflare Tunnel**로 외부 접속 가능한 라이브 데모 URL 오픈 | 이력서/면접 현장에서 면접관이 직접 URL에 접속해 실시간 트래픽·Grafana·ArgoCD 확인 가능 |

---

## 11. 이직 · 싸피(SSAFY) 취업박람회 자소서 & 면접 STAR 카드

| 자소서 주제 | S / T (상황·과제) | A (행동) | R (정량적 결과) |
|---|---|---|---|
| **① 대규모 인프라 자동화 & 생산성 개선** | 4~6개 K8s 클러스터(10~14 VM) 수동 구축 시 1~2시간 소요 및 잦은 휴먼 에러 | `clusters.json` SSoT + 17단계 Bash/Terraform + Golden Image(`k8s-golden`) + Ansible 보안 배포 자동화 | 구축 시간 **45~60분 → 15~20분(67% 단축)**, 32+ 스크립트 검증 100% 통과 |
| **② 복합 장애 근본 원인 규명 (트러블슈팅)** | `dev` Keycloak 40회+ CrashLoop 및 WAS OOM/DB 커넥션 고갈 등 복합 장애 발생 | 9단계 계층 격리 진단(DNS→DB→Sidecar→Policy→Probe) 및 Scouter XLog/`jmap`/HikariCP 교차 분석 | Keycloak `1/1 Running (11.3s)` 복구 + M/W **26/26 테스트 PASS** |
| **③ 가용성 & Day-2 운영 자동화** | Tart VM 재부팅 시 DHCP IP 변경으로 클러스터 4중 붕괴, WAS 1대 다운 시 502 위험 | `fix-cluster-ip-drift.sh`(SAN·정적파드·kubelet·Cilium) + Nginx RR 페일오버 + PDB 가용성 보장 | 재부팅 후 수동 재설치 없이 **수 분 내 무손실 자동 복구** 달성 |
| **④ 시스템 성능 최적화 & 관측성** | 10 VM 실시간 SSH 시 API 10~30초 지연 및 부분 장애 전파 우려 | SSH Connection Pool + 4개 백그라운드 수집기 + Cache-Aside + `Promise.allSettled` 적용 | 대시보드 API 응답 **`< 10ms` 단축**, 16개 k6 시나리오로 HPA 연쇄 확장 검증 |

---

> 🔗 **참고 내부 문서**: [전체 README](../README.md) · [아키텍처 결정(ADR)](../docs/analysis/02-architecture-decisions.md) · [직무 매핑](../docs/portfolio-job-mapping.md) · [버그 리포트 인덱스](../docs/bug-reports/README.md) · [기능 테스트 보고서](../evaluation/test-report-20260324.md)
