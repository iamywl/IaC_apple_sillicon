# 문서 감사 보고서 — LEARN/09~15, LEARN/README.md, STUDY_PLAN.md, presentation.md

기준: 저장소 코드(`config/clusters.json`, `manifests/**`, `scripts/**`, `dashboard/**`, `terraform/**`). 클러스터는 실행하지 않았음.
"(추론)" 표시는 코드 조합으로 도출했지만 실제 클러스터에서 확인하지 못한 항목이다.

## 0. 코드 자체의 결함(문서가 "동작한다"고 서술하는 기능의 전제를 깨는 것)

| 심각도 | 위치 | 내용 | 근거 |
|---|---|---|---|
| HIGH | dashboard/server/jobs.ts:115,219-220,318-319 | Cascade 프리셋 3종은 `scalingConfig`만 보내고 `config`는 undefined다. 서버는 `scaling-test`일 때만 scalingConfig를 넘기므로 cascade는 `generateCascadeK6JobYaml(id, undefined)` → `config.vus`에서 TypeError가 나고 테스트는 즉시 `failed`가 된다. 문서(09:868-886, 10:1113, 11:321-366, 497-507)는 Cascade가 동작한다고 서술한다. | jobs.ts:115 `type === 'scaling-test' ? scalingConfig : config`; TestingPage.tsx:86-129 (cascade 프리셋에 config 없음), :255 |
| HIGH | scripts/demo.sh:74-75,189-190,210 | demo.sh가 "Frontend: localhost:5173 / Backend: localhost:3000"을 출력하고 브라우저로 5173을 연다. 실제 Vite는 3000(strictPort), Express는 3001이다. 문서들이 5173을 그대로 따라 적었다(아래 표 참조). | dashboard/vite.config.ts:8-9, dashboard/server/index.ts:10 |
| HIGH (추론) | manifests/istio/peer-authentication.yaml + scripts/install/12-install-istio.sh:93-97 | demo 네임스페이스 전체에 STRICT mTLS를 걸고 모든 Deployment를 사이드카 주입 상태로 재시작한다(nginx-web, httpbin, redis, rabbitmq). 그러면 (a) 브라우저→NodePort 30080(nginx) 평문 요청, (b) 사이드카가 없는 대시보드 k6 Job(jobs.ts:294 `sidecar.istio.io/inject: "false"`)→nginx/httpbin 평문 요청이 거부된다. portLevelMtls 예외가 없다. | peer-authentication.yaml `mode: STRICT`; keycloak/postgres만 inject=false(keycloak-app.yaml:18, postgres-app.yaml:18) |
| HIGH | manifests/network-policies/allow-nginx-to-httpbin.yaml + jobs.ts:10-36 | httpbin의 ingress는 `app: nginx-web`에서 오는 것만 허용한다. 대시보드가 만드는 `allow-sre-tests` CNP는 k6 Pod 자신의 ingress/egress만 열 뿐, 목적지(httpbin)의 ingress 정책은 바꾸지 않는다. 그래서 "Httpbin API" 프리셋과 cascade의 httpbin 요청은 DROPPED된다. | allow-nginx-to-httpbin.yaml `endpointSelector app: httpbin`, `fromEndpoints app: nginx-web` |
| MED | manifests/argocd/demo-app.yaml, manifests/jenkins/demo-pipeline.yaml | 두 파일 모두 어떤 스크립트도 apply하지 않는다(grep 결과 0건). ArgoCD에 `dev-cluster`를 등록하는 코드(`argocd cluster add`)도 없다. 따라서 Jenkins→ArgoCD→dev/staging/prod 흐름은 연결돼 있지 않다. | `grep -rn "argocd/demo-app\|demo-pipeline\|cluster add" scripts terraform` → 없음 |
| MED | dashboard/src/components/common/GaugeChart.tsx:13 | (문서 불일치 참조용) 게이지 색 임계값은 70/90%이고 Recharts가 아닌 순수 SVG다. | — |
| LOW | scripts/build-golden-image.sh:30-34 vs scripts/lib/k8s.sh:188 | 골든 이미지는 Cilium v1.16.5 이미지를 미리 받아 두는데, 실제 helm 설치는 `--version` 없이 최신 차트를 받는다. 버전이 어긋나면 미리 받은 캐시는 쓰이지 않는다. | — |

