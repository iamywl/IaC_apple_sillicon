# 문서 감사 B — docs/analysis/*, docs/presentation.md, docs/portfolio-job-mapping.md, portfolio/README.md, portfolio/slides.md

기준: `main` 브랜치 코드 (HEAD 0556199). 읽기 전용 검증, 클러스터 실행 불가 → 코드/매니페스트 정적 대조.

## 0. 코드 기준 사실 (Source of truth 요약)

| 항목 | 코드상 실제 값 | 근거 |
|---|---|---|
| 클러스터/VM | 4개 클러스터(platform/dev/staging/prod), 10 VM(master 4 + worker 6), 21 vCPU, 68 GB | config/clusters.json:5-46 |
| 설치 단계 | 17 Phase (01~17) | scripts/install.sh:25-99 |
| Prometheus/Grafana/Loki/Promtail/AlertManager | **platform 클러스터에만** 설치. 다른 클러스터 scrape/federation/remote_write 설정 **없음** | scripts/install/07-install-monitoring.sh:5, manifests/monitoring-values.yaml 전체 (`additionalScrapeConfigs`/federation grep 결과 0건) |
| 데모 앱 6종 + HPA 5개 + PDB 6개 | **dev에만** 적용 | scripts/install/11-install-hpa.sh:22-45 |
| metrics-server | dev, staging만 | scripts/install/11-install-hpa.sh:11 |
| staging/prod에 배포되는 것 | Cilium/Hubble, RBAC, demo ns ResourceQuota/LimitRange, etcd 백업 cron 뿐. **데모 앱·PDB·HPA 없음** | 06, 14:10-14, 15:34-81, 16:10 |
| 컨트롤플레인 | 클러스터마다 master 1대 (HA 아님, `--control-plane-endpoint` 없음) | scripts/lib/k8s.sh:113-119 |
| CiliumNetworkPolicy | 12개 파일 (10단계에서 11개 적용 + 12단계에서 allow-istio-sidecars) | manifests/network-policies/, 10-install-network-policies.sh:11-23, 12-install-istio.sh:70 |
| Istio 매니페스트 | 6개 파일 | manifests/istio/ |
| 알림 규칙 | 8개, **critical은 NodeNotReady 1개뿐**, 나머지 warning | manifests/alerting/prometheus-rules.yaml:14-88 |
| AlertManager repeat_interval | 12h | manifests/monitoring-values.yaml:70 |
| ArgoCD Application `demo-apps` | **어떤 스크립트도 apply 안 함**. destination `dev-cluster`는 등록 절차(`argocd cluster add`) 없음 | manifests/argocd/demo-app.yaml:13, grep `demo-app.yaml\|cluster add` in scripts/terraform → 0건 |
| Jenkins 파이프라인 | ConfigMap만 존재, **어떤 스크립트도 apply 안 함**, Job/JCasC 연결 없음. Stage3 `argocd app sync ... \|\| echo` 로 실패 은폐 | manifests/jenkins/demo-pipeline.yaml:87-95; grep `demo-pipeline` in scripts → 0건 |
| Velero | BSL이 `http://minio.velero.svc:9000` 을 가리키나 **MinIO 배포 코드 없음** | manifests/velero-values.yaml:9,28 ("Deploy MinIO alongside Velero" 주석만), grep minio → 0건 |
| etcd 백업 | `etcdctl` 설치 코드 없음 → 초기 백업 실패를 `log_warn` 으로 흘림 | scripts/install/15-install-backup.sh:52,78; grep etcdctl → 15번 외 0건 |
| 대시보드 | 6 페이지, 11 API, 수집 주기 5/5/10/30초, 360pt | dashboard/src/App.tsx:61-68, server/index.ts:14-89, server/collector.ts:15-18, collectors/scaling.ts:22 |
| Hubble 수집 | cilium agent pod `items[0]` 하나에서 `hubble observe --last 200` → **한 노드의 플로우만** | dashboard/server/collectors/hubble.ts:26-34 |
| Terraform 범위 | VM → kubeadm → Cilium → helm(kps, loki, argocd, jenkins) + 11/12 스크립트 호출. **09,10,13~17 미포함**. tfvars project_root가 `/Users/ywlee/sideproejct/tart-infra` 하드코딩 | terraform/main.tf:13-62, modules/helm-releases/main.tf, terraform.tfvars:1 |
| 하이퍼바이저 | Tart는 Apple **Virtualization.framework** 기반 (Hypervisor.framework 아님) | 일반 사실 (Tart 공식 README) |
| 커밋 수 | main 55, 미머지 `origin/codex-remediation` 144 | `git rev-list --count HEAD` / `origin/codex-remediation` |

