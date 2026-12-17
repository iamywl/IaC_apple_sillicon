# INFRA STUDY (Gemini 4) — Apple Silicon 멀티클러스터 K8s & SRE 관제 인프라

> **작성 모델**: Gemini 4 (3인 페르소나 교차 검수 및 코드 팩트체크 반영본)  
> **정리 대상**: `IaC_apple_sillicon` (Tart Multi-Cluster Kubernetes Infrastructure & SRE Operations Dashboard)  
> **기준 코드**: `config/clusters.json` 기본 **4클러스터 · 10대 ARM64 VM** 구성 (보안 자격증 실습 시 `cks`/`seclab`을 추가해 6클러스터 · 14대 VM까지 확장 가능한 구조)

---

## #0 이 프로젝트는 뭐했나?

1. **맥북 한 대에 4개 K8s 클러스터 분리 구축**
   - Apple Silicon Mac 위에서 Tart로 ARM64 Ubuntu VM 10대를 띄워 `platform` · `dev` · `staging` · `prod` 클러스터로 망 분리
2. **단일 설정 파일 기반 IaC 자동화 (Bash + Terraform)**
   - `config/clusters.json` 하나로 17단계 셸 파이프라인(`scripts/install.sh`)을 실행하고, 핵심 뼈대와 플랫폼 차트는 Terraform 3단 모듈(`terraform/`)로도 구성
3. **eBPF 네트워킹 · 제로 트러스트 · 서비스 메시 · CI/CD 통합 실험**
   - `kube-proxy`를 걷어내고 Cilium eBPF + Hubble 적용, L7 HTTP 필터링, Istio mTLS·카나리·서킷브레이커, Jenkins·ArgoCD 배포 템플릿까지 연동
4. **자체 SRE 대시보드 제작 & 부하·장애 복구 실측**
   - React + Express 웹 대시보드에서 `k6` / `stress-ng` 부하를 주입해 HPA 오토스케일링, Hubble 패킷 드롭, 재부팅 IP Drift 복구까지 직접 검증

> **[한 줄 요약]**  
> 로컬 단일 노드 실습(Minikube 등)을 넘어, 사내 망분리 멀티클러스터와 운영 장애 상황을 맥북 한 대에 구현하고 부하·복구까지 직접 검증한 인프라 실험 환경.

| 항목 | 실제 코드 기준 구성 | 비고 |
|---|---|---|
| 가상화 / OS | Tart (Apple Hypervisor.framework) · Ubuntu 24.04 ARM64 | `softnet` 가상 L2망 (`192.168.65.x / 66.x`) |
| 클러스터 / VM | 4개 클러스터 · 10대 VM (총 21 vCPU / 68GB RAM) | 전체 구동 64GB RAM 권장 (일부 클러스터만 축소 실행 가능) |
| K8s / 런타임 / CNI | `kubeadm` v1.31 · `containerd` · Cilium eBPF + Hubble | `kube-proxy` 완전 대체 |
| 자동화 파이프라인 | Bash 17 Phase (`install.sh`) + Terraform 3단 모듈 | 골든 이미지 사용 시 45~60분 → **15~20분** |
| 자체 SRE 대시보드 | React 19 + Vite (`:3000`) + Express 5 (`:3001`) | 6개 페이지 · 11개 REST API · 메모리 즉시 조회(수 ms) |

---

## Project Infra — 전체 인프라 구조

![Project Infra 전체 인프라 아키텍처](./diagrams/01-project-infra.svg)

- **클러스터 역할 분리 (각 클러스터마다 Pod / Service CIDR을 비중첩 설계)**
  - `platform` (Pod `10.10.0.0/16` · Svc `10.96.0.0/16`, 3 VM · 7C/24G) — **중앙 관제 클러스터**
    - 워커 2대 풀(`worker1` 3C/12G + `worker2` 2C/8G)에 K8s 스케줄러가 동적 배치 *(현재 `nodeSelector` 미적용, 논리적 역할 구분)*
    - 관측 스택: Prometheus(`:30090` 별도 패치 기준) · Grafana(`:30300`) · Loki + Promtail(전 워커 DaemonSet) · AlertManager(`:30903`)
    - 배포·백업 스택: Jenkins(`:30900`) · ArgoCD(`:30800`) · Harbor(`:30400`, 사내 프라이빗 컨테이너 레지스트리) · Velero · Sealed Secrets 컨트롤러
  - `dev` (Pod `10.20.0.0/16` · Svc `10.97.0.0/16`, 2 VM · 4C/12G) — **개발 · 실험 워크로드**
    - `demo` 네임스페이스 6종 앱: `nginx-web`(`:30080`) → `httpbin v1/v2` · `redis`, `keycloak`(`:30880`) → `postgres`, `rabbitmq` *(참고: `httpbin` Egress 정책은 미작성 상태라 `httpbin → DB/MQ` 호출은 추가 개방 필요)*
    - Cilium L7 제로 트러스트, Istio 서비스 메시, HPA/PDB, OPA Gatekeeper 집중 실험
  - `staging` (Pod `10.30.0.0/16` · Svc `10.98.0.0/16`, 2 VM · 4C/12G) — **배포 직전 리허설**
    - `metrics-server` + `ResourceQuota` / `LimitRange`로 리소스 정책 사전 확인
  - `prod` (Pod `10.40.0.0/16` · Svc `10.99.0.0/16`, 3 VM · 6C/20G) — **운영 환경 (워커 2대 이중화)**
    - `prod-worker1` · `prod-worker2` 이중 배치로 단일 워커 장애에 대비 *(단, 컨트롤 플레인·`etcd`는 로컬 자원 제약상 마스터 1대 단일 구성)*