## 1. LEARN/09-demo-apps.md

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 09:531 | keycloak 이미지 `quay.io/keycloak/keycloak:latest` | `quay.io/keycloak/keycloak:26.1` (manifests/demo/keycloak-app.yaml:22) | 26.1로 수정 |
| HIGH | 09:556, 703, 714 | keycloak memory limit 768Mi | `1Gi` (keycloak-app.yaml:47) | 1Gi로 수정 |
| HIGH | 09:560,566,655,662 | readiness/liveness probe 포트 8080 | 포트 `9000`(관리 포트) (keycloak-app.yaml:51,57) | 9000으로 수정하고, KC 관리 포트 설명 추가 |
| HIGH | 09:567,649,663 | livenessProbe initialDelaySeconds 60 | `120` (keycloak-app.yaml:58) | 120으로 수정 |
| MED | 09:509-583, 330-382 | keycloak/postgres 인용 YAML | 실제 매니페스트에는 `sidecar.istio.io/inject: "false"` annotation이 있다 (keycloak-app.yaml:17-18, postgres-app.yaml:17-18). 인용 블록에서 빠졌다. | annotation을 포함하고 이유(Istio 제외)를 설명 |
| HIGH | 09:782-787, 792 | nginx HPA scaleDown `policies: Pods 1 / 60s` | scaleDown에는 `stabilizationWindowSeconds: 120`만 있고 policies가 없다 (manifests/hpa/nginx-hpa.yaml) | 존재하지 않는 policies 블록을 삭제하고 "60초마다 1개씩" 설명을 고침 |
| HIGH | 09:820-836, 850 | 대시보드 k6가 `k6 run --out json`, `/scripts/test.js`, `/results/output.json`으로 실행 | jobs.ts:300 `k6 run --summary-trend-stats ... /scripts/loadtest.js`. JSON 출력은 없고 `kubectl logs` 텍스트를 파싱한다(jobs.ts:534-542, parsers/k6.ts). manifests/demo/k6-loadtest.yaml:49는 `k6 run /scripts/loadtest.js`, VU 100, 60s다. | 실제 command와 파일명으로 교체하고 "로그 텍스트 파싱"으로 고침 |
| MED | 09:863 | Httpbin API 프리셋 30s | 20s (TestingPage.tsx:44-46) | 20s |
| HIGH | 09:868-886 | Cascade 테스트가 4개 HPA의 연쇄 반응을 관측 | (1) 코드 버그로 cascade는 즉시 실패한다(0절). (2) httpbin은 redis/postgres를 호출하지 않으므로(kong/httpbin 순정 이미지) redis/postgres HPA는 부하를 받지 않는다. | 버그 수정 후 서술하고, "redis/postgres에는 부하가 전파되지 않음"을 명시 |
| MED | 09:174, 48, 82-92, 616-618 | nginx가 API 요청을 httpbin으로 프록시하고, httpbin이 redis/postgres/rabbitmq를 사용 | nginx:alpine은 기본 설정 그대로이고 proxy 설정용 ConfigMap이 없다(nginx-app.yaml). httpbin은 외부 의존이 없다. 서비스 간 실제 호출은 없고 네트워크 정책만 "허용"으로 정의돼 있다. 또한 redis로 가는 허용 정책은 httpbin→redis가 아니라 **nginx→redis**다(allow-nginx-to-redis.yaml). | "논리적 아키텍처(정책상 허용 경로)"임을 명시하고 redis 화살표를 nginx→redis로 고침 |
| MED | 09:905-912 | stress Job `command: ["stress-ng", ...]` | `args: [...]` (stress-test.yaml:14) | args로 수정 |
| MED | 09:918-919 | 메모리 스트레스 `--vm 1 --vm-bytes 128M --timeout 30s` | stress-test.yaml:36은 `--vm 2 --vm-bytes 128M --timeout 60s` | 수정 |
| MED (추론) | 09:839-853 | k6-loadtest.yaml을 Job으로 실행해 HPA 관찰(11-install-hpa.sh:51의 안내와 같음) | 이 Job에는 `sre-test` 라벨이 없어 default-deny egress(DNS만 허용)에 걸리고, inject=false가 없어 사이드카가 붙어 Job이 끝나지 않는다. | 수동 Job에도 라벨과 annotation을 추가하거나 문서에 주의사항을 적음 |
| LOW | 09:964-966 | `server/jobs.ts` 경로 | 실제 경로는 `dashboard/server/...` | 접두어 추가 |