> **중요 발견**: portfolio/README.md·slides.md 의 "6 클러스터·14 VM, cks/seclab, 144 커밋, 791 캡처, 110 문서, k8s.sh DNS/GPG 수정"은 **main에 머지되지 않은 `origin/codex-remediation` 브랜치** 상태를 기술한다 (`git merge-base --is-ancestor origin/codex-remediation main` → notmerged). 해당 브랜치 clusters.json에만 cks/seclab이 있고, Kyverno/Falco/gVisor는 그 브랜치에도 스크립트·매니페스트가 없으며 k8scert 캡처 이미지로만 존재.

---

## 1. 발견 사항

### 1.1 portfolio/README.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | portfolio/README.md:5,11,34,73,83,167,175,177,180 | 6개 클러스터 · 14대 VM | main의 config/clusters.json:5-46 = 4 클러스터·10 VM. cks/seclab은 미머지 브랜치 origin/codex-remediation:config/clusters.json 에만 존재 | "4개 클러스터·10 VM"으로 정정하거나, codex-remediation 머지 후 기술. "4+2" 표기 시 "+2는 미머지 실습 확장"임을 명시 |
| HIGH | portfolio/README.md:122-125 (mermaid LABS), 145 (ADR-2 "4+2") | cks(10.50/16)·seclab(10.60/16) 보안 클러스터 | main에 정의·스크립트·매니페스트 없음 (git ls-files 전체에서 `seclab` 은 HUMAN/·portfolio/ 문서에만 등장). k8scert/CLAUDE.md:50도 "4개 클러스터, 새 VM 만들지 말 것" | 아키텍처 도해에서 제거 또는 "별도 브랜치/수동 랩" 라벨 |
| HIGH | portfolio/README.md:52,54,56,164,166,325; 86 | Kyverno, Falco, Trivy, gVisor(runsc), containerd 2.x config v3를 스킬스택/L4·L2 계층 구성요소로 기술 | 어떤 브랜치에도 Kyverno/Falco/gVisor 설치 스크립트·매니페스트 없음 (git ls-tree 검색 0건; codex-remediation엔 캡처 png만). Trivy는 Harbor 내장 스캐너로만 활성(manifests/harbor-values.yaml:75-76). containerd는 Ubuntu apt 패키지 그대로(scripts/lib/k8s.sh:48), 버전 고정·v3 설정 코드 없음 | "IaC 스택"과 "자격증 수동 실습"을 분리해 표기. Trivy는 "Harbor 내장" 으로 한정 |
| HIGH | portfolio/README.md:137 (`PW1 -.->\|메트릭/로그 수집\| DEV`), 90, 163 ("LogQL 중앙 로그") | platform이 dev의 메트릭/로그를 수집, 중앙 관제 | Prometheus·Promtail은 platform에만 설치되고 타 클러스터 scrape/federation/remote_write 설정 없음 (07-install-monitoring.sh:5,17-29; monitoring-values.yaml 전체). dev 데모앱 메트릭·로그는 수집되지 않음 | "platform 자체 관제만 구현, 멀티클러스터 수집은 미구현(향후 federation/remote_write)"로 정정 |
| HIGH | portfolio/README.md:136, 162, 243, 56 | ArgoCD가 dev/staging/prod로 GitOps Sync (Auto-Sync·Self-Heal·Prune) | manifests/argocd/demo-app.yaml 은 어떤 스크립트에서도 apply되지 않음; destination `dev-cluster` 등록 절차 없음; staging/prod 대상 Application 없음 | "Application 매니페스트 예시만 제공, 원격 클러스터 등록·적용은 수동/미구현" 명시 |
| HIGH | portfolio/README.md:56,162,237-239 | Jenkins 7단계 CI가 동작 (K8s 동적 에이전트, platform-worker2) | manifests/jenkins/demo-pipeline.yaml은 ConfigMap일 뿐 apply/Job 생성 코드 없음; Stage3 `argocd app sync ... \|\| echo`(라인 91)로 실패 은폐; KUBECONFIG=/kubeconfig/dev.yaml(라인 17) 마운트 설정이 jenkins-values.yaml에 없음; nodeSelector 없음(manifests grep 0건) → "platform-worker2" 배치 근거 없음 | "파이프라인 정의(Jenkinsfile) 작성, Job 등록·kubeconfig 마운트는 미구현" |
| HIGH | portfolio/README.md:52,165,322 ("etcd 스냅샷·Velero DR") | etcd 스냅샷 + Velero DR 동작 | etcdctl 미설치(15-install-backup.sh:78은 실패 시 warn만), Velero BSL의 MinIO(`minio.velero.svc:9000`, velero-values.yaml:9) 배포 코드 없음 → 백업 저장소 Unavailable 예상; velero-schedule apply도 `2>/dev/null \|\| true`(15:84) | "백업 구성 초안 — etcdctl/MinIO 미배포로 실제 백업 미검증" |
| HIGH | portfolio/README.md:302 | `scripts/lib/k8s.sh`의 prepare_node()에 resolved.conf.d DNS 고정, install_kubeadm()에서 키링 rm -f·2>/dev/null 제거 | main의 scripts/lib/k8s.sh:17-35엔 resolved 설정 없음, :66 `gpg --dearmor -o ... 2>/dev/null` 그대로. 수정은 미머지 origin/codex-remediation:scripts/lib/k8s.sh:36-38,72 에만 있음 | 브랜치 머지 또는 "미머지 브랜치에서 수정"으로 표기 |
| HIGH | portfolio/README.md:117-120, slides.md:163 | prod "운영 HA, worker 이중화, PDB, etcd DR" | prod엔 워크로드·PDB 미배포(11-install-hpa.sh:22 dev 고정), master 1대(k8s.sh:113-119). etcd DR 비동작(위 항목) | "prod: 워커 2대 구성(워크로드 미배포, 컨트롤플레인 단일)"로 정정 |
| MED | portfolio/README.md:10,43 / slides.md:92,112 | 총 144 커밋 | main = 55 커밋; 144는 미머지 codex-remediation 브랜치 | 기준 브랜치 명시 |
| MED | portfolio/README.md:11,44,78,322 / slides.md:87,113,427 | 791장 실측 캡처, 110문서 | main의 k8scert png 692장, k8scert md 100개. 791은 codex-remediation 브랜치 수치 | main 기준으로 정정하거나 브랜치 명시 |
| MED | portfolio/README.md:150,192,336 / slides.md:85,186 | 설치 시간 45~60분 → 15~20분(67% 단축) 정량 성과 | 측정 코드/로그 없음. scripts/install.sh:16-18 의 `log_info "Estimated time"` 하드코딩 추정치가 유일한 출처 | "추정치" 표기 또는 실측 로그 첨부 |
| MED | portfolio/README.md:57,91,151,258,339 / slides.md:86,300,317 | API 응답 `< 10ms` 단축 | 응답시간 측정 코드·벤치마크 없음 (dashboard/server/index.ts 에 timing 없음). 캐시 반환 구조(index.ts:18-22)상 빠를 것으로 추정될 뿐 | "설계상 캐시 즉시 반환(측정치 아님)" |
| MED | portfolio/README.md:336 | 32+ 스크립트 문법·검증 100% 통과 | 테스트/CI/shellcheck 설정 없음 (git ls-files에 .github/·테스트 없음) | 근거 첨부 또는 삭제 |
| MED | portfolio/README.md:338 / slides.md:255,441 | 재부팅 후 "수 분 내 무손실 자동 복구" | fix-cluster-ip-drift.sh 다수 단계가 `2>/dev/null \|\| true`(예: :103)로 실패 은폐, 복구 시간 측정 없음 | 정량 표현 완화 |
| MED | portfolio/README.md:230 / slides.md:311 | HPA Scale-Down을 PDB가 보호 | PDB는 eviction(drain)에만 적용, HPA 축소(ReplicaSet scale)는 제한하지 않음 | "drain/eviction 시 최소 가용성 보장"으로 정정 |
| MED | portfolio/README.md:51,103,144 / slides.md:156,181 | Apple Hypervisor.framework | Tart는 Virtualization.framework 기반 | 명칭 정정 |
| MED | portfolio/README.md:74,221 / slides.md:292 | L7 정책 10종 / 10개 화이트리스트 | CNP 파일 12개(default-deny 포함), L7(HTTP) 규칙은 2개뿐(allow-nginx-to-httpbin, allow-nginx-egress) | "CNP 12개(L7 규칙 2개)" |
| MED | portfolio/README.md:215 | nginx → (Cilium L7 GET) → Istio STRICT mTLS 경로 | Cilium L7 HTTP 규칙(allow-nginx-to-httpbin.yaml:17-20)은 사이드카 간 mTLS 암호화 트래픽의 HTTP를 파싱할 수 없어 두 기능이 동일 경로에서 충돌 가능 (UNVERIFIED: 런타임 미검증) | 실제 동작 검증 후 기술 |
| MED | portfolio/README.md:270 | 상세 로그 `codex/BUG-REPORT-cks-build.md` | main에 없음 (git ls-files codex/ = 01~05, README) — 미머지 브랜치에만 존재 | 링크 제거 또는 머지 |
| MED | portfolio/README.md:321 / slides.md 원칙3 | "Bash 멱등성 라이브러리" | init_cluster()가 재실행 시 `kubeadm reset -f` + /etc/kubernetes 삭제(scripts/lib/k8s.sh:92-110) → install.sh 재실행은 클러스터 파괴 | "멱등" 표현 삭제 또는 가드 추가 |
| LOW | portfolio/README.md:106-107 / slides.md:161 | worker1: Prometheus…, worker2: Jenkins·ArgoCD·Harbor·Velero 배치 | nodeSelector/affinity 없음 (manifests grep 0건) → 스케줄러 임의 배치 | "platform 클러스터"로만 표기 |
| LOW | portfolio/README.md:296 | Helm values에 `grafana.sidecar.datasources.isDefault: false` | 실제 키는 `isDefaultDatasource: false` (manifests/loki-values.yaml:24-28) | 키 이름 정정 |
| LOW | portfolio/generate_ppt.py:1012 | 출력 경로 | `/Users/ywlee/sideproejct/IaC_apple_sillicon/...` 하드코딩 — 이 저장소 위치와 무관 | 상대경로(Path(__file__).parent) |

