# AI 의심사례 보고

> [Claude 작성] 2026-12-17 · 기준 커밋 `main` `0556199`
>
> AI(Claude)가 **코드만 읽고** 문제로 의심한 항목을 모은 보고서임.
> 작성 환경이 Linux라 클러스터·대시보드를 실제로 돌려보지 못했음. **여기 적힌 것은 확정된 버그가 아님.**
> Mac에서 각 항목의 확인 명령을 돌려 판정란을 채운 뒤, 고칠지 여부를 결정함.

## 판정 방법

| 판정 | 의미 |
|---|---|
| ✅ 확인됨 | 명령 결과가 "의심이 맞을 때"와 일치함. 수정 대상 |
| ❌ 오탐 | 결과가 "의심이 틀릴 때"와 일치함. AI 판단 오류로 기록 |
| ⚠️ 부분 | 일부만 재현되거나 조건부로 발생함. 비고에 조건 기록 |
| ⬜ 미확인 | 아직 돌려보지 않음 |

- 명령의 `kubeconfig/<클러스터>.yaml`은 레포 루트 기준 경로임 (`scripts/lib/common.sh:97-99`).
- VM IP는 `tart ip <VM이름>`으로 구함. 예: `DEV_W=$(tart ip dev-worker1)`, `PLAT_W=$(tart ip platform-worker1)`.
- 모든 확인 명령은 **조회 전용**임(`--dry-run=server` 포함). 단, S-03·S-07은 대시보드에서 테스트를 실행하므로 demo 네임스페이스에 k6 Job이 생김.

## 요약

| ID | 분류 | 의심 내용 | 확신도 | 판정 |
|---|---|---|---|---|
| S-01 | 코드 버그 | 새로 설치하면 Phase 14에서 install.sh가 중단됨 | 높음 | ⬜ |
| S-02 | 코드 버그 | Harbor containerd 설정이 없는 포트 30500을 가리킴 | 높음 | ⬜ |
| S-03 | 코드 버그 | 대시보드 Cascade 테스트 3종이 실행 즉시 실패함 | 높음 | ⬜ |
| S-04 | 코드 버그 | demo.sh가 대시보드 주소를 5173으로 안내·오픈함 (실제 3000) | 높음 | ⬜ |
| S-05 | 코드 버그 | Jenkins 스모크 테스트의 Keycloak health 확인이 항상 DOWN | 중간 | ⬜ |
| S-06 | 런타임 의심 | STRICT mTLS 때문에 NodePort 외부 접속(30080/30880)이 거부됨 | 중간 | ⬜ |
| S-07 | 런타임 의심 | 사이드카 없는 대시보드 k6 Pod의 요청이 거부되어 부하 테스트가 전부 오류 | 중간 | ⬜ |
| S-08 | 런타임 의심 | httpbin에서 나가는 연결(postgres·rabbitmq·keycloak)이 정책상 차단됨 | 높음 | ⬜ |
| S-09 | 런타임 의심 | dev LimitRange 최소값 때문에 Istio 사이드카가 붙은 Pod 생성이 거부됨 | 낮음 | ⬜ |
| S-10 | 미완성 기능 | etcd 백업이 etcdctl 부재로 매번 실패함 | 높음 | ⬜ |
| S-11 | 미완성 기능 | Velero 백업 저장소(MinIO)가 없어 백업이 안 됨 | 높음 | ⬜ |
| S-12 | 미완성 기능 | ArgoCD Application·Jenkins 파이프라인이 클러스터에 등록되지 않음 | 높음 | ⬜ |
| S-13 | 미완성 기능 | Prometheus·Promtail이 platform 클러스터만 수집함 | 높음 | ⬜ |
| S-14 | 미완성 기능 | Sealed Secrets가 platform에만 있고, 데모 시크릿은 평문 Secret | 높음 | ⬜ |
| S-15 | 환경 의존 | terraform.tfvars의 project_root가 개인 경로로 고정됨 | 중간 | ⬜ |
| S-16 | 런타임 의심 | PDB 때문에 shutdown-all.sh의 drain이 실패함 | 낮음 | ⬜ |

