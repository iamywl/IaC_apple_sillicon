# 문서 감사 A — README.md, dashboard/README.md, docs/dashboard.md, docs/project-guide.md, docs/tart.md, docs/terraform.md

기준: 저장소 코드(config/clusters.json, scripts/**, manifests/**, terraform/**, dashboard/**). 이 머신은 Linux라서 클러스터를 실행할 수 없다. "런타임 미검증"이라고 적은 항목은 코드와 K8s/Istio의 알려진 동작으로 추론했고 실제로 돌려 보지는 않았다.

## 코드에서 확인한 사실 (참고)
- 클러스터 4개, VM 10대, vCPU 21개(7+4+4+6), RAM 68 GiB(24+12+12+20). 노드별 수치와 CIDR은 README/project-guide와 **일치**한다.
- install 단계는 01~17의 17개이고 install.sh 순서와 맞는다. 데모 앱 레플리카, 이미지, NodePort(30080/30880), HPA min/max, CPU 50%, PDB, PrometheusRule 8개, VirtualService 80/20, DestinationRule(5xx 3회, 30s)도 README와 **일치**한다.
- 대시보드 페이지는 6개 라우트(`dashboard/src/App.tsx:59-66`)이고, 백엔드 API는 11개 라우트(`dashboard/server/index.ts:14-89`)다. 테스트 프리셋 16개도 맞는다.
- 포트는 **Vite 프론트 3000, Express 백엔드 3001**이다(`dashboard/vite.config.ts:8-13`, `dashboard/server/index.ts:10`).

## 발견 사항

| 심각도 | 문서:줄 | 문서 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | README.md:371, 617, 698 / docs/dashboard.md:10, 36 / docs/project-guide.md:384 | 프론트 `localhost:5173`, 백엔드 `localhost:3000` | Vite는 `port: 3000, strictPort`(dashboard/vite.config.ts:8-9), Express는 `PORT = 3001`(dashboard/server/index.ts:10)이다. 5173에서는 아무것도 뜨지 않는다. (scripts/demo.sh:74-75, 210-211, 226도 같은 잘못된 값을 출력하고 `open http://localhost:5173`을 실행한다.) | 모든 곳을 "프론트 3000 / 백엔드 3001"로 고치고 demo.sh 출력도 함께 수정 |
| HIGH | README.md:627, 648 | 대시보드 종료: `kill $(lsof -t -i:3000)` | 3000은 Vite 프론트라서 백엔드(3001, tsx watch)는 살아남는다. `npm run dev`는 concurrently로 두 프로세스를 띄운다(dashboard/package.json:7). | `kill $(lsof -t -i:3000 -i:3001)`로 바꾸거나 concurrently 부모 프로세스를 종료하도록 안내 |
| HIGH | README.md:552, 92-93 / project-guide.md:113 | Phase 14: RBAC를 전체 클러스터에 적용한 뒤 Gatekeeper 설치 | scripts/install/14-install-rbac-gatekeeper.sh:10-15는 4개 클러스터 모두에 `manifests/rbac/developer-rolebinding.yaml`을 apply한다. 이 파일은 `namespace: demo`인 RoleBinding이다(developer-rolebinding.yaml:5). 그런데 platform에는 demo 네임스페이스를 만드는 코드가 없고, staging/prod의 demo는 Phase 16에서야 생긴다(16-install-resource-quotas.sh:14). `set -euo pipefail`이 걸려 있어서 첫 클러스터(platform)에서 apply가 실패하면 install.sh 전체가 중단된다. 결과적으로 Phase 14(Gatekeeper)~17은 새로 설치할 때 실행되지 않는다(런타임 미검증, K8s 동작 기준으로는 확정적). | 문서에 "현재 실패" 주의를 달거나, 코드에서 demo 네임스페이스를 먼저 만들거나 RoleBinding을 dev에만 적용 |
| HIGH | README.md:242, 332, 963-964 / project-guide.md:114 | etcd 스냅샷 백업: 모든 마스터에서 매일 자동, 5개 보관 | backup.sh는 `etcdctl`을 호출한다(15-install-backup.sh:52). 하지만 etcdctl(etcd-client)을 설치하는 코드는 어디에도 없다. lib/k8s.sh:48, 71은 containerd, kubelet, kubeadm, kubectl만 설치하고 build-golden-image.sh에도 없다. 첫 실행 실패는 `|| log_warn`으로 묻히고(15-install-backup.sh:75), cron도 매일 실패한다. | etcd-client 설치를 추가하거나, 문서에 "etcdctl 별도 설치 필요"를 명시 |
| HIGH | README.md:243, 333, 966-967 | Velero 리소스 백업: Schedule 기반 자동 백업 | BackupStorageLocation이 `http://minio.velero.svc:9000`를 가리키지만(manifests/velero-values.yaml:9), MinIO를 배포하는 매니페스트나 스크립트가 없다(git ls-files 기준). 자격증명 Secret도 없다. 스케줄 apply는 `2>/dev/null \|\| true`라서 실패가 보이지 않는다(15-install-backup.sh:82). `hourly-demo-backup`은 platform에 없는 demo 네임스페이스를 대상으로 한다. | MinIO 배포를 추가하거나 문서에 "저장소 미구성 — 백업 동작하지 않음"을 명시 |
| HIGH | README.md:287, 239 | Sealed Secrets: "Git에 안전하게 암호화된 시크릿 저장", dev에 secrets 적용 | manifests/sealed-secrets/demo-db-secret.yaml:1-14는 평문 `kind: Secret`(stringData)이다. SealedSecret이 아니다(파일 주석 15행 "In production, this would be a SealedSecret"). 컨트롤러는 platform에만 있고 dev에는 CRD가 없다. | "평문 Secret 데모, SealedSecret 변환은 수동"으로 정정 |
| HIGH | README.md:753-771, 773-797 / project-guide.md:105 | ArgoCD Application이 dev에 자동 동기화하고, Jenkins 7단계 파이프라인이 동작 | `manifests/argocd/demo-app.yaml`과 `manifests/jenkins/demo-pipeline.yaml`을 apply하는 스크립트나 Terraform이 없다(scripts, terraform 전체 grep 결과 0건). `destination.name: dev-cluster`도 등록되지 않았다(`argocd cluster add` 없음). Jenkinsfile은 `/kubeconfig/dev.yaml`을 쓰지만(demo-pipeline.yaml:18) 해당 마운트는 jenkins-values.yaml에 없다. | "정의만 있고 설치 스크립트는 적용하지 않음, 수동 등록 절차 필요"로 명시 |
| HIGH | README.md:178-182, 740-742, 797 | httpbin → postgres/rabbitmq/keycloak 접근 허용. 3-Tier 체인 nginx→httpbin→redis/postgres/rabbitmq | default-deny-all이 demo의 모든 엔드포인트에 egress를 DNS만 허용하는데(network-policies/default-deny.yaml:7-15), httpbin용 egress 허용 정책은 없다. 그래서 대상 쪽 ingress를 허용해도 httpbin 쪽에서 막힌다. 앱도 실제로 연결되어 있지 않다. nginx는 기본 nginx:alpine이라 proxy 설정이 없고, httpbin에는 DB/MQ env가 없다(demo/nginx-app.yaml, demo/httpbin-app.yaml). redis 허용 정책도 httpbin이 아니라 nginx→redis다(allow-nginx-to-redis.yaml). | 다이어그램을 "정책상 허용 관계(egress 미허용)"로 정정하고 실제 트래픽 체인이 없다고 명시. 코드에서는 allow-httpbin-egress 추가 |
| HIGH | docs/terraform.md:5, 85 / README.md:563-570 | Terraform이 Bash와 "동일한 결과"를 내는 대안 설치 경로 | terraform/main.tf는 VM, k8s(+Cilium/Hubble), platform helm 4종(prometheus/loki/argocd/jenkins), 11·12 스크립트만 실행한다. Phase 9, 10, 13~17(알림 webhook/rules, NetPol, Sealed Secrets, RBAC/Gatekeeper, 백업, Quota, Harbor)이 빠져 있고, Jenkins PVC에 필요한 local-path-provisioner(08-install-cicd.sh:11)도 없다. 골든 이미지 스킵도 없다. | 범위를 "Phase 1~8 일부 + 11·12"로 정정 |
| HIGH | README.md:566-569 / docs/terraform.md:8-11 | `cd terraform && terraform init/plan/apply`면 바로 동작 | terraform/terraform.tfvars:1이 `project_root = "/Users/ywlee/sideproejct/tart-infra"`(옛 경로, 오타 포함)로 하드코딩되어 있다. 이 저장소를 clone한 경로에서는 스크립트와 values 파일을 찾지 못한다. | tfvars 수정 안내를 문서에 추가하거나 `abspath(path.root)/..`로 바꿀 것 |
| HIGH | docs/terraform.md:63-85 | tart-vm 모듈은 `null_resource "vm_create"`에서 `scripts/lib/vm.sh`의 vm_clone/vm_set_resources/vm_start/vm_wait_for_ip를 재사용 | 실제 모듈은 `pull_base_image`, `vm_clone`, `vm_start`, `vm_wait_ip` 리소스로 나뉘어 있고 tart 명령을 인라인으로 실행한다. lib/vm.sh를 source하지 않는다(terraform/modules/tart-vm/main.tf:18-105). lib 재사용은 k8s-cluster 모듈뿐이다. | 스니펫을 실제 코드로 교체하고 "동일 동작 보장" 문구 수정 |
| MED | README.md:439-451 / docs/dashboard.md:154-166 | API 11개 표(README는 9행만 나열), dashboard.md 표도 9행 | 실제로는 11개다. README 표에는 `/api/tests/export`, `/api/scaling`(query)이 빠졌고, dashboard.md 표에는 `/api/traffic/all`, `/api/scaling/:cluster`가 빠졌다(server/index.ts:24, 72, 80, 89). | 표를 11행으로 보완 |
| MED | docs/dashboard.md:65 / project-guide.md:197 | "API: 9 endpoints", "9개 REST API" | 11개(server/index.ts). 같은 문서의 23, 100행("11개")과도 모순된다. | 11로 통일 |
| MED | docs/dashboard.md:233-249, 226 | "16개 프리셋"이라면서 표에는 13개만 있음. 전략 패턴 타입에 cascade-test 누락 | TestingPage.tsx:85-130에 Cascade Light/Heavy/Ramp 3개가 있다. TestType에는 `cascade-test`가 포함된다(shared/types.ts:81). | Cascade 3행과 타입을 추가 |
| MED | docs/dashboard.md:56, 316-319 | Hubble 수집: `kubectl exec -n kube-system deploy/hubble-relay -- hubble observe` | cilium agent 파드(`-l k8s-app=cilium`)에서 exec한다. 코드 주석에도 "hubble CLI is available inside cilium agent, not hubble-relay"라고 되어 있다(server/collectors/hubble.ts:25-33). | 명령 정정 |
| MED | docs/dashboard.md:333-344 | Load Analysis: 요약 통계, 지연시간 BarChart, 에러율 분석, 원시 출력 상세 패널 | 실제 섹션은 Pod Scaling Timeline, Throughput vs Pod Count, Per-Pod Efficiency, Test Configuration, Per-Deployment 비교, CPU Timeline, HPA Event Log, Traffic Flow다(LoadAnalysisPage.tsx:400-824). README.md:426-437 설명이 코드에 가깝다. | README 기준으로 재작성(문서 간 모순) |
| MED | docs/dashboard.md:22, 340, 452 | Recharts BarChart 사용 | src 전체에 BarChart import가 없다(grep 0건). 페이지도 정적 import라서(App.tsx:5-10) 코드 스플리팅이 없다. | BarChart와 코드 스플리팅 문구 삭제 |
| MED | docs/dashboard.md:163 | tests/status 폴링 3s | 2000ms(TestingPage.tsx:201, LoadAnalysisPage.tsx:87) | 2s로 수정 |
| LOW | docs/dashboard.md:198-205 | CSV 컬럼 23개 | 27개(scale_up_latency_ms, peak_replicas, scale_down_started_ms, avg_rps_per_pod 추가) (server/jobs.ts:136-146) | 컬럼 목록 갱신 |
| MED | dashboard/README.md:1-73 | Vite React 템플릿 기본 README(ESLint 확장 안내) | 이 대시보드(SRE, 3000/3001, server/collector 구조)에 대한 내용이 전혀 없다. 사실상 방치된 문서다. | 프로젝트용 README로 교체하거나 docs/dashboard.md로 링크 |
| MED | README.md:148-149 | worker1 = Prometheus/Grafana/Loki/AlertManager 전담, worker2 = Jenkins/ArgoCD 전담 | values 파일 어디에도 nodeSelector/affinity/taint가 없다(manifests/*.yaml grep 0건). 스케줄러가 임의로 배치한다. | "배치는 스케줄러 결정"으로 정정하거나 nodeSelector 추가 |
| MED | README.md:288, 240 | Gatekeeper "정책 강제": 라벨 필수, 리소스 제한 필수, 특권 컨테이너 차단 | 제약은 4개다(block-nodeport-services 포함). 이 중 3개는 `enforcementAction: warn`이고 deny는 disallow-privileged 하나뿐이다(manifests/gatekeeper/constraints/*.yaml). | NodePort 차단(warn)을 추가하고 warn/deny 구분 명시 |
| MED | README.md:184, 690-691, 740-744 | PeerAuthentication STRICT로 "모든 Pod 간 TLS", 동시에 외부 :30080/:30880 접속 가능 | demo 네임스페이스 전체가 STRICT다(istio/peer-authentication.yaml). 사이드카가 있는 nginx-web은 사이드카 없는 클라이언트(NodePort 외부 접속, `sidecar.istio.io/inject: "false"`인 대시보드 k6 Job — server/jobs.ts:294)의 평문 요청을 거부할 수 있다. 또 L7 HTTP GET 정책(allow-nginx-to-httpbin)은 mTLS로 암호화된 트래픽을 파싱할 수 없어서 Istio mTLS와 충돌한다. keycloak/postgres는 inject false다(런타임 미검증). | 실측 후 PERMISSIVE로 바꾸거나 문서에 제약을 명시 |
| MED | README.md:646 / project-guide.md:131-133 | shutdown: drain으로 "데이터 손실 없이 안전 종료/파드 안전 이동" | keycloak/postgres/redis/rabbitmq는 replicas 1인데 PDB `minAvailable: 1`이라(manifests/hpa/pdb-*.yaml) eviction이 막혀 drain이 실패한다. 실패는 log_warn만 남기고 VM을 정지한다(scripts/shutdown.sh:13-16). | 문서에 명시 |
| MED | README.md:958 | `kubectl get clusterrole \| grep tart-infra` | 역할 이름은 namespace-admin, cluster-readonly이고 "tart-infra"는 라벨(`rbac.tart-infra/type`)에만 있다. 이 명령의 출력은 비어 있다(rbac/*.yaml:4-6). | `kubectl get clusterrole -l rbac.tart-infra/type=custom` |
| MED | README.md:8-9 (참고) | — | portfolio/ 링크 대상은 존재한다(git ls-files). 이상 없음. | — |
| MED | README.md:801-901 | 프로젝트 구조 | `scripts/reset-cluster.sh`, `fix-cluster-ip-drift.sh`, `setup-ssh-keys.sh`, `shutdown-all.sh`, `capture-shot.sh`가 빠졌다. `dashboard/server/config.ts`, `collectors/tart.ts`, `ssh.ts`, `kubectl.ts`, parsers 5종도 누락. 루트 이름이 `tart-infra/`로 되어 있다(실제 저장소는 IaC_apple_sillicon). | 트리 갱신 |
| LOW | README.md:880 | Sidebar.tsx "6개 네비게이션 링크" | 5개(Sidebar.tsx:4-8). Cluster Detail은 링크가 아니다. docs/dashboard.md:140("5개")과도 모순된다. | 5개 |
| LOW | README.md:315 / project-guide.md:140, 312 / tart.md:25 | Ubuntu 24.04 | config는 `ghcr.io/cirruslabs/ubuntu:latest` 태그다(clusters.json:2). 실제 버전은 미검증(UNVERIFIED). | "latest(작성 시점 24.04)"로 표기 |
| LOW | README.md:28, 905 | 목차 14 "학습용 기술 문서(Learning Documents)" 앵커 | 실제 헤딩은 "프로젝트 학습(Project Learning)"이라 앵커가 깨진다. | 목차와 헤딩 일치 |
| LOW | README.md:980 | 파일 끝에 `# IaC_apple_sillicon` 잔재 | 불필요한 H1 | 삭제 |
| LOW | README.md:675 | Hubble UI `:31235`를 platform 서비스로만 표기 | hubble-values는 4개 클러스터 모두에 NodePort 31235로 적용된다(06-install-cilium.sh:7-10, hubble-values.yaml:9). 반면 install.sh:117은 "via port-forward"라고 출력해 안내가 서로 다르다. | 전 클러스터 공통이라고 명시 |
| LOW | README.md:675-677 | Jenkins admin/admin | jenkins-values.yaml:3과 일치한다. project-guide.md:381("시크릿 확인")과는 모순된다. | project-guide를 admin/admin으로 |
| MED | docs/project-guide.md:174 | install/ "01~12" | 01~17(scripts/install/) | 01~17 |
| MED | docs/project-guide.md:193 | demo/ = nginx, httpbin, redis, k6 | postgres, rabbitmq, keycloak, stress-test도 있다. manifests 디렉토리 목록에서도 sealed-secrets, rbac, gatekeeper, backup, resource-quotas, argocd, jenkins, velero/harbor/metrics-server values가 빠졌다. | 갱신 |
| MED | docs/project-guide.md:218-223 | 페이지 파일명 Overview.tsx, ClusterDetail.tsx, Testing.tsx … | 실제 파일명은 OverviewPage.tsx, ClusterDetailPage.tsx, TestingPage.tsx, TrafficPage.tsx, ScalingPage.tsx, LoadAnalysisPage.tsx(dashboard/src/pages/) | 정정 |
| MED | docs/project-guide.md:233-235, 418-427 | `doc/learning/*.md`, `doc/bug-reports/` (19건) | `doc/` 디렉토리가 없다(git ls-files 0건). 실제로는 LEARN/, docs/bug-reports/다. architecture.md, networking.md 등의 파일도 없다. | LEARN/ 및 docs/bug-reports/로 경로 수정 |
| MED | docs/project-guide.md:257 | k8s.sh에 `join_nodes()` | 이 함수는 없다. join은 init_cluster 안에서 수행된다(scripts/lib/k8s.sh:125-133). | 삭제 |
| MED | docs/project-guide.md:315 | Cilium v1.16.5 | install_cilium은 `--version` 없이 최신 차트를 설치한다(lib/k8s.sh:186-194). 1.16.5는 골든 이미지 pre-pull 값일 뿐이다(build-golden-image.sh:30). 버전 불일치 가능성이 있다. | "미고정(최신)"으로 정정하거나 코드에서 버전 고정 |
| MED | docs/project-guide.md:123-128 | boot.sh = VM 시작 → Ready 대기 → 서비스 확인 | 현재 boot.sh에는 Phase 2.5 `fix-cluster-ip-drift.sh`가 있다(scripts/boot.sh:20). 문서가 옛 구조다. | 단계 추가 |
| LOW | docs/project-guide.md:292 vs 384 | 같은 문서에서 프론트를 ":3000"(정확)과 "5173"(오류)으로 다르게 적음 | 내부 모순 | 3000/3001로 통일 |
| MED | docs/terraform.md:41 | k8s-cluster 모듈 "kubeadm init/join → Cilium/Hubble" | 맞다. 다만 prepare/containerd/kubeadm을 항상 실행하고 golden 이미지를 고려하지 않는다(modules/k8s-cluster/main.tf:40-93). | 명시 |
| MED | docs/terraform.md:137 | 링크 `learning/iac-automation.md` | docs/learning/ 없음(git ls-files). | LEARN/06-iac-automation.md로 수정 |
| LOW | docs/terraform.md:23, 127 | `terraform destroy`가 "모든 VM + K8s + Helm 삭제"이고 롤백 수단 | VM 삭제는 vm_clone destroy provisioner로만 된다(tart-vm/main.tf:52-61). 11·12 스크립트로 설치한 리소스는 상태에 없다. "롤백"이라기보다 전체 삭제다. | 표현 정정 |
| LOW | docs/tart.md:55-56 | softnet IP 대역 192.168.65.x, NAT 192.168.66.x | 코드 근거가 없다(UNVERIFIED). | 출처를 달거나 "환경에 따라 다름" |
| LOW | docs/tart.md (전반) | — | vm.sh의 `tart run --no-graphics --net-softnet-allow=0.0.0.0/0`(scripts/lib/vm.sh:43), 폴링 3s×60(vm.sh:73-84)과 일치한다. 링크 대상 BUG-003도 존재한다. 대체로 정확. | — |

## 문서 간 모순 요약
- 대시보드 포트: README와 dashboard.md:10은 5173/3000, dashboard.md:49-51과 project-guide.md:263/292는 3001/3000, project-guide.md:384는 5173/3000.
- API 개수: README와 dashboard.md:23/100은 11, dashboard.md:65와 project-guide.md:197은 9.
- Load Analysis 페이지 설명: README(코드와 일치)와 dashboard.md 6.6(구버전)이 다르다.
- Sidebar 링크 수: README는 6, dashboard.md는 5(정답).
- Jenkins 계정: README는 admin/admin(정답), project-guide는 "시크릿 확인".

## 전반적으로 낡은 문서
- **dashboard/README.md**: Vite 템플릿 기본 문서라 프로젝트 내용이 없다.
- **docs/project-guide.md**: install 01~12, API 9개, 페이지 파일명, 존재하지 않는 `doc/` 경로, `join_nodes()`, boot 단계 등이 초기 구조 그대로다.
- **docs/terraform.md**: 코드 스니펫과 "Bash와 동일" 주장이 실제 모듈과 다르다. tfvars 경로 문제와 커버리지 공백도 언급하지 않는다.
- **docs/dashboard.md**: 포트, 6.6 Load Analysis, BarChart, Hubble 명령, Cascade 누락 등 부분적으로 낡았다.