## 2. LEARN/10-dashboard.md

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 10:114, 367, 370, 464, 526 | 프론트엔드 포트 5173 / `localhost:5173` 접속 | Vite port 3000, strictPort (vite.config.ts:8-9). 같은 문서의 10:65, 207, 249, 1335, 1339는 3000이라고 해 자기모순이다. | 전부 3000으로 통일 |
| MED | 10:968 | `/api/health`를 Header가 사용 | src에서 /api/health 호출 없음(grep). demo.sh:176만 사용한다. | "demo.sh 기동 확인용"으로 수정 |
| LOW | 10:970-974 | traffic 10초, scaling 5초 주기, Scaling 페이지가 `/api/scaling` 사용 | 프론트 폴링: Traffic 5s(TrafficPage.tsx:80-83), Scaling·Testing·Analysis는 `/api/scaling/:cluster`를 3s로 폴링(ScalingPage.tsx:18). `/api/scaling`(전체)은 어느 페이지도 쓰지 않는다. | 서버 수집 주기와 프론트 폴링 주기를 구분해 표기 |
| MED | 10:1094, 1128 | SparkLine 10포인트 히스토리 | App.tsx:13 `MAX_HISTORY = 60`, VmNetworkStats는 slice 없이 전달한다. 10:1062는 60이라고 해 자기모순이다. | 60으로 수정 |
| MED | 10:1127 | GaugeChart = Recharts PieChart, 60/80% 임계값 | 순수 SVG circle이고 70/90% 임계값이다 (GaugeChart.tsx:13-35) | 수정 |
| MED | 10:1143-1156 | Overview 예시에서 dev 3 nodes, prod 2 nodes | clusters.json 기준 dev 2노드, prod 3노드 | 수정 |
| MED | 10:1284-1292 | Sidebar에 로고와 클러스터별 링크 ×4 | Sidebar.tsx:3-9 링크는 Overview/Testing/Traffic/Scaling/Analysis 5개뿐이다. 클러스터 링크와 로고는 없다. | 실제 구조로 교체 |
| MED | 10:1222-1227 | Traffic 예시 `httpbin→redis`, `httpbin→postgres` 플로우 | httpbin은 외부를 호출하지 않으므로 이런 플로우는 생기지 않는다. 정책상 redis는 nginx→redis만 허용된다. | 예시를 실제 발생 가능한 플로우로 교체 |
| LOW | 10:1181-1213 | Testing 시나리오 예시와 실행 흐름 | 대체로 맞다. 다만 cascade 버그와 mTLS/정책 차단(0절)으로 실제로는 실패할 수 있다는 언급이 없다. | 주의사항 추가 |

## 3. LEARN/11-load-testing.md

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 11:321-366, 497-507 | Cascade 3종이 동작하고 4개 HPA가 반응 | 0절 버그로 즉시 failed. redis/postgres에는 부하가 전파되지 않는다. | 코드를 수정하거나 문서에 "현재 미동작"을 명시 |
| HIGH | 11:545 | allow-sre-tests가 "클러스터 내부 모든 곳으로의 통신을 허용" | 출발지(k6) egress만 연다. 목적지 ingress 정책은 그대로라서 httpbin(ingress는 nginx-web에서만)으로 가는 요청은 차단된다 (allow-nginx-to-httpbin.yaml). | 목적지 정책도 함께 열어야 함을 설명하고 코드 보완 |
| HIGH (추론) | 11:225-291 등 | k6 Job이 nginx/httpbin에 HTTP 부하를 줌 | k6 Pod는 inject=false(jobs.ts:294)이고 demo 네임스페이스는 STRICT mTLS라서 평문 요청이 사이드카에서 거부된다. 결과는 대부분 에러가 될 가능성이 높다. | PeerAuthentication을 PERMISSIVE로 바꾸거나 k6에 사이드카를 붙이는 방안 서술 |
| LOW | 11:537-538 | DNS 허용 matchLabels `k8s-app: kube-dns`만 | 실제로는 `io.kubernetes.pod.namespace: kube-system`도 함께 있다 (jobs.ts:30-31) | 인용 보완 |
| LOW | 11:63, 513 | "11편에서 설정한 HPA", "10편의 네트워크 정책" | LEARN 기준 HPA는 08편, 네트워크 정책은 04편이다(설치 Phase 11/10과 혼동). | 편 번호 수정 |
| LOW | 11:592 | YAML = ConfigMap + Job | k6는 CNP+ConfigMap+Job, stress는 Job만 생성한다 (jobs.ts:269-316, 419-449) | 보완 |