## 상세

### S-01 · Phase 14에서 설치 중단

- **근거**
  - `scripts/install/14-install-rbac-gatekeeper.sh:2` — `set -euo pipefail`
  - 같은 파일 `:10-14` — 4개 클러스터 전부에 `manifests/rbac/developer-rolebinding.yaml` 적용
  - `manifests/rbac/developer-rolebinding.yaml:5` — `namespace: demo`
  - demo 네임스페이스는 dev에서만 생성됨: `10-install-network-policies.sh:5,8`, `12-install-istio.sh:5,39`
- **추론**: platform/staging/prod에서 `namespaces "demo" not found`로 실패 → 스크립트 종료 → Gatekeeper, Phase 15~17(백업·쿼터·Harbor) 미설치.
- **Mac 확인**
  ```bash
  kubectl --kubeconfig kubeconfig/platform.yaml get ns demo
  kubectl --kubeconfig kubeconfig/platform.yaml apply --dry-run=server -f manifests/rbac/developer-rolebinding.yaml
  # 기존 설치가 끝까지 갔는지
  kubectl --kubeconfig kubeconfig/platform.yaml get ns velero harbor
  kubectl --kubeconfig kubeconfig/dev.yaml get constraints
  ```
- **의심이 맞을 때**: dry-run이 `namespaces "demo" not found`. (새 설치 로그에서 Phase 14 이후가 없음)
- **의심이 틀릴 때**: dry-run 성공, 또는 platform에 demo 네임스페이스가 다른 경로로 존재함.
- **비고**: 기존 환경이 수동 조치로 끝까지 설치됐을 수 있음. 확실히 보려면 새 설치 로그 확인 필요.
- **판정**: ⬜

### S-02 · Harbor 포트 불일치 (30400 vs 30500)

- **근거**: `manifests/harbor-values.yaml:6` NodePort 30400 · `scripts/install/17-install-harbor.sh:40-44` containerd `certs.d/<IP>:30500` · `:59,:64` 안내도 30500.
- **Mac 확인**
  ```bash
  PLAT_W=$(tart ip platform-worker1)
  curl -s -o /dev/null -w "30400 → %{http_code}\n" http://$PLAT_W:30400/v2/
  curl -s -o /dev/null -w "30500 → %{http_code}\n" http://$PLAT_W:30500/v2/
  kubectl --kubeconfig kubeconfig/platform.yaml -n harbor get svc | grep -i nodeport
  ```
- **의심이 맞을 때**: 30400은 200/401, 30500은 000(연결 불가). Service에 30500 없음.
- **의심이 틀릴 때**: 30500도 응답함.
- **판정**: ⬜

### S-03 · Cascade 테스트 즉시 실패

- **근거**
  - 프리셋은 `scalingConfig`만 보냄: `dashboard/src/pages/TestingPage.tsx:86-130`
  - 서버는 `scaling-test`일 때만 `scalingConfig`를 넘김: `dashboard/server/jobs.ts:115`
  - `cascade-test`는 `config`(undefined)를 받아 `config.vus`에서 TypeError: `jobs.ts:219-220, 318-319`
- **Mac 확인** (대시보드 실행 중)
  ```bash
  curl -s -X POST localhost:3001/api/tests/run -H 'content-type: application/json' \
    -d '{"type":"cascade-test","cluster":"dev","scalingConfig":{"vus":30,"duration":"60s"}}'
  curl -s localhost:3001/api/tests/status
  ```
  또는 Testing 페이지에서 "Cascade — Light" 실행.
- **의심이 맞을 때**: 응답·상태에 `Cannot read properties of undefined (reading 'vus')` 또는 즉시 failed.
- **의심이 틀릴 때**: k6 Job이 생성되고 running으로 진행됨.
- **판정**: ⬜

### S-04 · 대시보드 주소 5173 안내

