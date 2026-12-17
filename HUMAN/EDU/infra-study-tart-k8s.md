# [Claude 작성] INFRA STUDY — Tart 멀티클러스터 K8s 정리

> 작성: Claude (Anthropic AI). 저장소 코드와 기존 문서를 읽고 정리함. 수치는 `config/`, `scripts/`, `manifests/`, `dashboard/` 코드에서 직접 확인함
> 처음 보는 개념은 Background 박스에 따로 풀어 둠

---

## 목차

- [#0 이 프로젝트는 뭐 했나](#0-이-프로젝트는-뭐-했나)
- [#1 인프라 개요](#1-인프라-개요)
- [#2 구축 과정 — 명령 한 줄이 하는 일](#2-구축-과정--명령-한-줄이-하는-일)
- [#3 dev 클러스터 안의 트래픽](#3-dev-클러스터-안의-트래픽)
- [#4 운영 — 재부팅, 백업, 관측](#4-운영--재부팅-백업-관측)
- [#5 고려한 점](#5-고려한-점)
- [#6 트러블슈팅](#6-트러블슈팅)
- [#7 아직 부족한 점](#7-아직-부족한-점)
- [부록 — 용어 한 줄 정리](#부록--용어-한-줄-정리)

---

## #0 이 프로젝트는 뭐 했나

- 한 줄 요약: Apple Silicon Mac 한 대에 VM 10대를 띄워 K8s 클러스터 4개(platform / dev / staging / prod)를 만들고, 스크립트 한 줄로 다시 찍어낼 수 있게 자동화함
- 한 일
  - 인프라 구축: Tart VM 생성 → kubeadm 클러스터 초기화 → Cilium, 모니터링, CI/CD, 서비스 메시까지 17단계 자동화
  - 운영 자동화: 재부팅 후 VM IP가 바뀌어도 클러스터를 다시 살리는 복구 스크립트
  - 테스트: k6로 부하를 넣고 HPA가 파드를 늘리는 과정을 직접 만든 대시보드로 관측
- 결과물: `./scripts/install.sh` 한 줄 → 클러스터 4개
  - 소요 시간은 스크립트에 적힌 예상치 기준 45~60분, 골든 이미지 사용 시 15~20분
- 현재 파악한 수준
  - 만드는 쪽(구축 자동화, 장애 복구 스크립트)은 꽤 됨
  - 그런데 지난주 DR 관점으로 다시 보면 빈 곳이 많음. 백업은 걸어만 뒀고 복원 훈련·RTO/RPO 측정은 없음
  - 코드를 다시 읽어 보니 "설정은 있는데 실제로는 안 이어진" 부분도 여럿 나옴 → [#7](#7-아직-부족한-점)

---

## #1 인프라 개요

### 전체 그림

```mermaid
flowchart TB
    subgraph HOST["호스트 macOS · M4 Max 16코어 · 128GB"]
        IAC["IaC<br/>clusters.json + Bash 17단계<br/>Terraform 모듈"]
        DASH["SRE 대시보드<br/>React + Express"]
    end
    subgraph TART["Tart VM 10대 · Ubuntu ARM64"]
        subgraph P["platform 3대"]
            P0["master"]
            PW["worker 2대<br/>관측: Prometheus·Grafana·Loki·AlertManager<br/>배포: Jenkins·ArgoCD·Harbor·Velero"]
        end
        subgraph D["dev 2대"]
            D0["master"]
            DW["worker 1대<br/>데모 앱 6종 · Istio · NetPol · HPA"]
        end
        subgraph S["staging 2대"]
            S0["master"]
            SW["worker 1대"]
        end
        subgraph PR["prod 3대"]
            PR0["master"]
            PRW["worker 2대"]
        end
    end
    IAC -->|VM 생성 · SSH 설정| P0
    DASH -->|SSH · kubectl 수집| D0
    PW -.->|계획: 메트릭·로그 수집 · 미구현| DW
    PW -.->|계획: GitOps 배포 · 미구현| DW
```

- 점선은 설계 의도만 있고 아직 연결 안 된 부분
  - platform의 Prometheus는 지금 platform 자기 자신만 수집함
  - ArgoCD 앱은 `dev-cluster`를 대상으로 적어 뒀지만, ArgoCD에 dev 클러스터를 등록하는 단계가 없음
- platform 워커 2대에 어떤 앱이 올라갈지는 스케줄러가 정함 (nodeSelector 없음)

### 클러스터별 역할과 자원

| 클러스터 | 노드 | vCPU / RAM | Pod CIDR | Service CIDR | 하는 일 |
|---|---|---|---|---|---|
| platform | master + worker 2 | 7C / 24GB | 10.10.0.0/16 | 10.96.0.0/16 | 관제·CI/CD·레지스트리·백업 |
| dev | master + worker 1 | 4C / 12GB | 10.20.0.0/16 | 10.97.0.0/16 | 데모 앱, 네트워크 정책, Istio, HPA 실험 |
| staging | master + worker 1 | 4C / 12GB | 10.30.0.0/16 | 10.98.0.0/16 | metrics-server, 쿼터만 있음 |
| prod | master + worker 2 | 6C / 20GB | 10.40.0.0/16 | 10.99.0.0/16 | 워커 2대 구성, 쿼터만 있음 |
| 합계 | VM 10대 | 21C / 68GB | | | |

- 모든 설정의 출발점은 `config/clusters.json` 하나 (Single Source of Truth)
  - 노드 이름, CPU/RAM, CIDR을 여기서만 바꾸면 스크립트가 따라감
- Pod CIDR는 파드가 받는 IP 대역, Service CIDR는 Service(가상 IP)가 받는 대역
  - 클러스터마다 다르게 준 이유: 나중에 클러스터끼리 연결할 때 IP가 겹치면 라우팅이 안 됨

### 계층별 기술 스택

| 계층 | 구성 요소 |
|---|---|
| 사용자 도구 | SRE 대시보드(React·Express), k6 부하 테스트 |
| 배포 | Jenkins(CI), ArgoCD(CD), Harbor(이미지 저장소) |
| 관측 | Prometheus, Grafana, Loki, AlertManager, Hubble |
| 보안·메시 | CiliumNetworkPolicy, Istio, OPA Gatekeeper, RBAC |
| 오케스트레이션 | Kubernetes v1.31(kubeadm), HPA, PDB, ResourceQuota |
| 네트워크·런타임 | Cilium(eBPF, kube-proxy 대체), containerd |
| 가상화 | Tart VM × 10 |

> **Background: Tart**
> - macOS 내장 가상화 기능(Virtualization.framework)을 CLI로 다루는 도구. `tart clone`, `tart run`, `tart ip`처럼 명령 하나로 VM을 다룸
> - ARM64 리눅스를 하드웨어 가상화로 그대로 돌림. Apple Silicon에서 x86 리눅스를 QEMU로 에뮬레이션하는 방식보다 훨씬 빠름
> - 단점: VM IP를 DHCP로 받아서 재부팅하면 IP가 바뀔 수 있음 → [#4](#4-운영--재부팅-백업-관측)의 가장 큰 숙제
> - Docker Desktop이나 kind 대신 VM을 쓴 이유: 컨테이너로 노드를 흉내 내면 swap, 커널 모듈, 노드 장애 같은 실제 서버 문제를 겪어 볼 수 없음

> **Background: 클러스터를 왜 나누나 (Namespace로는 안 되나?)**
> - Namespace는 이름표 수준의 분리. API 서버와 etcd는 하나를 같이 씀
> - dev에서 누가 API 서버를 과부하시키면 같은 클러스터의 다른 Namespace도 같이 느려짐
> - 모니터링이 감시 대상과 같은 클러스터에 있으면 클러스터가 죽을 때 모니터링도 같이 죽음 → 관제용 클러스터를 따로 둔 이유
> - Dev / Staging / Prod 구분 자체는 지난주 정리 참고

---

## #2 구축 과정 — 명령 한 줄이 하는 일

### 17단계 파이프라인

```mermaid
flowchart LR
    J["clusters.json"] --> P1["01 VM 10대 복제<br/>기동 후 IP 대기"]
    P1 --> G{"골든 이미지?"}
    G -->|아니오| P24["02~04<br/>노드 준비·containerd<br/>kubeadm 설치"]
    G -->|예| SKIP["02~04 건너뜀"]
    P24 --> P5["05 kubeadm init 4회<br/>worker 6대 join"]
    SKIP --> P5
    P5 --> P6["06 Cilium<br/>+ Hubble"]
    P6 --> P79["07~09<br/>모니터링·CI/CD·알림"]
    P79 --> P1012["10~12<br/>NetPol·HPA·Istio"]
    P1012 --> P1317["13~17<br/>시크릿·정책·백업<br/>쿼터·Harbor"]
```

| 단계 | 하는 일 | 대상 |
|---|---|---|
| 01 | `tart clone`으로 VM 10대 복제·자원 설정 → 기동 후 `tart ip`를 3초 간격 최대 60번 물어 IP 확보 | 호스트 |
| 02~04 | swap off, 커널 모듈·sysctl, containerd(`SystemdCgroup`), kubeadm·kubelet·kubectl v1.31 | 전체 노드 |
| 05 | master에서 `kubeadm init`(kube-proxy 생략) → join 명령을 worker에 전달 → kubeconfig를 호스트로 복사 | 클러스터별 |
| 06 | Cilium + Hubble | 전체 클러스터 |
| 07~09 | Prometheus·Grafana·Loki, Jenkins·ArgoCD, 알림 규칙 8개 | platform |
| 10 | 기본 전부 차단 + 허용 정책 10개 (Istio용 1개는 12단계에서 추가) | dev |
| 11 | metrics-server, 데모 앱, HPA 5개, PDB 6개 | dev (staging은 metrics-server만) |
| 12 | Istio: 사이드카 주입, STRICT mTLS, 카나리 80/20, 서킷 브레이커 | dev |
| 13 | Sealed Secrets 컨트롤러 | platform |
| 14 | RBAC(전체), Gatekeeper 제약 4개(차단 1, 경고 3) | dev |
| 15 | Velero, master별 etcd 스냅샷 cron | platform / 전체 master |
| 16 | ResourceQuota + LimitRange | dev, staging, prod |
| 17 | Harbor 프라이빗 레지스트리 | platform |

> **Background: 노드 준비(02~04)에서 하는 일**
> - swap off: kubelet은 기본 설정(`failSwapOn=true`)에서 swap이 켜져 있으면 아예 안 뜸
>   - 이유: 메모리 limit과 "메모리 부족하면 파드 내쫓기(eviction)" 판단이 swap 때문에 틀어짐
>   - 1.28부터 swap 지원(NodeSwap)이 있긴 하지만 따로 켜야 함
> - 커널 모듈·sysctl: `ip_forward`는 노드가 파드 패킷을 중계하려면 꼭 필요
>   - `br_netfilter`는 kube-proxy(iptables) 방식에서 필요한 설정임
>   - 이 프로젝트는 Cilium이 kube-proxy를 대신해서 엄밀히는 안 써도 되지만, kubeadm 사전 점검 항목이라 표준대로 켜 둠
> - SystemdCgroup: kubelet과 containerd가 cgroup(자원 제한 장치)을 같은 방식으로 관리해야 함. 서로 다르면 자원 사용량을 다르게 보고 노드가 불안정해짐

> **Background: kubeadm init이 만드는 것**
> - PKI 인증서: `/etc/kubernetes/pki/`에 CA와 API 서버 인증서를 만듦
>   - API 서버 인증서에는 "이 주소로 접속하면 나 맞음" 목록(SAN)이 들어감
>   - IP가 바뀌면 클라이언트가 인증서 검증에 실패해서 접속을 끊음 → [#6](#6-트러블슈팅) 1번
>   - 인증서 유효기간은 1년(CA는 10년). `kubeadm certs renew`로 갱신
> - Static Pod: API 서버, etcd, 스케줄러, 컨트롤러 매니저는 kubelet이 `/etc/kubernetes/manifests/`의 YAML을 직접 읽어 띄움. API 서버가 뜨기 전에도 떠야 하기 때문
> - join은 양방향 확인
>   - worker → 클러스터: bootstrap 토큰(기본 24시간)으로 "멤버 맞음"을 증명하고 자기 인증서를 받음
>   - 클러스터 → worker: `--discovery-token-ca-cert-hash`로 worker가 "진짜 우리 master 맞나"를 확인

> **Background: 골든 이미지**
> - 매번 VM 10대에 apt로 패키지를 까는 대신, 다 깔아 둔 VM 이미지(`k8s-golden`)를 한 번 만들어 두고 복제함
> - Cilium·K8s 컨테이너 이미지도 미리 받아 둠
> - 트레이드오프: 이미지 안 버전이 고정됨. 보안 패치가 나오면 다시 구워야 함
> - 주의: Helm 설치에는 버전을 안 정해 둬서, 실제 설치되는 Cilium이 미리 받아 둔 1.16.5와 다를 수 있음

### Terraform은 왜 같이 있나

- 일부 과정을 Terraform 모듈 3개로도 돌릴 수 있음: `tart-vm → k8s-cluster → helm-releases` (01~08단계)
  - 11·12단계는 `terraform/main.tf`의 `null_resource`가 스크립트를 부름
  - 09·10·13~17단계는 Terraform에 없음 → `install.sh`로만 전체가 재현됨
- 다만 Tart용 공식 Terraform Provider가 없음
  - 그래서 VM·클러스터 단계(`tart-vm`, `k8s-cluster`)는 `null_resource` + `local-exec`로 Bash 스크립트를 부름
  - Helm 차트 설치(`helm-releases`)만 공식 Helm Provider의 `helm_release`를 씀
- 지난주 DR 프로젝트(Terraform + Ansible)와 비교
  - 여기선 Ansible 자리를 `scripts/lib/*.sh` 함수들이 대신함
  - 10대 규모라 직접 만들었지만 수십 대 이상이면 Ansible이 맞음

---

## #3 dev 클러스터 안의 트래픽

- dev에 데모 앱 3계층(웹 → API → DB·MQ)을 올리고, 그 위에 네트워크 정책·메시·스케일링을 겹겹이 얹음
- 표에 나오는 Istio, HPA, PDB 개념은 아래 Background에서 설명함
- 도해는 "정책 파일상 실제로 열린 길" 기준. 원래 의도와 다른 부분은 점선으로 표시

```mermaid
flowchart LR
    U["외부"] -->|NodePort 30080| N["nginx"]
    U -->|NodePort 30880| K["keycloak"]
    N -->|"L7: GET만 허용"| H["httpbin<br/>v1 80% · v2 20%"]
    N -->|6379| R["redis"]
    K -->|5432| PG["postgres"]
    H -.->|"받는 쪽만 열림 · 차단됨"| PG
    H -.->|"받는 쪽만 열림 · 차단됨"| MQ["rabbitmq"]
    H -.->|"받는 쪽만 열림 · 차단됨"| K
```

- 점선 3개: postgres·rabbitmq·keycloak 쪽에 "httpbin한테서 오는 건 받음"(Ingress)은 열었음. 그런데 httpbin 쪽에 "거기로 나가도 됨"(Egress)이 없어서 기본 차단에 걸림
  - [#6](#6-트러블슈팅) 2번에서 Keycloak으로 겪은 것과 같은 실수가 httpbin에 그대로 남아 있음

| 겹 | 무엇으로 | 설정값 |
|---|---|---|
| 접근 제어 | CiliumNetworkPolicy | 전부 차단 후 도해의 실선 경로만 허용 |
| 암호화 | Istio PeerAuthentication | STRICT mTLS. 단 keycloak·postgres는 사이드카에서 빠져 있어 메시 밖(평문) |
| 카나리 | Istio VirtualService | httpbin v1 80% / v2 20%, `x-canary: true` 헤더가 있으면 v2로 고정 |
| 서킷 브레이커 | Istio DestinationRule | 5xx 3번 연속이면 그 파드를 30초부터 격리 |
| 오토스케일링 | HPA (CPU request 대비 50%) | nginx 3→10, httpbin 2→6, redis·postgres 1→4, rabbitmq 1→3 |
| drain 보호 | PDB | nginx 최소 2개, 나머지 최소 1개 |

- 실제로 확인이 필요한 조합 두 개 (코드만 봐서는 충돌 가능성이 큼)
  - NodePort + STRICT: 사이드카가 붙은 nginx에 클러스터 밖 평문 요청이 NodePort로 들어오면 STRICT에서 거부될 수 있음. istio-ingressgateway(NodePort)는 12단계에서 설치되지만 데모 진입은 nginx·keycloak NodePort로 우회함. 진입을 gateway로 일원화하는 것이 정석
  - Cilium L7 + mTLS: nginx → httpbin은 사이드카끼리 암호화됨. 그러면 Cilium은 HTTP 내용을 못 읽어서 "GET만 허용" 규칙이 안 먹거나 트래픽이 막힐 수 있음. 메시 안에서 L7 제어는 보통 Istio AuthorizationPolicy로 함

> **Background: kube-proxy와 Cilium (iptables vs eBPF)**
> - Service(ClusterIP)는 실제 서버가 아니라 "이 IP로 오면 뒤의 파드 중 하나로 보내라"는 규칙임
> - kube-proxy가 이 규칙을 만드는 방식은 여러 개
>   - iptables 모드: 규칙을 위에서부터 차례로 비교. Service가 수천 개가 되면 패킷 처리보다 규칙을 갱신하는 시간이 더 큰 병목
>   - IPVS 모드: 해시 테이블 기반이라 빠름
>   - nftables 모드: 1.31 기준 베타
> - Cilium은 eBPF(커널 안에서 돌리는 작은 프로그램)와 해시 맵으로 같은 일을 함
> - 그래서 `kubeadm init` 때 kube-proxy를 빼고(`--skip-phases=addon/kube-proxy`) Cilium이 그 역할을 맡음
> - 덤으로 Cilium은 L7(HTTP 메서드·경로) 정책을 걸 수 있고, Hubble로 "누가 어디로 보냈고 허용/차단됐는지"를 기록함

> **Background: Default Deny와 "막았는데 응답은 어떻게 오나?"** (지난주 인바운드 질문)
> - Default Deny: 명시적으로 허용한 것 외에는 다 막는 정책. Zero Trust의 기본
> - Cilium이나 클라우드 보안그룹 같은 방화벽은 상태 기반(stateful)이라 연결을 추적함(conntrack)
>   - 내가 먼저 보낸 요청의 응답은 이미 열린 연결의 일부라 자동 통과
>   - 막히는 건 새로 시작하는 연결뿐
>   - 참고로 AWS NACL처럼 상태를 안 보는(stateless) 방화벽은 응답 포트도 따로 열어야 함
> - 여기서 헷갈리기 쉬운 점: 내가 먼저 거는 연결은 내 쪽에서 보면 "새 연결"임
>   - 그래서 Egress 허용이 필요하고, 상대 쪽 Ingress만 열어서는 안 됨
>   - DNS(53번)도 Egress로 열어야 이름 조회가 됨
>   - 위 도해의 점선이 바로 이 경우

> **Background: 서비스 메시(Istio)**
> - 각 파드 옆에 Envoy 프록시(사이드카)를 붙여서, 앱 코드를 안 고치고 통신 기능을 덧붙이는 구조
> - mTLS: 클라이언트·서버가 서로 인증서를 확인. "같은 클러스터 안이니 믿는다"를 버리는 것
> - 카나리: 지난주 Canary와 같은 개념. 차이는 여기선 파드 개수와 상관없이 요청 단위 비율(80/20)로 나눈다는 점
> - 서킷 브레이커: 에러를 계속 내는 파드로는 잠시 트래픽을 끊어 장애가 번지는 걸 막음
>   - 이 설정은 Istio의 outlierDetection. 격리 시간은 격리될 때마다 30초 → 60초 → 90초처럼 늘어남

> **Background: HPA와 PDB**
> - HPA: 컨트롤러가 15초마다 metrics-server에서 CPU 사용량을 읽고 파드 수를 조절함
>   - 계산식: `필요 개수 = 올림(현재 개수 × 현재 사용률 / 목표 사용률)`
>   - 사용률은 limit이 아니라 CPU request 대비. request를 작게 잡으면 조금만 써도 확장됨
>   - 차이가 ±10% 안이면 무시함. 줄이기 전 관찰 시간은 기본 5분이지만, 이 프로젝트는 축소 120초·확장 30초로 줄여 둠
>   - 늘리는 것도 줄이는 것도 HPA가 하고, 바닥선은 `minReplicas`
> - PDB: drain(노드 점검) 같은 "자발적 중단" 때만 동시에 내려갈 수 있는 개수를 제한함
>   - HPA 축소나 롤링 업데이트에는 적용 안 됨
>   - 함정: 파드가 1개인데 "최소 1개 유지"면 drain이 영원히 못 끝남 → [#7](#7-아직-부족한-점)

---

## #4 운영 — 재부팅, 백업, 관측

### 재부팅 후 복구 (`boot.sh`)

```mermaid
flowchart LR
    A["Mac 재부팅"] --> B["01 VM 10대 기동"]
    B --> C["02 API 서버 대기<br/>인증서·etcd 설정 1차 복구"]
    C --> FIX
    subgraph FIX["2.5 fix-cluster-ip-drift.sh"]
        direction TB
        F1["① 인증서 SAN 재생성"] --> F2["② Static Pod 재기동"]
        F2 --> F3["③ worker kubelet.conf"]
        F3 --> F4["④ Cilium API 주소"]
    end
    FIX --> E["03 Cilium·모니터링<br/>·CI/CD 상태 확인"]
```

- 매번 돌려도 결과는 같은 상태로 수렴함
- 다만 "이상할 때만 고침"은 ①④뿐임
  - ② Static Pod 재기동, ③ kubelet 재시작, Cilium·CoreDNS 재시작은 매번 함
  - 그래서 부팅할 때마다 control plane과 CNI가 잠깐 끊김
- 덕분에 재부팅할 때마다 클러스터를 새로 까는 일은 없어짐

### 백업

| 대상 | 방법 | 주기 / 보관 | 실제 상태 |
|---|---|---|---|
| etcd | 각 master에서 `etcdctl snapshot save` cron | 매일 02시, 최근 5개 | etcdctl 설치 단계가 없어 성공 여부 미확인 |
| K8s 리소스 | Velero (platform에 설치) | 매일 03시 7일, 매시간 24시간 | 저장소(MinIO) 미배포로 백업 불가, 매시간 대상 `demo`는 dev에 있음 |

> **Background: etcd 백업 vs Velero 백업**
> - etcd 스냅샷: 클러스터 상태(K8s 오브젝트 전체)를 통째로 떠 둠
>   - 복원하면 클러스터 전체가 그 시점으로 돌아감. 일부만 골라 복원하기는 어려움
>   - PV 안의 데이터와 인증서(`/etc/kubernetes/pki`)는 안 들어감 → 따로 백업해야 함
> - Velero: K8s API로 리소스(YAML)와 볼륨을 S3 호환 저장소에 저장
>   - 네임스페이스 단위로 골라 복원하거나 다른 클러스터로 옮길 수 있음
>   - 볼륨까지 백업하려면 CSI 스냅샷이나 파일 단위 백업을 따로 켜야 함
>   - 단, Velero는 자기가 설치된 클러스터만 백업함
> - 지난주 비유로 하면 etcd 스냅샷은 전체 백업, Velero는 필요한 테이블만 덤프에 가까움

### 관측 — 직접 만든 SRE 대시보드

```mermaid
flowchart LR
    VM["VM 10대"] -->|SSH 연결 재사용| NL["노드 루프 5초"]
    K8S["클러스터 4개"] -->|kubectl| SL["스케일링 5초<br/>트래픽 10초<br/>서비스 30초"]
    NL --> C["메모리 캐시"]
    SL --> C
    C --> API["REST API 11개"]
    API --> UI["React 6페이지"]
```

- 문제: 화면을 열 때마다 VM 10대에 SSH로 물어보면 응답이 느리고, VM 하나만 죽어도 화면 전체가 실패함
- 해결: 수집과 조회를 분리
  - 뒤에서 수집 루프가 주기적으로 모아 캐시에 넣어 둠
  - API는 캐시만 읽고 바로 응답
  - `Promise.allSettled`로 돌려서 VM 하나가 실패해도 나머지 결과는 살림
- 페이지: Overview / ClusterDetail / Testing(k6·stress 실행) / Traffic(Hubble 흐름) / Scaling(HPA 변화) / LoadAnalysis(p95·p99)
- 한계
  - 트래픽 화면은 Cilium 파드 하나에서 `hubble observe --last 200`을 실행한 결과임. 즉 노드 1대의 최근 200건 샘플
  - 수집 주기(5초)보다 SSH 타임아웃(8초)이 길어서, 느린 날에는 수집이 겹칠 수 있음

> **Background: Prometheus가 있는데 대시보드를 왜 또 만들었나**
> - Grafana는 메트릭 보기엔 최고지만, "부하 테스트 버튼 누르고 → HPA가 파드 늘리는 걸 같은 화면에서 보기" 같은 실험 흐름에는 안 맞음
> - 이 대시보드도 결국 Pull 방식(서버가 주기적으로 긁어 옴). Pull/Push 비교는 지난주 정리 참고

---

## #5 고려한 점

| 고려한 점 | 막으려던 상황 | 선택 | 지금 수준 |
|---|---|---|---|
| 재현성 | 손으로 만든 클러스터는 한 번 깨지면 똑같이 못 만듦 | 설정은 `clusters.json` 한 곳, 단계별 스크립트로 쪼개 실패한 단계부터 재실행 | 재실행은 됨. 버전 고정이 없어 같은 결과는 보장 못 함 |
| 관제 분리 | 서비스 장애 때 모니터링도 같이 먹통 | 모니터링·CI/CD·레지스트리·백업은 platform에만 | 분리는 됨. 다른 클러스터 수집은 아직 안 이어짐 |
| 기본 차단 | 파드 하나가 털리면 DB까지 바로 닿음 | default-deny 후 필요한 길만 파일 하나씩 허용 | 원칙은 지킴. httpbin Egress 누락 |
| 관측 부하 | 관측 도구가 너무 자주 물어보면 그 자체가 부하 | 자주 바뀌는 건 5초, 덜 바뀌는 건 30초로 주기를 다르게 | 동작함 |

---

## #6 트러블슈팅

### 1. 재부팅하면 클러스터가 네 군데서 동시에 깨짐

- 증상: Mac 재부팅 후 kubectl 인증서 에러, worker NotReady, Cilium 다운, CoreDNS 실패가 한꺼번에 발생
- 원인: VM IP가 바뀌었는데 옛 IP가 네 군데에 남아 있었음
  1. API 서버 인증서 SAN
     - 게다가 `boot/02-wait-clusters.sh`가 인증서를 다시 만들 때 `--service-cidr`를 안 넘김
     - 그래서 dev·staging·prod 인증서에 자기 Service IP(예: dev `10.97.0.1`)가 아니라 기본값(`10.96.0.1`)이 들어감. 지금도 IP가 바뀔 때마다 생기고 2.5단계가 보정함
  2. Static Pod(API 서버 등): 설정 파일을 고쳐도 이미 떠 있는 프로세스는 옛 값을 들고 있음
  3. worker의 `kubelet.conf`가 옛 master IP를 바라봄
  4. Cilium의 `KUBERNETES_SERVICE_HOST`에 옛 master IP가 박혀 있음 → Cilium이 죽으니 파드 네트워크가 끊겨 CoreDNS도 실패
- 해결: `fix-cluster-ip-drift.sh`가 위 네 곳을 차례로 검사하고 고침. 인증서는 `openssl x509`로 SAN을 먼저 보고 맞으면 건너뜀
- 배운 점: IP 하나 바뀐 것이 kubeadm 클러스터에서는 인증서·프로세스·노드 설정·CNI 네 층의 문제였음
- 남은 숙제: 증상을 고친 것이지 원인을 없앤 건 아님
  - 근본 해결은 IP가 안 바뀌게 하는 것: VM 고정 IP, `--control-plane-endpoint`에 DNS 이름 쓰기
  - 옛 IP가 남는 곳도 더 있음
    - `cluster-info` ConfigMap: 나중에 worker를 새로 join할 때 깨짐
    - Harbor 접속 설정
    - Cilium Helm 값

### 2. Keycloak이 40번 넘게 재시작함 — 원인이 세 개 겹침

- 증상: dev의 Keycloak 파드가 CrashLoopBackOff, 로그에 DB `Connection reset`
- 원인: DNS → TCP → 사이드카 → 정책 → Probe 순으로 하나씩 지워 가며 찾음
  1. Egress 누락: postgres 쪽 Ingress는 열었는데 Keycloak → postgres 5432 Egress를 안 열었음
  2. mTLS 불일치: 네임스페이스는 STRICT인데 postgres로 가는 DestinationRule은 mTLS DISABLE → Keycloak 사이드카는 평문을 보내고 postgres 사이드카는 mTLS를 기대함
  3. Keycloak 버전 변경: 25부터 헬스체크가 관리 포트 9000으로 옮겨감(8080 → 9000). 이 프로젝트는 26 사용. 멀쩡히 뜬 앱을 Probe가 죽은 걸로 보고 계속 재시작시킴
- 해결: Egress 정책 추가, Keycloak·postgres는 사이드카 주입 제외, Probe 포트 9000, 이미지 태그 `26.1` 고정
- 배운 점: 원인을 하나씩 지우지 않으면, 셋 중 하나만 고치고 "왜 아직도 안 되지"에서 헤맴. 그런데 같은 Egress 실수가 httpbin에 그대로 남아 있음 → 고친 내용을 다른 앱에도 맞춰 봐야 했음

### 3. Cilium이 API 서버에 못 붙음 — 닭과 달걀

- 증상: kube-proxy 없이 init한 뒤 Cilium을 깔았더니 `10.96.0.1:443` 접속 타임아웃으로 무한 재시작
- 원인
  - `10.96.0.1`(Service IP)로 가는 길은 원래 kube-proxy가 만들어 줌
  - kube-proxy를 뺐으니 그 길은 Cilium이 만들어야 함
  - 그런데 Cilium은 그 길로 API 서버에 붙어야 뜰 수 있음
- 해결: Helm 설치 때 `k8sServiceHost=<master IP>`, `k8sServicePort=6443`을 넣어 Service IP를 거치지 않고 master에 바로 붙게 함
- 배운 점: 이 설정 때문에 IP가 바뀌면 Cilium도 같이 깨짐 → 1번 문제의 ④로 이어짐

---

## #7 아직 부족한 점

- 지난주 DR 프로젝트 기준으로 보면 "백업은 걸어 놨지만 복구는 증명 못 함" 상태임
- 코드를 다시 읽으며 "설정 파일은 있는데 실제로는 안 이어진" 곳도 여럿 찾음

### 백업·DR

- 복원 훈련 없음
  - 지금: 복원 명령은 설치 끝에 안내 문구로만 출력됨
  - 다음: etcd 스냅샷으로 dev를 실제 복원해 보고 RTO 측정
- etcd 백업이 실제로 되는지 모름
  - 지금: cron은 등록되지만 etcdctl 설치 단계가 없음. 스크립트도 실패 경고만 내고 넘어감. 백업 위치도 master 자기 디스크라 VM이 날아가면 같이 날아감
  - 다음: etcdctl 설치, 인증서(`pki`)까지 같이 백업, 호스트로 복사
- Velero는 빈 백업
  - 지금: 저장소(MinIO)를 배포하는 단계가 없어 백업 자체가 불가. 매시간 스케줄 대상 `demo` 네임스페이스는 dev에 있음. 스케줄 적용이 실패해도 `|| true`로 성공 처리됨
  - 다음: MinIO 배포, Velero를 dev에도 설치, 백업 성공 여부 확인
- RTO / RPO 목표 없음
  - 지금: etcd 하루 1회 기준이면 RPO는 최대 24시간
  - 다음: 목표부터 정하고 지난주처럼 실측

### 네트워크·보안

- httpbin Egress 누락: httpbin → postgres·rabbitmq·keycloak이 정책상 막혀 있음 ([#3](#3-dev-클러스터-안의-트래픽) 점선)
- Cilium L7 정책, NodePort 진입이 STRICT mTLS와 충돌할 가능성 → 실제 클러스터에서 확인 필요
- Sealed Secrets가 이름뿐
  - 지금: 예제 파일이 평문 `Secret`이라 Git에 비밀번호가 그대로 있음. 컨트롤러는 platform에 있는데 시크릿은 dev에 적용함
  - 다음: dev에 컨트롤러를 두고 `kubeseal`로 암호화한 파일로 교체
- Gatekeeper 제약 4개 중 3개는 경고만 함 (NodePort 금지도 경고라 데모 앱 NodePort가 그대로 통과)
- `clusters.json`에 SSH 비밀번호 `admin`이 평문으로 들어 있음

### 관제·배포

- platform Prometheus가 다른 클러스터를 수집하지 않음 (federation이나 remote_write 같은 연결 없음)
- ArgoCD에 dev 클러스터가 등록되지 않아 GitOps 배포가 실제로는 안 돎
- AlertManager 수신처가 webhook-logger뿐이라 알림이 사람한테 안 감

### 가용성·재현성

- 모든 클러스터가 master 1대, etcd 1개 → prod도 control plane이 단일 장애점
- PDB 함정: 파드 1개인 redis·postgres·rabbitmq·keycloak에 "최소 1개"를 걸어서 drain이 영원히 안 끝남
- postgres
  - 지금: 볼륨(PVC)이 없어서 재시작하면 데이터가 사라짐. HPA로 늘리면 파드마다 서로 다른 빈 DB가 생기고 Service가 그 사이를 오감
  - 다음: HPA 대상에서 빼고 PVC 연결, 필요하면 읽기 전용 복제본으로 확장
- 버전 고정 없음: Helm 차트에 `--version`이 없고 base 이미지는 `ubuntu:latest` → 같은 스크립트라도 날짜에 따라 결과가 다름
- staging·prod는 쿼터만 있고 앱이 없음 → dev → staging → prod 승격 흐름부터 만들어야 함

### 문서

- 포트폴리오 문서엔 "6 클러스터 / 14 VM", `clusters.json`은 4 / 10 → 발표·문서마다 숫자가 달라 신뢰도가 떨어짐. 실제 구성 기준으로 맞추고, 자격증 실습용 추가 클러스터는 따로 표기

---

## 부록 — 용어 한 줄 정리

| 용어 | 한 줄 설명 |
|---|---|
| SSoT | 설정 원본은 한 곳에만 둔다는 원칙. 여기선 `clusters.json` |
| 멱등성 | 여러 번 실행해도 결과가 같음 |
| CIDR | `10.10.0.0/16`처럼 IP 대역을 적는 방식. `/16`이면 약 6만 5천 개 |
| kubeadm | K8s 클러스터를 손으로 조립하는 공식 도구. 내부가 다 보임 |
| Static Pod | API 서버 없이 kubelet이 파일만 보고 띄우는 파드 |
| SAN | 인증서에 적힌 "이 주소로 접속하면 나 맞음" 목록 |
| CNI | 파드에 IP를 주고 파드끼리 통신하게 해 주는 플러그인 |
| eBPF | 커널을 고치지 않고 커널 안에서 작은 프로그램을 돌리는 기술 |
| Hubble | Cilium의 네트워크 흐름 관측 도구 |
| conntrack | 방화벽이 "이 패킷은 이미 열린 연결의 일부"인지 기억하는 표 |
| NodePort | 모든 노드의 특정 포트(30000번대)로 서비스를 밖에 여는 방식 |
| Envoy | Istio가 사이드카로 붙이는 프록시 |
| mTLS | 서버뿐 아니라 클라이언트도 인증서로 자기를 증명하는 TLS |
| HPA / PDB | 파드 수 자동 조절 / drain 때 동시에 내려가는 개수 제한 |
| OPA Gatekeeper | "라벨 없는 파드 금지" 같은 규칙을 배포 시점에 검사 |
| Sealed Secrets | 공개키로 암호화한 Secret만 Git에 올리게 해 주는 도구 |
| GitOps | Git에 적힌 상태를 정답으로 보고 클러스터를 거기에 맞추는 방식(ArgoCD) |
| Golden Image | 필요한 걸 미리 다 깔아 둔 VM 이미지 |
| p95 / p99 | 요청 100개를 느린 순으로 세웠을 때 5번째 / 1번째 응답시간 |
| 백그라운드 수집 캐시 | 원본은 주기적으로 미리 모아 두고, 요청은 캐시만 읽는 구조 |