## 4. LEARN/12-troubleshooting.md

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| MED | 12:115 | 리소스 합계 21 vCPU / 66GB | 메모리 합계는 69632MB = 68GB (clusters.json). 13:66은 68GB라고 해 문서 간 모순이다. | 68GB |
| MED | 12:731 | `docs/learning/troubleshooting.md`가 런북 | 해당 파일 없음(git ls-files). 대신 `LEARN/guide/08-troubleshooting.md`가 있다. | 경로 수정 |
| LOW | 12:153 | ssh_wait_ready 최대 60초 | 40회×3초 = 120초 (scripts/lib/ssh.sh:46-52) | 120초 |
| LOW | 12:364-366 | DROPPED 예시 `nginx-web → redis:6379` | nginx→redis는 allow-nginx-to-redis.yaml과 allow-nginx-egress.yaml로 허용된다. 차단 예시로 부적절하다. | 예: httpbin→redis로 교체 |
| MED (추론) | 12:328, 488 | `curl http://<dev-worker1>:30080`으로 외부 접근 확인 | Istio 설치 후 STRICT mTLS 때문에 평문 NodePort 접근이 거부될 수 있다(0절). | 원인 후보에 "STRICT mTLS" 추가 |
| LOW | 12:541,568 vs 164 | IP 대역 192.168.66.x / 192.168.65.2 / 192.168.64.x 혼용 | 예시 IP가 일관되지 않다 | 하나로 통일 |
| OK | 12:32,58 | `docs/bug-reports/` | 존재함 | — |
| OK | 12:211-212, 389-393 | boot.sh가 SAN 확인 후 인증서·kubeconfig 재생성 | scripts/boot/02-wait-clusters.sh:14-90과 일치 | — |

## 5. LEARN/13-summary.md

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 13:244 | SRE 대시보드 `http://localhost:5173` | 3000 (vite.config.ts:8) | 3000 |
| MED | 13:61 | prod master 2C/3G | 2C/4G (clusters.json prod-master memory 4096) | 4G |
| MED | 13:55-58 | platform worker1에 Prometheus 등, worker2에 Jenkins+ArgoCD 배치 | 어떤 values에도 nodeSelector/affinity가 없다(grep 결과 0건). 스케줄러가 임의로 배치한다. | "배치 고정 아님"으로 수정 |
| MED | 13:276-330, 368-401 | 편 번호(1~4편 인프라, 5~6편 Cilium/Hubble, 9편 AlertManager, 11편 HPA, 12편 Istio, 13편 부하테스트, 14편 트러블슈팅, 15편 Day 0/1/2)와 "11편~12편" 제목 중복 | 실제 LEARN 구성: 04=네트워킹(Cilium+Istio), 05=모니터링, 07=CI/CD, 08=오토스케일링, 11=부하테스트, 12=트러블슈팅, 13=정리. 옛 시리즈 구조가 남은 것으로 보인다. | README 목차 기준으로 다시 매핑 |
| LOW | 13:33, 647 | "15편에 걸쳐", "마지막 편" | 13은 마지막이 아니다(14, 15 존재) | 수정 |
| MED | 13:189-191 | demo.sh가 "Phase 6-12: Cilium ~ Istio" 설치 | install.sh는 Phase 17(Harbor)까지 실행한다 (scripts/install.sh:64-97) | 6-17로 수정 |
| LOW | 13:228, 603 | `cd ~/sideproject/tart-infra`, 루트 `tart-infra/` | 저장소명은 IaC_apple_sillicon | 일반화 |
| MED (추론) | 13:552 | `open http://<dev-worker1>:30080` Nginx 데모 | STRICT mTLS로 평문 접근이 거부될 수 있음 | 주의사항 |
| OK | 13:66, 93-111, 543, 549 | 10VM/21vCPU/68GB, 17 Phase, AlertManager 30903, Jenkins admin/admin | clusters.json, install.sh, monitoring-values.yaml:55, jenkins-values.yaml:3과 일치 | — |