- **근거**: `dashboard/vite.config.ts:8` port 3000 · `dashboard/server/index.ts:10` 3001 · `scripts/demo.sh:74,189` 5173 출력 · `:210` 5173 오픈.
- **Mac 확인**
  ```bash
  ./scripts/demo.sh   # 출력·열린 브라우저 주소 확인
  lsof -nP -iTCP:3000,3001,5173 -sTCP:LISTEN
  ```
- **의심이 맞을 때**: 3000·3001만 LISTEN, 브라우저가 5173에서 연결 실패.
- **의심이 틀릴 때**: 5173에서 대시보드가 열림.
- **판정**: ⬜

### S-05 · Jenkins 스모크 테스트의 Keycloak health

- **근거**: `manifests/jenkins/demo-pipeline.yaml:254` `:30880/health/ready` · `manifests/demo/keycloak-app.yaml:50-57` health는 관리 포트 9000.
- **Mac 확인**
  ```bash
  DEV_W=$(tart ip dev-worker1)
  curl -s -o /dev/null -w "%{http_code}\n" http://$DEV_W:30880/health/ready
  ```
- **의심이 맞을 때**: 404 (또는 S-06 때문에 000).
- **의심이 틀릴 때**: 200.
- **비고**: 이 파이프라인은 어떤 스크립트도 등록하지 않음(S-12). 현재 실제 영향은 없음.
- **판정**: ⬜

### S-06 · STRICT mTLS vs NodePort 외부 접속

- **근거**: `manifests/istio/peer-authentication.yaml` demo 네임스페이스 `STRICT` · demo에 사이드카 주입(`12-install-istio.sh:40`) · 외부 접속은 Gateway를 거치지 않고 NodePort 30080/30880으로 직접 들어감.
- **추론**: 사이드카 없는 클라이언트의 평문 요청은 STRICT에서 거부되는 것이 Istio 기본 동작.
- **Mac 확인**
  ```bash
  DEV_W=$(tart ip dev-worker1)
  curl -s -o /dev/null -w "nginx 30080 → %{http_code}\n" http://$DEV_W:30080/
  curl -s -o /dev/null -w "keycloak 30880 → %{http_code}\n" http://$DEV_W:30880/
  ```
- **의심이 맞을 때**: 000 또는 connection reset.
- **의심이 틀릴 때**: 200 (예외 설정이나 다른 경로가 있음).
- **판정**: ⬜

### S-07 · 대시보드 k6 Pod 요청 거부

- **근거**: `dashboard/server/jobs.ts:294,395,434` k6/stress Job에 `sidecar.istio.io/inject: "false"` · 대상은 STRICT mTLS 네임스페이스의 nginx/httpbin.
- **Mac 확인**: Testing 페이지에서 "Light Load"(nginx) 실행 → 결과의 에러율 확인. 또는:
  ```bash
  kubectl --kubeconfig kubeconfig/dev.yaml -n demo logs job/<k6-job-이름> | grep -E "http_req_failed|checks"
  ```
- **의심이 맞을 때**: `http_req_failed` 100% 근처.
- **의심이 틀릴 때**: 에러율 0% 근처.
- **판정**: ⬜

### S-08 · httpbin 나가는 연결 차단

- **근거**: default-deny가 egress를 DNS만 허용 · httpbin용 egress 허용 정책 없음(`manifests/network-policies/`) · 수신 측(postgres·rabbitmq·keycloak)에만 ingress 허용 있음.
- **Mac 확인**
  ```bash
  K="kubectl --kubeconfig kubeconfig/dev.yaml -n demo"
  $K exec deploy/httpbin -c httpbin -- python3 -c "import socket;socket.create_connection(('postgres',5432),3);print('OK')"
  # 또는 Hubble로 DROP 확인
  hubble observe -n demo --from-label app=httpbin --verdict DROPPED --last 20
  ```
- **의심이 맞을 때**: timeout, Hubble에 `DROPPED (Policy denied)`.
- **의심이 틀릴 때**: `OK`.
- **판정**: ⬜

### S-09 · LimitRange 최소값 vs Istio 사이드카