- **로컬 관제 & IaC 제어 (Mac Host)**
  - VM 바깥의 호스트에서 SRE 대시보드(Vite `:3000` → Express `:3001`)를 실행해 `ssh2` 상시 풀(10대 VM)과 `kubectl`(`kubeconfig/*.yaml`)로 상태 수집 및 부하 Job 제어

---

## #1 원클릭 인프라 구축 & 무결성 검증 과정

> ※ 아래에 처음 등장하는 도구들(Tart · `SystemdCgroup` · Cilium · L7 · Istio · HPA · OPA Gatekeeper)은 바로 다음 `Background` 섹션부터 하나씩 쉽게 풀어 설명합니다.

### 1) 인프라 일괄 구축 (`./scripts/demo.sh` 또는 `./scripts/install.sh`)
- **VM 복제 & 클러스터 초기화 (Phase 1~5)**
  - `config/clusters.json`을 읽어 Tart로 VM 10대 복제 → `tart ip`를 3초 간격(최대 60회) 자동 폴링해 IP 수집
  - OS·런타임 준비: swap 비활성화, 커널 모듈(`overlay` 컨테이너 파일시스템 · `br_netfilter` 브리지 패킷 필터) 로드, `containerd`의 `SystemdCgroup = true`(K8s와 런타임의 리소스 관리자를 `systemd`로 통일), `kubeadm` v1.31 설치
  - 마스터 4대 `kubeadm init --skip-phases=addon/kube-proxy` 실행 → 조인 토큰 자동 추출 → 워커 6대 자동 `join` → `kubeconfig/*.yaml` 로컬 복사
  - **골든 이미지(`k8s-golden`) 사전 빌드 시 Phase 2~4 생략 → 설치 시간 45~60분에서 15~20분(약 67%) 단축**
- **네트워크 · 관제 · 배포 · 보안·백업 애드온 설치 (Phase 6~17)**
  - 네트워크: 전 클러스터 Cilium eBPF + Hubble(`:31235`) 설치
  - 관제·배포: `platform`에 모니터링(Prometheus·Grafana·Loki·AlertManager), CI/CD(Jenkins·ArgoCD), Harbor, Velero 설치
  - 보안·백업: `dev`에 Cilium L7 정책·HPA/PDB·Istio·OPA Gatekeeper·데모 Secret 적용 + 전 마스터 일일 `etcd`(클러스터 상태 DB) 스냅샷 크론(5개 보관) 및 RBAC 등록

### 2) 구축 후 무결성 & CI/CD 검증 (`status.sh` & Jenkins 7단계 템플릿)
- 파드가 `Running`으로 떠 있어도 L7 방화벽이나 mTLS가 꼬이면 실제 요청은 전부 막힘 → **트래픽 체인을 끝단까지 호출해 확인해야 함**
- **1차 상태 점검 (`scripts/status.sh`)**: VM 10대 기동 여부, 4개 클러스터 노드 `Ready` 여부, 핵심 서비스 파드 정상 상태 확인
- **Jenkins 7단계 파이프라인 템플릿 (`manifests/jenkins/demo-pipeline.yaml`)**
  - *실제 적용 범위 참고*: `demo-pipeline.yaml`과 `argocd/demo-app.yaml`은 `08-install-cicd.sh`에서 자동 apply되지 않는 **설계 템플릿**이며, Stage 2·Stage 7도 현재 경고/로그 출력(non-blocking) 중심으로 작성되어 있어 엄격한 자동 차단과 ArgoCD `dev-cluster` 등록은 추가 연동 대상임
  - `Stage 1~2 (정적 검사)`: `kubectl --dry-run=client` 문법 검증 + 하드코딩 시크릿·`:latest` 태그·리소스 limit 누락 경고 출력
  - `Stage 3~4 (동기화 & 롤아웃)`: ArgoCD `app sync` 트리거 후 6개 앱 Deployment 롤아웃 완료 대기
  - `Stage 5~6 (헬스 & 미들웨어 연동)`: 파드·HPA·정책 조회 + `nginx` · `Keycloak` · `httpbin` · `Redis PING` · `PostgreSQL pg_isready` · `RabbitMQ API` 연결 확인
  - `Stage 7 (E2E 스모크 테스트)`: `nginx → httpbin` 호출 및 L7 정책(`GET` 통과 vs `POST` 차단) 동작 확인

---

## Background : Tart & 골든 이미지 — 왜 Docker/Minikube 대신 VM 10대를 띄웠나?