## 6. LEARN/14-how-to-modify.md

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 14:36 | 클러스터를 추가한 뒤 `./scripts/install.sh`를 돌리면 새 클러스터만 "자동으로 포함하여 처리" | install.sh의 05 단계가 **모든** 클러스터에 `kubeadm reset -f` + `rm -rf /var/lib/etcd`를 실행한다(scripts/lib/k8s.sh:91-99, 05-init-clusters.sh:7-9). 기존 클러스터가 모두 초기화된다. 또 10~17 단계 다수는 `dev`/`platform`이 하드코딩돼 있다. | "전체 재구축됨"을 경고하고 신규 클러스터용 절차를 따로 제시 |
| HIGH | 14:315-337 | 새 단계 템플릿 `scripts/install/13-my-new-step.sh`, `log_phase`, `log_success`, `get_clusters`, `source scripts/install/...` | 13번은 이미 있다(13-install-sealed-secrets.sh). `log_phase`/`log_success`/`get_clusters` 함수는 존재하지 않는다(lib 함수: log_section, log_info, get_cluster_names 등). install.sh는 `bash`로 실행하며 `source`하지 않는다. 템플릿을 그대로 쓰면 실패한다. | `18-...sh`로 바꾸고 `source .../lib/k8s.sh`, `log_section`, `get_cluster_names`, `bash "$SCRIPT_DIR/install/18-..."` 사용 |
| HIGH | 14:352 | `tart run <vm> --no-display` | 플래그는 `--no-graphics`다 (scripts/lib/vm.sh:43, 12:96) | 수정 |
| MED | 14:47 | `"dev-worker1": { "cpu": 4, ... }` | clusters.json은 `nodes[]` 배열에 `{name, role, cpu, memory, disk}` 객체를 둔다 | 실제 스키마로 수정 |
| MED | 14:52-57 | VM 하나를 tart로 재생성하면 끝나는 것처럼 서술 | 재생성된 VM은 노드 준비와 kubeadm join이 안 돼 있다. 클러스터 재가입 절차가 빠졌다. | join 절차 추가 |
| MED | 14:194, 208 | `import MyNewPage from ...`(default export), Sidebar 항목 `{ path: ... }` | 프로젝트는 named export를 쓰고(App.tsx:5-10), Sidebar 키는 `to`다(Sidebar.tsx:3-9). `path`로 넣으면 링크가 동작하지 않는다. | `to`와 named export로 수정 |
| LOW | 14:64-126 | 새 앱 추가 시 정책만 언급 | demo ns의 STRICT mTLS, Gatekeeper(NodePort 경고, limits 경고), ResourceQuota 영향도 언급이 필요하다 | 보완 |