- **근거**: `manifests/resource-quotas/limitrange-dev.yaml:19-21` 컨테이너 min cpu 50m / memory 64Mi · Istio init/proxy 기본 요청이 이보다 작을 수 있음.
- **Mac 확인**
  ```bash
  K="kubectl --kubeconfig kubeconfig/dev.yaml -n demo"
  $K get pod -l app=nginx-web -o jsonpath='{range .items[0].spec.initContainers[*]}{.name} {.resources}{"\n"}{end}'
  $K rollout restart deploy/nginx-web && $K rollout status deploy/nginx-web --timeout=120s
  $K get events --field-selector reason=FailedCreate | tail
  ```
- **의심이 맞을 때**: `FailedCreate ... minimum cpu usage per Container is 50m`.
- **의심이 틀릴 때**: 재시작 정상 완료.
- **비고**: 확인 명령이 nginx-web을 재시작함(가용성 영향 작음).
- **판정**: ⬜

### S-10 · etcd 백업 실패

- **근거**: `scripts/install/15-install-backup.sh:46-80` backup.sh가 `etcdctl` 사용 · etcdctl 설치 코드 없음(`scripts/lib/k8s.sh`) · 초기 실행 실패는 `log_warn`으로 넘어감(:78).
- **Mac 확인** (각 master에서)
  ```bash
  ssh <user>@$(tart ip dev-master) 'which etcdctl; ls -l /opt/etcd-backup/; sudo tail -5 /var/log/etcd-backup.log'
  ```
- **의심이 맞을 때**: etcdctl 없음, 스냅샷 파일 없음, 로그에 `etcdctl: command not found`.
- **의심이 틀릴 때**: `etcd-snapshot-*.db` 존재.
- **판정**: ⬜

### S-11 · Velero 저장소 없음

- **근거**: `manifests/velero-values.yaml:2-9` s3Url `minio.velero.svc:9000` · MinIO 배포 코드 없음 · 스케줄 적용 실패는 `|| true`(`15-install-backup.sh:84`) · Velero는 platform에만, demo는 dev에 있음.
- **Mac 확인**
  ```bash
  K="kubectl --kubeconfig kubeconfig/platform.yaml -n velero"
  $K get backupstoragelocation,schedules,backups
  $K get svc | grep -i minio
  ```
- **의심이 맞을 때**: BSL `Unavailable`, minio 서비스 없음, backup 없음 또는 Failed.
- **의심이 틀릴 때**: BSL `Available`, 백업 Completed.
- **판정**: ⬜

### S-12 · ArgoCD·Jenkins 미연결

- **근거**: `manifests/argocd/demo-app.yaml`, `manifests/jenkins/demo-pipeline.yaml`을 apply하는 스크립트 없음(`git grep` 0건) · `dev-cluster` 등록 단계 없음 · 데모 앱은 Phase 11 `kubectl apply`로 직접 배포됨.
- **Mac 확인**
  ```bash
  kubectl --kubeconfig kubeconfig/platform.yaml -n argocd get applications
  kubectl --kubeconfig kubeconfig/platform.yaml -n argocd get secret -l argocd.argoproj.io/secret-type=cluster
  # Jenkins UI에서 demo-pipeline 잡 존재 여부
  ```
- **의심이 맞을 때**: Application 없음, 등록된 클러스터 시크릿 없음, Jenkins 잡 없음.
- **의심이 틀릴 때**: `demo-apps` Application이 Synced/Healthy.
- **판정**: ⬜

### S-13 · 모니터링이 platform만 수집

- **근거**: kube-prometheus-stack·loki-stack이 platform에만 설치 · federation/remote_write/추가 scrape 설정 없음(`manifests/monitoring-values.yaml`).
- **Mac 확인**
  ```bash
  kubectl --kubeconfig kubeconfig/dev.yaml get pods -A | grep -E "node-exporter|promtail" || echo "dev에 수집기 없음"
  # Grafana/Prometheus Targets에서 dev 노드 IP가 보이는지
  ```
- **의심이 맞을 때**: dev에 수집기 없음, Targets에 platform 노드만.
- **의심이 틀릴 때**: dev 노드 메트릭·로그가 조회됨.
- **판정**: ⬜