- **단일 노드 도구(Minikube · Kind)의 한계**
  - 컨테이너 하나에 클러스터를 흉내 내는 방식은 호스트 커널을 공유하기 때문에, 멀티 노드 간 L2 통신 단절·커널 파라미터(`sysctl`)·eBPF CNI 부트스트랩 같은 실전 운영 장애를 겪어보기 어려움
  - 워커 노드 이중화와 `kubeadm` 마스터-워커 인증서·조인이 내부적으로 어떻게 맞물리는지도 가려짐
- **Tart (Apple Hypervisor.framework 기반 ARM64 VM 런타임)**
  - Apple Silicon에서 무거운 x86 에뮬레이션을 돌리지 않고, macOS 내장 하이퍼바이저 위에서 네이티브 ARM64 속도로 Ubuntu 24.04 VM 구동
  - 도커 이미지처럼 VM을 OCI 레지스트리에서 `pull` · `clone` 할 수 있어 셸 스크립트나 Terraform 자동화에 잘 맞음
  - VM 간 통신은 `--net-softnet-allow` 옵션으로 소프트웨어 가상 L2 네트워크(`softnet`)를 열어 처리
- **Golden Image (골든 이미지) 패턴**
  - VM 10대를 새로 띄울 때마다 `apt-get` → `containerd` → `kubeadm` → 이미지 다운로드를 10번 반복하면 네트워크·시간 소모가 큼
  - 공통 패키지와 이미지를 미리 구워둔 템플릿(`k8s-golden`, `scripts/build-golden-image.sh`)을 복제하고 호스트네임(`hostnamectl`)만 바꿔 찍어내는 방식 *(현재 `clusters.json` 기본값은 `ubuntu:latest`이며, 골든 이미지 빌드 후 `k8s-golden`으로 전환해 사용)*
  - 전체 17단계 구축 시간이 **45~60분 → 15~20분**으로 줄어, 클러스터를 밀고 다시 띄우는 실험 부담이 크게 낮아짐

---

## Background : Dev · Staging · Prod, 그리고 왜 'Platform(관제)' 클러스터를 따로 뺐을까?

- **워크로드 3단계 환경 분리**
  - **Dev (`10.20.0.0/16`)**: 새 기능·서비스 메시·카나리 배포·부하 테스트를 마음껏 시도하고 깨뜨려보는 실험장
  - **Staging (`10.30.0.0/16`)**: 운영 배포 직전 최종 리허설 (`metrics-server` + `ResourceQuota` / `LimitRange`로 리소스 정책 사전 확인)
  - **Prod (`10.40.0.0/16`)**: 실제 트래픽을 받는 최종 환경 — 워커 노드 2대(`prod-worker1`, `prod-worker2`) 이중화로 단일 워커 장애에 대비
- **Why? 왜 모니터링·CI/CD를 'Platform' 클러스터(`10.10.0.0/16`)로 격리했나?**
  - 앱 클러스터 안에 모니터링(Prometheus · Grafana · Loki)과 배포 도구(Jenkins · ArgoCD)를 같이 띄우면, 부하 테스트나 장애로 앱 클러스터가 뻗는 순간 **"불난 집에 소방서와 블랙박스까지 같이 타버리는"** 상황이 벌어짐
  - 관측·배포 인프라를 독립 클러스터로 격리해 두어야 워크로드 장애 시에도 관제 인프라 자체가 휩쓸리지 않음 *(참고: 현재 Prometheus/Loki는 `platform` 자체만 수집하며, `dev`/`prod` 원격 메트릭 연동(`remote_write`/Federation)은 다음 확장 과제)*
  - 4개 클러스터의 Pod CIDR(`10.10`~`10.40`/16)과 Service CIDR(`10.96`~`10.99`/16)을 처음부터 안 겹치게 나눠둬, 향후 멀티클러스터 메시를 연결해도 IP 충돌 없이 확장 가능

---

## Background : Bash 스크립트 vs Terraform — 같은 인프라를 왜 두 벌로 짰을까?

- **명령형 자동화 (Imperative — `scripts/install.sh`)**
  - "VM 복제 → IP 3초 폴링 → SSH로 토큰 추출 → 워커 조인"처럼 **실행 순서와 절차(How)**를 직접 코드로 제어
  - 강점: `kubeadm` 토큰 전달, 재부팅 후 IP Drift 수선(`fix-cluster-ip-drift.sh`) 같은 복잡한 조건 분기나 Day-2 복구 런북에 직관적
  - 한계: 중간에 멈췄을 때 현재 어떤 리소스가 어디까지 떠 있는지 상태(State) 추적을 직접 챙겨야 함
- **선언형 IaC (Declarative — `terraform/`)**
  - "최종적으로 이 VM들과 Helm 릴리스가 존재해야 한다"는 **목표 상태(What)**를 HCL로 선언
  - 강점: 적용 전 `terraform plan`으로 생성·수정·삭제 내역을 미리 계산하고, `tfstate`로 리소스 수명주기를 추적해 `terraform destroy`로 깔끔히 정리 가능
  - *실제 구현 범위 (솔직한 체크)*:
    - 공식 Tart Provider가 없어 `tart-vm` · `k8s-cluster` 모듈은 `null_resource`(`local-exec`)로 Bash를 래핑한 구조이며, **네이티브 선언형 상태 관리는 플랫폼 `helm_release` 4종**에 적용됨
    - Bash 17단계 중 **Phase 9(Alerting) · 10(NetPol) · 13~17(Secrets·Gatekeeper·Backup·Quota·Harbor)은 Terraform에 미포함**되어 있고, `terraform/variables.tf`도 `clusters.json`과 별도로 관리 중