## 7. LEARN/15-tech-stack.md

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 15:468-469 | Dashboard Frontend 5173, Backend 3000 | Frontend 3000, Backend 3001. 같은 문서 15:80, 91과 모순된다. | 수정 |
| HIGH | 15:375 | httpbin HPA max 8 | 6 (manifests/hpa/httpbin-hpa.yaml maxReplicas: 6) | 6 |
| HIGH | 15:361 | keycloak `:latest` | `:26.1` (keycloak-app.yaml:22) | 수정 |
| HIGH | 15:518, 657-722, 917-918 | Jenkins 빌드 → ArgoCD automated sync → dev/staging/prod 배포, kubeconfig 등록된 멀티클러스터 | ArgoCD Application과 Jenkins 파이프라인 매니페스트를 apply하는 스크립트가 없고, 원격 클러스터 등록도 없다(0절). 설치 직후에는 이 흐름이 존재하지 않는다. | "설계/수동 구성 필요"로 명시 |
| HIGH | 15:998-1001, 62, 66 | Prometheus가 (dev의) nginx Pod를 scrape하고 Promtail이 nginx 로그를 Loki로 push, "모든 노드와 Pod" 수집 | kube-prometheus-stack과 loki-stack은 **platform 클러스터에만** 설치된다(07-install-monitoring.sh:170-194). 원격 scrape 설정도 없다(monitoring-values.yaml). dev 워크로드는 수집되지 않는다. | "platform 클러스터만 관측"으로 수정 |
| MED | 15:583, 603, 999 vs 62, 226 | scrape 간격 15초 vs 30초 | 명시 설정 없음 → kube-prometheus-stack 기본값 30s. 문서 안에서 모순된다. | 30초로 통일 |
| MED | 15:344 | allow-istio-sidecars = Ingress, 15000/15006 | 이름은 `allow-istio-control-plane`이다. ingress 15010/15012/15017(istio-system에서), egress 15010/15012/15014와 127.0.0.1의 15001/15006 (allow-istio-sidecars.yaml) | 수정 |
| LOW | 15:334 | default-deny = Ingress 차단 | egress도 DNS만 허용하는 기본 차단이다 (default-deny.yaml) | Ingress+Egress로 수정 |
| MED | 15:480 | Terraform 프로바이더는 `.terraform.lock.hcl`로 재현성 보장 | lock 파일이 커밋돼 있지 않다(git ls-files terraform) | 수정하거나 lock 파일 커밋 |
| MED | 15:763-770, 529-530 | httpbin→Postgres/RabbitMQ/Keycloak, nginx→httpbin/Redis 실제 호출 체인 | 실제 호출 코드나 설정이 없다(09 항목 참조). 정책상 허용 경로일 뿐이다. | "허용 경로"로 표기 |
| MED (추론) | 15:787-797, 981 | Cilium은 L3/L4, Envoy가 L7. 외부 요청에도 "Envoy inbound mTLS 종단" | Cilium 정책에 이미 L7 HTTP 규칙이 있다(allow-nginx-to-httpbin.yaml `rules.http GET`). mTLS로 암호화된 트래픽에는 Cilium L7 HTTP 파싱이 통하지 않아 차단될 가능성이 있다. 브라우저 평문 요청은 STRICT에서 거부된다. | 공존 제약을 정확히 서술 |
| LOW | 15:304, 306 | istio/base가 istio-values.yaml 사용, istio/gateway 설정 파일 = istio-gateway.yaml | base는 `--set defaultRevision=default`만 쓰고, gateway 차트는 `--set service.type=NodePort`만 쓴다. istio-gateway.yaml은 Gateway/VirtualService CR이다 (12-install-istio.sh:67-88) | 수정 |
| LOW | 15:177-179, 481 | Cilium "latest (Helm)" | 맞다. 다만 골든 이미지는 v1.16.5 이미지를 사전 캐시한다(build-golden-image.sh:30). 불일치를 언급해야 한다. | 각주 추가 |
| LOW | 15:367 | k6 manifest = manifests/demo/k6-loadtest.yaml | 대시보드는 이 파일을 쓰지 않고 jobs.ts가 직접 YAML을 생성한다 | 구분 표기 |
| OK | 15:42-47, 158-165, 195-198, 224-264, 272-296, 397-434, 442-445 | K8s 1.31, local-path v0.0.28, 클러스터별 합계, Prometheus 7d/10Gi, Grafana 대시보드 ID, 알림 규칙 8개와 for 값, Hubble UI 31235, 메트릭 목록, Jenkins 플러그인, ArgoCD --insecure, npm 버전 전부, Terraform 프로바이더 버전 | scripts/lib/k8s.sh:8, 08-install-cicd.sh:212, monitoring-values.yaml, prometheus-rules.yaml, hubble-values.yaml, jenkins-values.yaml, argocd-values.yaml, dashboard/package.json, terraform/providers.tf와 일치 | — |

## 8. LEARN/README.md

| 심각도 | doc:line | 주장 | 실제 | 수정 제안 |
|---|---|---|---|---|
| LOW | README 전체 | 목차 | LEARN/presentation.md가 목차에 없다. 링크된 01~15와 guide/는 모두 존재한다. | presentation.md 추가 또는 정리 |

## 9. LEARN/STUDY_PLAN.md

| 심각도 | doc:line | 주장 | 실제 | 수정 제안 |
|---|---|---|---|---|
| LOW | STUDY_PLAN:135 | Day 10 "Grafana 대시보드 접속" 자료 = guide/05-dashboard-guide.md | 05-dashboard-guide는 SRE 대시보드 가이드로 보인다(파일명 기준, 내용 미검토) | 자료 재지정 |
| LOW | STUDY_PLAN:14,27 vs 125-136 | 2주차 "네트워크 & 보안"인데 모니터링(Day 9-10)이 포함되고, 3주차 제목에도 모니터링이 있다 | 주차 제목과 내용이 어긋난다 | 제목 정리 |
| OK | 링크 전부 | guide/00~12, 01~15, ../manifests, ../terraform | 모두 존재(git ls-files) | — |
| OK | STUDY_PLAN:239 | 특권 컨테이너 차단, 라벨 누락 경고 | disallow-privileged=deny, require-app-label=warn과 일치 | — |

## 10. LEARN/presentation.md — 전반적으로 오래됨(구 구조)