### S-14 · Sealed Secrets 실체

- **근거**: 컨트롤러는 platform에만(`13-install-sealed-secrets.sh:5`) · `manifests/sealed-secrets/*.yaml`은 평문 `kind: Secret`(stringData).
- **Mac 확인**
  ```bash
  kubectl --kubeconfig kubeconfig/dev.yaml get crd sealedsecrets.bitnami.com
  git grep -n "^kind:" manifests/sealed-secrets/
  ```
- **의심이 맞을 때**: dev에 CRD 없음, 파일은 `kind: Secret`.
- **의심이 틀릴 때**: dev에 CRD 존재, `kind: SealedSecret`.
- **판정**: ⬜

### S-15 · terraform.tfvars 고정 경로

- **근거**: `terraform/terraform.tfvars` `project_root = "/Users/ywlee/sideproejct/tart-infra"`.
- **Mac 확인**
  ```bash
  grep project_root terraform/terraform.tfvars; pwd
  cd terraform && terraform plan -out=/dev/null 2>&1 | tail -5
  ```
- **의심이 맞을 때**: 현재 레포 경로와 다르고 plan에서 경로 오류.
- **의심이 틀릴 때**: 작성자 Mac에서는 경로가 일치함(→ 다른 사람 환경에서만 문제).
- **판정**: ⬜

### S-16 · PDB와 drain

- **근거**: `scripts/shutdown-all.sh:33-35` drain `--timeout=60s` 실패 시 경고만 · demo에 PDB 존재(minAvailable). 레플리카가 적은 상태면 eviction이 막힐 수 있음.
- **Mac 확인**: `./scripts/shutdown-all.sh` 실행 로그에서 `Failed to drain` 여부.
- **의심이 맞을 때**: dev 워커에서 `Failed to drain`, 로그에 `Cannot evict pod as it would violate the pod's disruption budget`.
- **의심이 틀릴 때**: 모든 워커 drain 성공.
- **비고**: 클러스터를 내리는 명령이므로 테스트를 마칠 때 실행.
- **판정**: ⬜

## 문서 불일치 (실행 불필요)

README·docs·LEARN·portfolio·codex·HUMAN 문서 69개를 코드와 대조한 결과임. 클러스터 실행 없이 코드로 판정 가능한 항목이라 위 사례와 분리함.

| 대상 | HIGH | MED | LOW | 상세 |
|---|---|---|---|---|
| README · dashboard/README · docs 핵심 | 11 | 25 | 10 | [A](./문서감사상세/A-readme-docs.md) |
| docs/analysis · presentation · portfolio | 24 | 52 | 24 | [B](./문서감사상세/B-analysis-portfolio.md) |
| LEARN 01~08 | 6 | 23 | 14 | [C](./문서감사상세/C-learn-01-08.md) |
| LEARN 09~15 · STUDY_PLAN · presentation | 29 | 37 | 23 | [D](./문서감사상세/D-learn-09-15.md) |
| LEARN/guide | 20 | 27 | 19 | [E](./문서감사상세/E-learn-guide.md) |
| HUMAN · codex · evaluation · bug-reports | 4 | 8 | 16 | [F](./문서감사상세/F-human-codex-reports.md) |

- 같은 원인이 여러 문서에 반복되어 근본 원인은 약 15개임. 위 S-10~S-14(미연결·미완성 기능을 동작하는 것처럼 서술)가 대부분을 차지함.
- portfolio/README·slides는 main이 아니라 미머지 브랜치 `codex-remediation` 기준 수치(6 클러스터 / 14 VM 등)임.
- 상세 보고서도 AI(검토 에이전트 6개)가 작성했음. 일부 항목은 오탐일 수 있음.
- 범위 제외: `certification/`, `k8scert/` (도구 일반 학습 자료).

## 판정 후 처리

1. 각 사례의 **판정**란을 채움.
2. ✅ 항목만 수정 대상으로 확정함. 코드 수정인지 문서 수정인지 함께 결정함.
3. ❌ 항목은 지우지 않고 남겨 AI 오판 사례로 기록함.