- **현업에서도 둘을 나누어 쓰는 이유**
  - 인프라 뼈대 생성과 수명주기 관리는 선언형(Terraform)이 강하고, OS 부트스트랩이나 긴급 장애 복구 런북은 스크립트/구성관리 도구가 훨씬 유연함

---

## Background : Cilium (eBPF) — 왜 K8s 기본 kube-proxy(iptables)를 걷어냈나?

- **기존 `kube-proxy` 기본 `iptables` 모드의 한계**
  - `kube-proxy` 기본 `iptables` 모드는 서비스(ClusterIP)가 늘어날수록 커널이 패킷마다 규칙 목록을 위에서 아래로 순차 탐색(`O(N)`)함 *(IPVS `O(1)`나 v1.31 베타 `nftables` 모드가 대안으로 있지만 기본값은 `iptables`)*
  - 파드가 수시로 생기고 사라질 때마다 수천 줄의 규칙 테이블을 통째로 갈아끼우느라 CPU 부하와 네트워크 지연이 누적됨
- **eBPF 기반 Cilium (`kubeProxyReplacement: true`)**
  - 리눅스 커널 소스를 고치지 않고 커널 내부 이벤트 지점(소켓 · NIC)에 검증된 경량 프로그램(eBPF)을 직접 붙이는 기술
  - **커널 해시 테이블 조회(`O(1)`)**와 **소켓 레벨 로드밸런싱(Socket-level LB)**으로 패킷이 네트워크 스택을 덜 타고 목적지 파드로 직행 → `--skip-phases=addon/kube-proxy`로 `kube-proxy` 자체를 제거
- **속도 외에 실전에서 더 체감되는 장점 2가지**
  - **L7 프로토콜 인지**: 기본 NetworkPolicy(`iptables`)는 IP·포트(L3/L4)까지만 보지만, Cilium은 HTTP 메서드(`GET`/`POST`)·경로 단위까지 제어 가능
  - **Hubble 실시간 관측**: 통신이 막힐 때 노드에 SSH 들어가 `tcpdump`를 뜰 필요 없이, 커널이 처리한 플로우(`FORWARDED` / `DROPPED`)와 차단 사유를 바로 확인

---

## Background : 제로 트러스트 — 다 막아놨는데 응답은 오고 DB는 왜 막힐까?

- **제로 트러스트(Zero-Trust)의 출발점: `default-deny-all`**
  - 같은 클러스터 내부망이라도 기본 전제는 "아무도 믿지 않는다"
  - `manifests/network-policies/default-deny.yaml`을 적용하면 `demo` 네임스페이스의 **모든 인바운드(`ingress: []`)를 차단**하고, 아웃바운드(`egress`)는 도메인 해석용 **CoreDNS(53번 포트)만 예외 허용**한 백지 상태에서 시작
- **실습하다 가장 많이 헷갈리는 질문 2가지**
  1. **"인바운드를 다 막아놨는데, 요청을 보낸 뒤 응답(Return) 패킷은 어떻게 돌아오지?"**
     - Cilium의 eBPF 상태 추적 테이블(`conntrack`)이 최초 아웃바운드 `SYN` 통과 시 연결 엔트리를 기록해 둠
     - 이후 돌아오는 `SYN-ACK`과 응답 패킷(`CT_REPLY` → `ESTABLISHED`)은 별도 인바운드 규칙 없이 자동으로 통과시킴
  2. **"분명 PostgreSQL 앞문(`Ingress :5432`)을 열어줬는데, 왜 앱에서 DB 연결이 타임아웃(무응답)으로 죽을까?"**
     - 일반 호스트 방화벽에 익숙하면 받는 쪽 `Ingress`만 열면 끝이라고 착각하기 쉬움
     - 하지만 `default-deny-all`이 출발지 파드의 **나가는 뒷문(`Egress`)까지 DNS 빼고 전부 잠가버렸기 때문에**, 패킷이 DB에 도착하기도 전에 출발지 앞에서 폐기(`DROP`)됨
     - **결론**: 제로 트러스트에서 신규 연결은 **[출발지 Egress 허용] + [목적지 Ingress 허용]**을 반드시 양방향 대칭으로 열어야 성립

![제로 트러스트 양방향 정책 및 Cilium L7 HTTP 필터링 패킷 흐름](./diagrams/02-zerotrust-l7-flow.svg)

- **L3/L4 통과 후 L7 HTTP 메서드 필터링 (`allow-nginx-to-httpbin.yaml`)**
  - `nginx-web → httpbin`(80번 포트) TCP 연결을 허용한 뒤, Cilium 노드 Envoy가 HTTP 메서드를 한 번 더 검사 → `GET /get`은 `200 OK`, `POST /post`는 `403` 응답으로 차단
  - **실무 조합 주의**: Istio `STRICT mTLS`가 트래픽을 암호화하면 Pod 경계(Cilium)에서 평문 HTTP 헤더를 읽지 못함 → `demo`에서는 Phase 10(Cilium L7)과 Phase 12(Istio mTLS)를 순차 실험했지만, 실운영에서는 mTLS 구간 L7 인가를 Istio `AuthorizationPolicy`로 일원화하거나 계층을 분리해야 함