| 심각도 | doc:line | 주장 | 실제(코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | pres:122-140 | 17단계 목록(6=워커 조인, 7=Cilium, 8=모니터링, 9=CI/CD, 10=Istio+Kiali, 11=데모앱, 12=HPA+k6, 14=RBAC, 15=Gatekeeper, 16=백업, 17=Quota+Harbor) | 실제: 05 init(조인 포함), 06 Cilium, 07 모니터링, 08 CI/CD, 09 알림, 10 네트워크정책, 11 HPA(+데모앱), 12 Istio, 13 SealedSecrets, 14 RBAC+Gatekeeper, 15 백업, 16 Quota, 17 Harbor (scripts/install/*.sh). Kiali는 어디에도 설치되지 않는다. | 실제 목록으로 교체 |
| HIGH | pres:148-162 | clusters.json 스키마(`master`/`workers` 객체, 4C/8G) | 실제 스키마는 `nodes[]`이고 platform은 2C/4G, 3C/12G, 2C/8G (clusters.json) | 교체 |
| HIGH | pres:242-256 | 카나리 VirtualService: nginx-web stable/canary 90/10 | httpbin v1/v2 80/20과 x-canary 헤더 (manifests/istio/virtual-service.yaml) | 교체 |
| HIGH | pres:371-378 | HPA 범위: nginx 2~10, httpbin 2~8, postgres StatefulSet, redis 1~3, rabbitmq StatefulSet, keycloak 1~2 | nginx 3~10, httpbin 2~6, redis 1~4, postgres 1~4(Deployment), rabbitmq 1~3(Deployment), keycloak은 HPA 없음 (manifests/hpa, manifests/demo) | 교체 |
| HIGH | pres:412-421 | 페이지: Load Test, Jobs | 실제 6페이지: Overview, ClusterDetail, Testing, Traffic, Scaling, Analysis (App.tsx:61-68) | 교체 |
| MED | pres:429 | 30초마다 수집 | 메인 5s, Scaling 5s, Traffic 10s, Services 30s (collector.ts:15-18) | 수정 |
| MED | pres:217-222 | 정책명 allow-dns, nginx-ingress, nginx-to-httpbin(Egress, GET/POST), httpbin-from-nginx | 그런 이름의 파일이 없다. 실제는 allow-*-*.yaml 12개이고 nginx→httpbin은 GET만 허용 (manifests/network-policies) | 교체 |
| MED | pres:299 | 수신자: Slack/Email/PagerDuty | webhook-logger 하나뿐 (monitoring-values.yaml receivers) | 수정 |
| MED | pres:318-335 | Jenkins 7단계: Checkout/Build/Test/Trivy Scan/Harbor Push/Sync/Deploy | demo-pipeline.yaml 단계: Validate Manifests, Security Scan, Deploy to Dev, Wait for Rollouts, Health Check, Integration Test, Smoke Test. 이 파이프라인도 설치 스크립트가 적용하지 않는다. | 교체 |
| MED | pres:349-369 | 데모앱 다이어그램(rabbitmq→keycloak 등) | 정책상 허용 경로와 다르다(keycloak→postgres, httpbin→keycloak 등) | 교체 |
| MED | pres:402 | nginx PDB minAvailable 1 | 2 (pdb-nginx.yaml) | 수정 |
| LOW | pres:305-306 | 알림 예시 `expr: node_cpu_seconds_total > 0.8` | 실제 HighCpuUsage 규칙과 다르고 PromQL로도 무의미하다 | 실제 규칙 인용 |
| MED (추론) | pres:529 | `open http://<dev-worker1>:30080` | STRICT mTLS로 평문 접근이 거부될 수 있음 | 주의 |

## 11. 문서 간 모순 요약
- 대시보드 포트: 10(3000과 5173 혼재), 13(5173), 15(5173/3000과 3000/3001 혼재) ↔ 코드 3000/3001.
- 메모리 합계: 12:115 66GB ↔ 13:66 68GB(정답).
- scrape 간격: 15 안에서 15s와 30s 혼재.
- httpbin HPA max: 09/11 = 6(정답) ↔ 15:375 = 8 ↔ presentation = 8.
- SparkLine 포인트: 10:1062 = 60 ↔ 10:1094/1128 = 10.
- redis 접근 주체: 09 다이어그램 httpbin→redis ↔ 15:337·네트워크 정책 nginx→redis.