### 1.2 portfolio/slides.md (README와 동일 항목은 위 표에 병기, 고유 항목만)

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | slides.md:80,83,137,143,152,164-165,182,207,209 | 6 Clusters · 14 VMs, cks/seclab, Kyverno/Falco/gVisor | 위 README 항목과 동일 (main clusters.json 4개/10VM) | 동일 |
| HIGH | slides.md:337 | Jenkins Stage 3 "Harbor 배포" | 파이프라인 Stage 3은 `argocd app sync` (manifests/jenkins/demo-pipeline.yaml:85-92). Harbor 관련 단계 없음 | "ArgoCD sync 트리거" |
| HIGH | slides.md:352-357 | ArgoCD → Harbor+Trivy(@sha256) → dev→stg→prod, OPA/Kyverno 정책, Falco 탐지 | ArgoCD App 미적용·dev 1곳만 정의; 이미지 digest 고정 없음(manifests/demo/*: `:latest`, `:alpine` 태그); Gatekeeper는 dev에만(14-install-rbac-gatekeeper.sh:20); Kyverno/Falco 코드 없음 | 실제 구현 범위로 축소 |

### 1.3 docs/presentation.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | presentation.md:119,148,393-401,685,754 | prod = ArgoCD GitOps 타겟, ArgoCD가 dev/staging/prod로 원격 배포, "멀티 클러스터 자동 배포" | ArgoCD Application 미적용, staging/prod 대상 없음, dev-cluster 미등록 (manifests/argocd/demo-app.yaml:13; scripts grep 0건) | "미구현/예시"로 정정 |
| HIGH | presentation.md:380-391,681-682 | Jenkins 7단계 CI 동작 (git push → Jenkins) | 파이프라인 ConfigMap 미적용·Job 미등록·웹훅 없음 (위 근거) | 동일 |
| HIGH | presentation.md:354-365 | node-exporter/Promtail "각 노드"→ Prometheus/Loki | 수집 범위는 platform 클러스터 3노드뿐 (07-install-monitoring.sh:5) | "platform 클러스터 노드" 명시 |
| MED | presentation.md:271,277-279 | 외부 NodePort 요청 → Envoy 사이드카에서 "mTLS 종단", Envoy가 L7(HTTP 메서드) 필터링 → 이중 보안 | demo ns는 PeerAuthentication STRICT(manifests/istio/peer-authentication.yaml:8) → 외부 평문 NodePort 트래픽은 사이드카가 거부할 수 있음(UNVERIFIED). 또한 HTTP 메서드 필터는 Cilium CNP(allow-nginx-to-httpbin.yaml:17-20)이며 Istio AuthorizationPolicy는 저장소에 없음 | 외부 진입은 istio-ingressgateway 경유로 기술, L7 필터 주체를 Cilium으로 정정 |
| MED | presentation.md:292-297 | 표 열 "Cilium (L3/L4)" vs "Envoy (L7): GET만 허용" | GET 제한은 Cilium L7 규칙 (위 근거); Istio 측 L7 정책 없음 | 열 구성 정정 |
| MED | presentation.md:180-198 | "17단계 자동화 파이프라인" 제목 아래 12단계만 나열 | install.sh:84-99 에 13~17(Sealed Secrets, RBAC+Gatekeeper, Backup, Quota, Harbor) 존재 | 13~17 추가 |
| MED | presentation.md:87,98,710 | 오픈소스 "20+종" / "28종" (같은 문서 내 불일치), 28종 다이어그램에 32개 나열, 모두 "CNCF"로 표기 | 실제 설치 도구에 Gatekeeper·Sealed Secrets·Velero·Harbor 누락; Ubuntu·React·Jenkins 등은 CNCF 아님 | 수치 통일·"CNCF" 표현 정정 |
| MED | presentation.md:139,173 | Apple Hypervisor.framework | Virtualization.framework | 정정 |
| MED | presentation.md:313,331 | 스케일다운 시 "PDB 보장" | PDB는 HPA 축소에 관여하지 않음 | 정정 |
| MED | presentation.md:75,100,560,677 | 15~20분 / 45분→15분 | install.sh:16-18 추정치 하드코딩만 존재, 실측 근거 없음 | "추정" 표기 |
| LOW | presentation.md:45,458,698,756 | 19건 버그 | docs/bug-reports/README.md:9-13 표는 3개 파일 19건이나, 2026-03-24 리포트 3개(grafana_crashloop, code_review, doc_consistency)가 추가돼 있음 | 합계 갱신 |
| LOW | presentation.md:700-701 | 5편 학습 문서 | `doc/learning`은 없음; LEARN/ 에 15+편, LEARN/guide 12편 | 갱신 |
| LOW | presentation.md:371-376 | 대기(group_wait) HighCpu 30s, NodeNotReady 10s | monitoring-values.yaml:66-76와 일치 (정확) | — |

### 1.4 docs/portfolio-job-mapping.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | portfolio-job-mapping.md:112-116,180,185,266,285,290 | Jenkins 7단계 CI + ArgoCD Auto Sync/Self-Heal 동작, "완전 자동화된 배포" | 두 매니페스트 모두 어떤 설치 스크립트에서도 apply되지 않음 (grep 0건) | "정의 파일 작성(미연결)"로 정정 |
| HIGH | portfolio-job-mapping.md:151,287 | platform(관제)이 dev/staging/prod와 분리 — 관제 독립성 | platform Prometheus는 다른 클러스터를 수집하지 않음 | 정정 |
| HIGH | portfolio-job-mapping.md:246 | prod: "HA workers" | prod 워크로드·PDB 없음, master 1대 | 정정 |
| MED | portfolio-job-mapping.md:65 vs 224 | "HPA 오토스케일링 (6개 대상)" vs "5개 Deployment" (문서 내 모순) | HPA 5개(manifests/hpa/*-hpa.yaml; keycloak HPA 없음) | 5개로 통일 |
| MED | portfolio-job-mapping.md:161 | HPA scaleDown: 60초/1개씩 | scaleDown은 stabilizationWindowSeconds 120만, policy 없음 (manifests/hpa/nginx-hpa.yaml:27-28 등 5개 모두) | "scaleDown 안정화 120초" |
| MED | portfolio-job-mapping.md:66,149 | PDB가 "스케일다운" 시 최소 Pod 보장, 6개 서비스(prod 포함 뉘앙스) | PDB는 eviction에만 적용, 그리고 dev에만 적용(11-install-hpa.sh:40-45) | 정정 |
| MED | portfolio-job-mapping.md:53,174 | K8s RBAC = kubeadm 자동 생성 / kubeconfig 기반 | 저장소에 manifests/rbac/ 3종 + 14단계에서 4개 클러스터에 적용(14-install-rbac-gatekeeper.sh:10-14). 문서가 구버전 | rbac 매니페스트·Gatekeeper·Sealed Secrets 반영 |
| MED | portfolio-job-mapping.md:15 | Apple Hypervisor 기반 | Virtualization.framework | 정정 |
| MED | portfolio-job-mapping.md:100 | Terraform: VM→K8s→Helm 모듈 체인으로 인프라 프로비저닝 | Terraform은 09,10,13~17단계 미포함(terraform/main.tf:13-62), tfvars의 project_root가 `/Users/ywlee/sideproejct/tart-infra` 하드코딩(terraform.tfvars:1) → 이 저장소에서 그대로 실행 불가 | 범위·전제 명시 |
| MED | portfolio-job-mapping.md:102 | 멱등성 보장 | init_cluster 재실행 시 kubeadm reset(k8s.sh:92-110) | 삭제 또는 근거 |
| MED | portfolio-job-mapping.md:219-220 | 오픈소스 30개+, CNCF Graduated 8개 | 다른 문서(03: 16개, presentation: 20+/28)와 불일치 | 수치 통일 |
| LOW | portfolio-job-mapping.md:226,252 | 네트워크 정책 10개 CNP | 파일 12개(default-deny + allow 10 + istio-sidecars) | 12개 |
| LOW | portfolio-job-mapping.md:64 | "통합 KUBECONFIG 설정" | kubeconfig 병합 코드 없음, 클러스터별 파일만(scripts/boot/03-verify-services.sh:35) | 삭제 |
| LOW | portfolio-job-mapping.md:68 | local-path-provisioner = 분산 스토리지 관리 | local-path는 노드 로컬 hostPath 기반 | 표현 정정 |

### 1.5 docs/analysis/01-project-overview.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 01-project-overview.md:146-148,162-163 | staging: "HPA, 데모 앱", prod: "HA, 데모 앱" | 데모앱·HPA는 dev만(11-install-hpa.sh:22-37), staging엔 metrics-server만, prod엔 둘 다 없음 | staging=metrics-server+Quota, prod=워크로드 없음 |
| MED | 01-project-overview.md:22 | Tart (Apple Hypervisor.framework 기반) | Virtualization.framework | 정정 |
| MED | 01-project-overview.md:40 | `scripts/install/install.sh` | 실제 `scripts/install.sh` (git ls-files) | 경로 정정 |
| MED | 01-project-overview.md:70-82 | manifests 하위 목록 | gatekeeper/, sealed-secrets/, rbac/, backup/, resource-quotas/, argocd/, jenkins/, harbor-values.yaml, velero-values.yaml 누락 (구버전) | 갱신 |
| MED | 01-project-overview.md:90-93 | `doc/analysis`, `doc/learning`(5개), `doc/bug-reports`(19개) | `doc/` 없음 → `docs/`; `docs/learning` 없음(LEARN/ 존재); bug-reports 리포트 파일 6개 | 갱신. LEARN/, certification/, k8scert/, portfolio/, HUMAN/ 등 최상위 디렉토리도 누락 |
| MED | 01-project-overview.md:160 | platform 설치 목록 (6종) | Sealed Secrets(13), Velero(15), Harbor(17)도 platform에 설치 | 추가 |
| MED | 01-project-overview.md:161,167 | dev에만 Istio/L7 | 맞음. 단 Gatekeeper(14)·Sealed secret 소비(13)도 dev — 누락 | 추가 |
| MED | 01-project-overview.md:169 | prod는 워커 2개 → 하나 죽어도 서비스 유지(HA) | prod엔 서비스 미배포, master 단일 | 정정 |
| LOW | 01-project-overview.md:131 | clusters.json에 항목만 추가하면 모든 스크립트 자동 반영 | 다수 스크립트가 클러스터명 하드코딩(07~09,13,15,17: platform; 10~12,14: dev; 11: `dev staging`; 16: `dev staging prod`) | "인프라(1~6단계)만 자동 반영" |
| LOW | 01-project-overview.md:33,177-196 | 루트명 `tart-infra/`, `~/cilium` 등 로컬 디렉토리 | 저장소명 IaC_apple_sillicon; 외부 디렉토리는 저장소에서 검증 불가 (UNVERIFIED) | 정정/삭제 |

### 1.6 docs/analysis/02-architecture-decisions.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 02-architecture-decisions.md:45-47,52 | 4개 클러스터가 "모니터링, GitOps, CI/CD로 연결", platform이 관찰 대상과 분리되어 관측 | 다른 클러스터 수집/ArgoCD 원격 등록 없음 | "설계 의도, 미구현" 명시 |
| HIGH | 02-architecture-decisions.md:55 | prod: 워커 2개로 HA, PDB로 최소 가용 Pod 보장 | PDB는 dev만 | 정정 |
| MED | 02-architecture-decisions.md:17,24 | Apple Hypervisor.framework | Virtualization.framework | 정정 |
| MED | 02-architecture-decisions.md:229 | `scripts/install/build-golden-image.sh` | 실제 `scripts/build-golden-image.sh` | 정정 |
| MED | 02-architecture-decisions.md:236-242 | `scripts/install/install.sh`에서 `tart list \| grep k8s-golden` 이면 스킵 | 실제 scripts/install.sh:11-15 는 clusters.json `base_image == "k8s-golden"` 비교 | 코드 스니펫 정정 |
| MED | 02-architecture-decisions.md:54 | staging은 prod와 유사한 설정 | staging=metrics-server+quota, prod=quota만 (11:11, 16:10). 유사하지 않음 | 정정 |
| MED | 02-architecture-decisions.md:86 | kubeadm 선택 이유: "멀티 마스터" | 코드는 단일 master만 (k8s.sh:113-119, clusters.json 각 1 master) | "지원 가능하나 미사용" |
| MED | 02-architecture-decisions.md:112 | 전체 인프라 올리기/내리기는 Terraform이 안전 | Terraform은 09,10,13~17 미포함, project_root 하드코딩 | 범위 명시 |
| LOW | 02-architecture-decisions.md:197 | boot 시 인증서 재생성 + IP 갱신 | 맞음 (02-wait-clusters.sh:14-53). 단 boot.sh:21 이 fix-cluster-ip-drift.sh도 호출 — 언급 없음 | 추가 |
| LOW | 02-architecture-decisions.md:303 | 45분 → 15분 | 추정치(install.sh:16-18) | "추정" |

### 1.7 docs/analysis/03-opensource-tools.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 03-opensource-tools.md:149 | Prometheus NodePort 30903 | 30903은 AlertManager(monitoring-values.yaml:52-55); Prometheus엔 NodePort 설정 없음 | 정정 (AlertManager 표에 30903) |
| MED | 03-opensource-tools.md:3 + 전체 | 16개 도구 | 본문 17개 나열; Gatekeeper, Sealed Secrets, Velero, Harbor(13~17단계) 누락 → 구버전 | 갱신 |
| MED | 03-opensource-tools.md:56 | Apple Hypervisor.framework | Virtualization.framework | 정정 |
| MED | 03-opensource-tools.md:133 | manifests/istio/ 7개 | 6개 (git ls-files manifests/istio) | 6개 |
| MED | 03-opensource-tools.md:268-270 | Istio CNCF Incubating, Loki CNCF Incubating | Istio는 2023 CNCF Graduated; Loki는 CNCF 프로젝트 아님(Grafana Labs) | 정정 |
| LOW | 03-opensource-tools.md:229-230 | 대시보드가 `manifests/demo/k6-loadtest.yaml`을 이용해 Job 생성 | 대시보드는 dashboard/server/jobs.ts:186-300 에서 Job YAML을 자체 생성; k6-loadtest.yaml은 수동 실행용(11-install-hpa.sh:51) | 구분 기술 |
| LOW | 03-opensource-tools.md:57 vs 02:19 | Vagrant+VirtualBox "ARM 미지원" vs "x86 에뮬레이션(Rosetta)" | 문서 간 상이 | 통일 |

### 1.8 docs/analysis/04-code-navigation-guide.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| MED | 04-code-navigation-guide.md:30 | 시작 파일 `scripts/install/install.sh` | `scripts/install.sh` | 정정 |
| MED | 04-code-navigation-guide.md:81-98,314 | "설치 파이프라인 흐름도 (17단계)" 인데 Phase 12까지만, "01~12 파일명이 실행 순서" | 01~17 (install.sh:84-99) | 13~17 추가 |
| MED | 04-code-navigation-guide.md:100-107 | 부팅 3단계 | boot.sh:12-24 는 01→02→**fix-cluster-ip-drift.sh**→03 | 추가 |
| MED | 04-code-navigation-guide.md:175-179 | 새 클러스터는 clusters.json 1개만 수정 | 07~17 스크립트에 클러스터명 하드코딩 (위 01 LOW 항목 근거) | 정정 |
| MED | 04-code-navigation-guide.md:302-303,317 | `doc/learning/`, `doc/bug-reports/` | `doc/` 없음 → `docs/bug-reports/`, 학습문서는 `LEARN/` | 경로 정정 |
| LOW | 04-code-navigation-guide.md:96 | 11단계: metrics-server + HPA + PDB (dev+staging) | HPA/PDB는 dev만, staging은 metrics-server만 | 정정 |
| LOW | 04-code-navigation-guide.md:121,124 | 06-install-cilium.sh 11줄, install_cilium() 157행 | 16줄, 173행 (scripts/lib/k8s.sh:173) | 갱신 |
| LOW | 04-code-navigation-guide.md:187,194-197 | CPU top 명령은 collectors/ssh.ts | `top -bn1`은 dashboard/server/collector.ts:39 에서 실행, ssh.ts는 커넥션 풀 | 정정 |
| LOW | 04-code-navigation-guide.md:208 | targetAverageUtilization: 50 | autoscaling/v2 `averageUtilization: 50` (nginx-hpa.yaml:19) | 정정 |
| LOW | 04-code-navigation-guide.md:227-231 | 네트워크 정책 5개 나열 | 12개 파일 | 갱신 |

### 1.9 docs/analysis/05-data-flow.md

| 심각도 | doc:line | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 05-data-flow.md:335-338,375-384 | PodCrashLooping expr `rate(kube_pod_container_status_restarts[5m]) > 0`, severity critical; 표: NodeNotReady 2분, PodCrashLooping critical, PodOOMKilled critical, HighPodRestartRate 15분 | 실제: CrashLooping `rate(..._restarts_total[15m])*60*15 > 5`, warning(prometheus-rules.yaml:55-59); NodeNotReady for 5m(:36); OOMKilled warning(:69); HighPodRestartRate for 0m(:76). critical은 NodeNotReady 하나 | 표·스니펫 정정 |
| HIGH | 05-data-flow.md:311-370 (알림 파이프라인 전반) | Pod 문제 → Prometheus → 알림 | Prometheus는 platform만 감시 → dev 데모앱 CrashLoop은 감지 불가 | 범위 명시 |
| MED | 05-data-flow.md:348,357 | repeat_interval 4h | 12h (monitoring-values.yaml:70) | 정정 |
| MED | 05-data-flow.md:268,306 | PDB minAvailable 2 때문에 스케일다운 시 한 번에 1개씩 제거 | PDB는 HPA 축소를 제한하지 않음; scaleDown policy 없음 → 안정화 120초 후 한 번에 축소 가능 | 정정 |
| MED | 05-data-flow.md:200-210 | hubble-relay가 여러 노드 플로우 수집 → 대시보드가 hubble observe | 대시보드는 relay가 아니라 cilium agent pod `items[0]` 하나에 exec (hubble.ts:26-34) → 해당 노드 플로우만 | 정정 |
| LOW | 05-data-flow.md:324 | Prometheus 15초 scrape | scrapeInterval 미설정 → 차트 기본 30s (job-mapping:124는 30초로 상이) | 30초로 통일 |
| LOW | 05-data-flow.md:241 | k6 Job 100 VUs | 대시보드 프리셋은 10~200 VU (TestingPage.tsx:22-121); 100은 k6-loadtest.yaml:12 한정 | 명시 |
| LOW | 05-data-flow.md:391 | 설치: Bash/Terraform → … → 모니터링/CI/CD | 13~17 단계 누락 | 갱신 |

### 1.10 docs/analysis/README.md

| 심각도 | doc:line | 주장 | 실제 | 수정 제안 |
|---|---|---|---|---|
| LOW | README.md:15 | 오픈소스 도구 16개 | 03 본문 17개, 실제 설치 도구 21개+ | 갱신 |

---

## 2. 문서 간 모순 요약

- 오픈소스 개수: 03(16개) / presentation(20+, 28종) / job-mapping(30개+) / portfolio(21개 도구 문서).
- 클러스터/VM 수: docs/* (4/10) vs portfolio/* (6/14).
- HPA 대상: job-mapping 6개 vs 5개 (동일 문서 내).
- Prometheus scrape 주기: 05(15초) vs job-mapping·portfolio(30초).
- repeat_interval: 05(4h) vs 코드(12h).
- 골든 이미지 스크립트 경로: 02(scripts/install/) vs job-mapping·presentation(scripts/, 정답).

## 3. 전반적으로 구버전인 문서

- **docs/analysis/01, 03, 04, 05**: 12단계 시절 구조 기준. 13~17단계(Sealed Secrets, RBAC/Gatekeeper, Backup, Quota, Harbor) 및 fix-cluster-ip-drift.sh, `doc/`→`docs/`, LEARN/ 등 반영 안 됨.
- **docs/presentation.md**: 파이프라인 도해 12단계, 도구 목록에 13~17단계 도구 없음.
- **portfolio/README.md, slides.md**: 반대로 **미머지 브랜치(origin/codex-remediation) 기준** — main 코드와 수치·구성(6 클러스터/14 VM, 144 커밋, 791 캡처, k8s.sh 수정, codex/BUG-REPORT-cks-build.md)이 불일치.

## 4. 공통 근본 이슈 (여러 문서가 "동작한다"고 주장하나 코드가 연결하지 않음)

1. ArgoCD Application / Jenkins 파이프라인 — 매니페스트만 있고 적용 코드 없음.
2. 멀티클러스터 관제 — Prometheus/Loki가 platform만 수집.
3. staging/prod 워크로드 — 없음 (데모앱·HPA·PDB 모두 dev).
4. 백업/DR — etcdctl 미설치, Velero MinIO 미배포, 실패는 `|| true`/`log_warn`로 은폐.
5. 정량 성과(67%, <10ms, 수 분 내 무손실, 100% 통과) — 측정 근거 없음.