---

## Background : Istio 서비스 메시 — mTLS · Canary · 서킷브레이커

- **서비스 메시 & 사이드카(Sidecar) 패턴**
  - 앱 코드마다 암호화·재시도·트래픽 분기 로직을 짜 넣는 대신, 파드 옆방에 **Envoy 프록시 컨테이너(사이드카)**를 자동 주입해 네트워크 제어를 대신 맡기는 구조
  - **Q. Cilium에도 Envoy가 있고 Istio에도 Envoy가 있는데, 역할이 어떻게 다르나?**
    - **Cilium Envoy**: 노드 단위로 떠서 CNI 방화벽·L7 필터링·Hubble 플로우 관측 담당
    - **Istio Envoy**: 파드마다 사이드카로 붙어 양방향 암호화(mTLS)·카나리 비율 분할·서킷브레이커 담당 *(두 레이어가 한 파드에서 겹치면 #3 트러블슈팅의 Keycloak 충돌 같은 문제가 생길 수 있어 경계 설계가 중요)*
- **`dev` 클러스터 `demo` 네임스페이스에 적용한 3가지 핵심 기능**
  - **mTLS (`PeerAuthentication: STRICT`)**
    - 통신하는 양쪽 파드가 인증서를 상호 검증하고 트래픽을 암호화 → 내부망 패킷 도청·위변조 차단
  - **Canary 배포 (까나리 아님 — 탄광 카나리아 새 유래)**
    - 유독가스를 먼저 감지하던 탄광 카나리아처럼, 소수 트래픽으로 신버전 이상 유무를 먼저 검증하는 기법
    - `VirtualService`로 `httpbin v1(80%) : v2(20%)` 비율 분할 + `x-canary: true` 헤더 요청 시 100% `v2`로 라우팅하는 테스트 규칙 포함
  - **서킷브레이커 (`DestinationRule`)**
    - 집안 두꺼비집 원리 — 특정 백엔드 파드가 연속 `5xx` 에러를 3회 내면 **최초 30초(`baseEjectionTime: 30s`, 반복 시 누적, 최대 50% 상한) 동안 자동 격리**하고 `maxConnections: 100`으로 동시 연결을 제한해 앞단 연쇄 지연을 차단

---

## Background : (깨알 정보) 모니터링 Pull 철학 vs SRE 대시보드의 '백그라운드 스냅샷 캐시'

- **`platform` 클러스터의 표준 관측 스택 (Prometheus Pull + Loki + AlertManager)**
  - Prometheus는 구글 Borgmon 철학을 이어받아 수집 서버가 주기적으로 `/metrics`를 긁어오는 **Pull 방식**을 고수
    - **생존 판별 명확**: Push는 서버가 죽어서 안 오는 건지 보낼 데이터가 없는 건지 구분이 모호하지만, Pull은 수집 실패 시 즉시 다운 감지
    - **역 DDoS 방지**: 장애 순간 수백 대 서버가 동시에 Push를 쏘면 모니터링 서버가 뻗지만, Pull은 수집기가 자기 여력만큼 속도를 조절
    - **장애 전파(OOM) 차단**: Push는 모니터링 서버가 죽었을 때 운영 서버의 전송 버퍼(큐)에 데이터가 쌓여 OOM을 유발할 수 있음
    - **컨테이너 환경의 단순성**: 파드가 수시로 생성·삭제되므로 매번 모니터링 주소·인증키를 넣는 대신 서비스 디스커버리로 자동 탐색
  - 로그는 `Promtail → Loki`로 수집하고, `PrometheusRule` 1개(`tart-infra-rules`) 안에 정의된 8개 알림 규칙(CPU 급증 · NodeNotReady · CrashLoop · OOM 등)은 `AlertManager`가 라우팅
- **설계 고민: "자체 SRE 대시보드에서 새로고침할 때마다 VM 10대에 직접 SSH를 호출하면 안 되나?"**
  - 실제로 해보면 바로 3가지 병목이 발생함:
    - **응답 지연**: 요청 1회마다 10대 VM SSH 핸드셰이크 + `top`/`free`/`ss`/`kubectl` 실행으로 화면 로딩이 수 초~수십 초 지연
    - **부분 장애 전파**: VM 1대만 재부팅 중이어도 API 요청 전체가 타임아웃으로 묶임
    - **관측 도구의 역부하**: 브라우저 탭 여러 개를 띄워두고 5초마다 폴링하면 오히려 관측 도구가 VM에 SSH 부하를 유발
  - **해결 구조 — 수집(Write)과 조회(Read)의 분리 (백그라운드 스냅샷 캐시 + `ssh2` 상시 풀)**
    - 일반 `Cache-Aside`와 달리 캐시 미스 때도 API 요청 스레드가 VM을 직접 찌르지 않도록, `dashboard/server/collector.ts`의 독립 루프만 백그라운드에서 주기 수집
      - `Main` (5초): `tart list` + `ssh2` 상시 풀(10대 VM) + `kubectl` (`Promise.allSettled`로 격리해 VM 1대가 꺼져도 나머지 9대 데이터 정상 유지)
      - `Scaling` (5초): HPA 레플리카·CPU를 최근 30분(360포인트) 순환 버퍼에 누적
      - `Traffic` (10초): 클러스터별 첫 번째 Cilium 파드(`items[0]`)에서 Hubble 최근 200건 샘플링 *(멀티노드 전체 관측을 위한 `hubble-relay` 전환은 향후 과제)*
      - `Services` (30초): K8s Service · Endpoint 목록 갱신
    - 프론트엔드(Vite `:3000`) → 백엔드(Express `:3001`, 11개 REST API)는 메모리 스냅샷만 반환하므로 **수 ms 수준으로 응답**

![SRE 대시보드 안티패턴 vs 백그라운드 스냅샷 캐시 아키텍처](./diagrams/03-dashboard-cache-aside.svg)

---

## Background : HPA 오토스케일링 & PDB — 부하(`k6`)가 몰릴 때 파드는 어떻게 늘고 줄까?

- **HPA (Horizontal Pod Autoscaler) 동작 흐름**
  - 대시보드 `Testing`에서 16개 프리셋(Light 10 VUs ~ Heavy 200 VUs, *VUs = 가상 사용자 수*) 또는 커스텀 부하를 실행하면 백엔드(`jobs.ts`)가 `k6` / `stress-ng` K8s Job을 생성
  - `metrics-server`가 측정한 파드 CPU 사용량이 **`requests.cpu` 대비 50%**를 넘으면 `scaleUp` 안정화(30초) 후 레플리카 자동 증설
    - `dev / demo` HPA 5종: `nginx-web` (3→10), `httpbin` (2→6), `redis` (1→4), `postgres` (1→4), `rabbitmq` (1→3)
    - *주의*: `postgres` · `redis` · `rabbitmq`에 무상태 Deployment + HPA를 건 것은 로컬 부하·스케일링 관찰용 실험 설정이며, 실운영 DB는 StatefulSet + Read Replica(읽기 전용 복제본)로 확장해야 데이터 정합성이 유지됨
- **늘릴 때는 빠른데 왜 줄일 때(Scale-down)는 120초를 기다릴까?**
  - 부하가 잠깐 빠졌다고 파드를 바로 줄여버리면 직후 트래픽 파도에 컨테이너 기동(Cold Start) 동안 요청이 터지는 **플래핑(Flapping)** 발생 → `scaleDown` 안정화 윈도우(**120초**) 동안 추이를 지켜본 뒤 단계 축소
  - *실측 타이밍 포인트*: 대시보드 Scale Test 프리셋 기본 쿨다운이 60초(Heavy 90초)라, 축소 시작 시점까지 한 차트에서 보려면 커스텀 테스트 쿨다운을 150초 이상으로 설정하는 것이 좋음
- **헷갈리기 쉬운 구분: HPA `minReplicas` vs PDB (`PodDisruptionBudget`)**
  - **HPA 스케일다운 하한선**은 PDB가 아니라 HPA 스펙의 `minReplicas`가 제어함
  - **PDB (파드 중단 예산)**는 `kubectl drain` 같은 **Eviction API 기반 자발적 중단** 시 "최소 N개 파드는 동시에 내리지 마라"고 보호하는 장치 *(현재 `demo` 6종 앱 전체에 적용)*
  - *현재 설정의 한계*: 평시 1-replica인 앱(`redis` · `postgres` · `rabbitmq` · `keycloak`)에 `minAvailable: 1`을 걸어둬, 단일 워커 `dev`에서 `shutdown.sh`의 `kubectl drain`이 허용 중단 수 `0`에 막혀 타임아웃됨 → 실운영에서는 2-replica 이상 앱에만 PDB를 거는 것이 정석

![HPA 오토스케일링 타임라인 및 minReplicas vs PDB 구분](./diagrams/04-hpa-scaling.svg)

---

## #2 고려한 점 (Infrastructure & Day-2 Operations)

- **예측한 문제점**
  - VM 10대·클러스터 4개를 손으로 세팅하면 1~2시간 이상 걸리고 오타 하나로 재현 불가
  - 특정 파드가 CPU/메모리를 독점하거나 특권(`privileged`) 권한으로 뜨면 노드 전체가 위험해짐
  - 로컬 맥북을 껐다 켤 때마다 DHCP가 VM IP를 바꿔 클러스터가 먹통이 되고, 강제 종료 시 `etcd` 데이터 손상 우려
- **Solution & 실제 적용 수준**
  - **단일 설정 파일(SSoT) + 골든 이미지**
    - `config/clusters.json` 하나를 기준으로 17단계 설치·부팅·상태확인·종료 스크립트가 일관 동작, 골든 이미지로 구축 시간 **45~60분 → 15~20분** 단축
  - **다층 보안·리소스 가드레일**
    - `dev` · `staging` · `prod`에 `ResourceQuota`와 `LimitRange`로 네임스페이스 총량과 컨테이너 기본 제한 적용
    - `dev`에 **OPA Gatekeeper** (배포 시점 입구 정책 검사기) 4종 제약 적용: **특권 컨테이너 차단(`disallow-privileged`) 1종은 `deny` 강제 차단**, 나머지 3종(limit 누락 · `app` 라벨 누락 · NodePort 제한)은 **`warn` 감사·경고 모드**로 운영 *(그래서 기존 데모 앱의 NodePort `:30080`/`:30880`도 경고만 띄우고 정상 공존)*
    - **Sealed Secrets** 컨트롤러(`platform`) + 향후 `kubeseal` 암호화 전환용 데모 Secret(`dev`, 현재 평문 커밋 상태) + 전 클러스터 RBAC (`ClusterRole` 2종 `namespace-admin` · `cluster-readonly` + Binding 2종)
  - **Day-2 장애 복구 & 백업**
    - 재부팅 시 `scripts/boot.sh`가 IP Drift 자동 복구 실행 (`reset-cluster.sh`로 클린 재생성 옵션 분리)
    - 맥북 종료 전 `scripts/shutdown.sh`로 워커 드레인 후 안전 정지
    - 전 마스터 일일 `etcd` 스냅샷 크론(클러스터 상태 DB, 로컬 디스크 5개 보관) + `platform`에 **Velero**(네임스페이스·리소스 단위 백업 도구) 설치
- **솔직한 현재 한계 & 다음 고도화 과제**
  - **백업/DR 완성도**: Velero는 백엔드 객체 저장소(MinIO) 미배포 상태이고, `etcd` 스냅샷도 `etcdctl` 사전 설치와 외부 저장소 이관·복원 훈련(RTO/RPO 실측)이 남아 있음
  - **관제·보안 정합성**: Prometheus/Loki 멀티클러스터 원격 수집 연동, Istio `STRICT mTLS` ↔ Cilium L7 정책 정리, 스크립트 포트 드리프트(`demo.sh`의 구 포트 `:5173`/`:3000`, `17-install-harbor.sh`의 `:30500` vs values `:30400`) 정비가 다음 과제

---

## #1 Trouble Shooting : 재부팅 후 DHCP IP Drift — 클러스터 4중 연쇄 장애

- **왜 맥북만 껐다 켜면 멀쩡하던 클러스터가 전부 먹통이 될까?**
  - **[배경]** Tart VM은 재부팅마다 내장 DHCP가 새 IP를 할당하는데, `kubeadm` 클러스터는 최초 `init` 시점의 마스터 IP가 인증서와 설정 파일 곳곳에 박혀 있음
    - *Q. 그냥 VM에 고정 IP(Static IP)를 주면 안 되나?* → macOS Virtualization.framework DHCP 특성상 재부팅 후 IP 고정이 보장되지 않아, **IP가 바뀌어도 자동으로 복구되는 전략**을 선택
  - **[원인]** API 서버 주소만 바꿔서는 해결되지 않았고, 실측해 보니 **4곳이 연쇄적으로 무너짐**
    1. **인증서 SAN 누락**: `SAN`(TLS 인증서 허용 IP/도메인 목록)을 재발급할 때 클러스터별 `--service-cidr`을 빼먹으면 기본값(`10.96.0.1`)으로만 발급되어 CoreDNS가 API TLS 검증 실패 *(예: `dev`는 `10.97.0.0/16` → `10.97.0.1` 필수)*
    2. **컨트롤 플레인 정적 파드 캐시**: `/etc/kubernetes/*.conf`를 고쳐도 이미 떠 있는 `apiserver`·`controller-manager`·`scheduler`가 메모리에 옛 IP를 유지해 리더 선출 실패 *(정적 파드는 API 서버가 아니라 `kubelet`이 로컬 YAML 폴더를 감시해 띄우는 특수 파드라 `kubectl rollout restart`가 안 먹힘)*
    3. **워커 `kubelet` 고립**: 워커 노드의 `/etc/kubernetes/kubelet.conf`가 여전히 옛 마스터 IP를 바라봐 `NotReady`
    4. **Cilium CNI 다운**: `kube-proxy`를 대체한 Cilium DaemonSet의 `KUBERNETES_SERVICE_HOST`에 옛 마스터 IP가 고정되어 네트워크 마비
  - **[해결 및 결과]**
    - `scripts/fix-cluster-ip-drift.sh`로 4단계를 일괄 자동화: ① `--service-cidr` 포함 인증서 SAN 재생성 → ② `.conf` 일괄 치환 및 `/etc/kubernetes/manifests/*.yaml` 임시 이동·8초 뒤 복귀로 정적 파드 강제 리로드 → ③ 전체 워커 `kubelet.conf` 갱신·재시작 → ④ `ds/cilium` · `deploy/cilium-operator` 환경변수 갱신 및 CoreDNS 롤아웃
    - `boot.sh`에서 `02-wait-clusters.sh`(로컬 `kubeconfig` IP 갱신) 뒤 자동 실행되도록 통합 → **데이터 삭제 없이 클러스터당 1~2분 안에 정상 수렴** *(②~④ 재기동은 매 실행 시 수행되는 결과 수렴형 자동 복구)*

![Tart 재부팅 시 DHCP IP Drift 발생 구조 및 4단계 자동 복구 흐름](./diagrams/05-ip-drift-recovery.svg)

---

## #2 Trouble Shooting : Cilium 부트스트랩 순환의존성 & Tart L2 격리

- **`kube-proxy`를 빼고 Cilium을 올렸더니 Cilium조차 API 서버를 못 찾는 딜레마**
  - **[배경]** eBPF 성능을 쓰려고 `kubeadm init --skip-phases=addon/kube-proxy`로 `kube-proxy` 없이 클러스터를 초기화한 뒤 Cilium을 설치함 (`docs/bug-reports/20260227_010000_installation.md` BUG-003, BUG-004)
  - **[원인]** 네트워크 부트스트랩 단계에서 2가지 장벽이 연달아 발생
    1. **VM 간 L2 통신 차단 (`BUG-003`)**: Tart 기본 NAT(Shared Networking)는 호스트↔VM 통신만 허용하고 VM↔VM 패킷은 L2 레벨에서 막아, `worker → master` ping부터 `100% packet loss`가 나며 `kubeadm join` 실패
    2. **부트스트랩 '닭과 달걀' 순환의존성 (`BUG-004`)**: Cilium 파드가 처음 뜰 때 기본값대로 K8s API 가상 주소(`ClusterIP 10.96.0.1:443`)에 접속 시도. 그런데 `kube-proxy`를 뺐으니 그 가상 주소를 실제 마스터로 라우팅해 줄 담당자가 바로 **아직 안 뜬 Cilium 자신**이라 무한 `i/o timeout` 발생
  - **[해결 및 결과]**
    - `scripts/lib/vm.sh`에서 VM 기동 옵션에 `--net-softnet-allow=0.0.0.0/0`을 추가해 소프트웨어 L2 통신 개방(`192.168.65.x / 66.x`)
    - `scripts/lib/k8s.sh`의 Cilium Helm 설치 시 `--set k8sServiceHost="$master_ip" --set k8sServicePort=6443`으로 실제 마스터 IP를 직접 주입해 ClusterIP 우회 → **4개 클러스터 모두 Ready 확인**

---

## #3 Trouble Shooting : Keycloak 40회 크래시 — 방화벽·메시·프로브 3중 충돌

- **"DB도 살아있고 DNS도 풀리는데, 왜 인증 서버만 40번 넘게 죽다 살아날까?"**
  - **[배경]** `dev` 클러스터에서 PostgreSQL(`SELECT 1` 정상)과 DNS(`nslookup` 정상)는 멀쩡한데, Keycloak 파드만 `Connection reset`과 타임아웃을 겪으며 40회 이상 `CrashLoopBackOff` 반복 (`evaluation/test-report-20260324.md` 이슈 3)
  - **[원인]** 레이어를 하나씩 벗겨 보니 원인이 1개가 아니라 **3개 계층의 문제가 동시에 겹쳐 있었음**
    1. **제로 트러스트 뒷문(Egress) 누락**: `default-deny-all` 환경에서 Postgres `Ingress(:5432)`만 열고 Keycloak `Egress(:5432)` 정책을 빼먹어 패킷이 출발지 앞에서 드롭(무응답)
    2. **Istio `STRICT mTLS` 충돌**: 네임스페이스 전체 `STRICT mTLS`와 DB 예외(`DISABLE`) 규칙이 엇갈려, Keycloak 사이드카는 평문 TCP를 보내고 Postgres 사이드카는 mTLS를 요구하며 `Connection reset` 발생
    3. **Keycloak 26.x 헬스체크 포트 변경**: `:latest`(26.x)부터 헬스 엔드포인트가 `8080`에서 관리 포트 `9000`으로 바뀐 걸 놓쳐, 정상 기동한 파드를 K8s Liveness Probe가 계속 강제 종료(재시작)
  - **[해결 및 결과]**
    - `manifests/network-policies/allow-keycloak-egress.yaml` 신설 + 두 파드에 `sidecar.istio.io/inject: "false"` 적용 및 이미지 태그 `26.1` 고정 + Probe 포트를 `9000`으로 수정
    - 패치 직후 **11.3초 만에 정상 기동(`1/1 Running`, `:30880 HTTP 302` 로그인 페이지 정상 리다이렉트)** 확인

> **[스터디 보너스 팁 — `BUG-008` Grafana 데이터소스 충돌]**  
> `platform` 클러스터 Grafana에서도 `kube-prometheus-stack`과 `loki-stack`이 둘 다 `isDefault: true`를 주장해 7회 연속 크래시가 발생했습니다. 원인은 `loki-values.yaml`에 적은 키(`isDefaultDatasource`)가 실제 차트 키(`isDefault`)와 달랐기 때문이며, `loki-loki-stack` ConfigMap 패치로 즉시 복구했습니다(`loki-values.yaml` 영구 수정 필요). Helm 차트를 조합할 때는 기본값 키 충돌을 늘 점검해야 합니다.
