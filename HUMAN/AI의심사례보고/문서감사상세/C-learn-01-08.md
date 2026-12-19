# 감사 보고서 C — LEARN/01 ~ LEARN/08

대상: `LEARN/01-project-overview.md` ~ `LEARN/08-autoscaling.md` (8개, 6,677줄)
기준: 저장소 코드 (config/clusters.json, scripts/**, manifests/**, terraform/**, dashboard/**). 클러스터 실행 불가 환경이므로 런타임 동작은 정적 분석으로만 판단했고, 해당 항목은 "UNVERIFIED(런타임)"로 표기함.

요약: HIGH 6 / MED 23 / LOW 14

전반적 평가
- 인용된 YAML/HPA/PDB/AlertManager/Grafana/Loki/Cilium/Istio 값 자체는 대부분 현재 파일과 일치한다 (08은 거의 정확).
- 문제는 (1) "작동한다"고 서술하지만 실제로는 어떤 스크립트도 적용하지 않는 구성(ArgoCD Application, Jenkins 파이프라인), (2) 모니터링이 4개 클러스터 전체를 본다는 서술, (3) Terraform이 clusters.json을 읽고 Bash와 동일한 인프라를 만든다는 서술, (4) 02/03의 "코드 인용"이 실제 함수와 다른 의사코드라는 점, (5) 01의 시리즈 로드맵/링크가 현재 파일 구성과 맞지 않는 점이다.
- 01-project-overview.md는 수치·로드맵·링크·클러스터별 역할 서술이 여러 곳에서 낡았다 (부분적으로 broadly outdated).

## HIGH

| 심각도 | 문서:줄 | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 07:152-191, 07:227, 07:585-603, 01:459, 01:606, 01:640 | ArgoCD `demo-apps` Application이 dev 클러스터에 GitOps 자동 배포, Git push → Jenkins 감지 → 7단계 → ArgoCD sync로 배포 완료 | `manifests/argocd/demo-app.yaml`, `manifests/jenkins/demo-pipeline.yaml`를 적용하는 스크립트가 없음 (`grep -rn "demo-app.yaml\|demo-pipeline" scripts terraform` 결과 0건). destination `dev-cluster`(demo-app.yaml:13)를 등록하는 `argocd cluster add`도 어디에도 없음. Jenkins values(jenkins-values.yaml)에 job/JCasC/웹훅 정의 없음 → ConfigMap의 Jenkinsfile은 잡이 되지 않음. 파이프라인은 `KUBECONFIG=/kubeconfig/dev.yaml`(demo-pipeline.yaml:18)을 쓰지만 그 볼륨을 마운트하는 설정이 없고, `argocd` CLI가 들어간 에이전트 이미지도 없음. 실제 데모 앱은 Phase 11이 `kubectl apply`로 직접 배포함 (11-install-hpa.sh:25-30) | "예시 매니페스트이며 install.sh는 적용하지 않음"을 명시하고, 수동 연결 절차(Application apply, 클러스터 등록, Jenkins 잡 생성, kubeconfig 마운트)를 적거나 스크립트에 추가 |
| HIGH | 01:588, 01:624 | `argocd cluster add staging --kubeconfig kubeconfig/staging.yaml`, `argocd cluster add prod --kubeconfig kubeconfig/prod.yaml` | `argocd cluster add`의 인자는 kubeconfig 컨텍스트 이름. kubeconfig는 kubeadm admin.conf를 그대로 복사(k8s.sh:122-125)하므로 4개 파일 모두 컨텍스트가 `kubernetes-admin@kubernetes`이며 `staging`/`prod` 컨텍스트는 없음 → 명령 실패 | 컨텍스트 이름 `kubernetes-admin@kubernetes`를 쓰거나 먼저 `kubectl config rename-context`하도록 안내 |
| HIGH | 01:436, 01:582, 01:618, 03:332, 05:682 | "공통 구성(모든 노드): node-exporter, Promtail", "Prometheus가 모든 클러스터의 메트릭을 수집", "10개 VM에 단일 Prometheus로 충분" | kube-prometheus-stack·loki-stack(Promtail 포함)은 platform 클러스터에만 설치 (07-install-monitoring.sh:5,17-29). monitoring-values.yaml에 원격 scrape/federation/additionalScrapeConfigs 없음. dev/staging/prod에는 node-exporter·Promtail 없음 → Prometheus는 platform 3개 VM만 관측 | "모니터링 범위는 platform 클러스터뿐"으로 정정. 공통 구성 목록에서 node-exporter/Promtail 제거 |
| HIGH | 01:243, 01:335-337, 06:201, 06:718-722, 06:761-777 | "모든 스크립트와 Terraform이 clusters.json을 참조", "clusters.json에 노드 추가 후 terraform apply하면 2개만 추가" | Terraform은 clusters.json을 읽지 않음. `terraform/variables.tf:23-77`에 클러스터 정의가 하드코딩된 default로 중복 존재. main.tf는 `var.clusters` 사용 | Terraform은 별도 복사본(variables.tf)을 쓴다고 명시하거나 `jsondecode(file(".../config/clusters.json"))`로 바꾸도록 제안 |
| HIGH | 02:661, 06:616, 06:628, 06:637-649 | "Bash와 Terraform 둘 다 같은 인프라를 만든다", 09-install-alerting.sh가 helm-releases 모듈에 대응 | Terraform은 Phase 1-8과 null_resource로 11·12만 수행 (main.tf:47-62, helm-releases/main.tf). Phase 9(PrometheusRule·webhook-logger), 10(NetworkPolicy), 13-17(Sealed Secrets, Gatekeeper, 백업, Quota, Harbor)은 Terraform 경로에 없음. helm-releases/outputs.tf:8-12는 설치하지 않는 metrics-server/istio를 "installed"로 출력 | 대응표를 실제 범위로 수정하고 "Terraform 경로는 부분 구현"이라고 명시 |
| HIGH (UNVERIFIED-런타임) | 01:550-552, 01:778/781, 04:947-950, 07:497-498 | 외부에서 nginx `:30080`, Keycloak `:30880` NodePort로 접속 가능, Jenkins 통합 테스트 1·2가 이를 검증 | Phase 12가 demo 네임스페이스에 사이드카 주입(12-install-istio.sh:40-44) 후 `PeerAuthentication mode: STRICT`(peer-authentication.yaml:7-8) 적용. 사이드카 없는 외부 클라이언트의 NodePort 평문 트래픽은 STRICT에서 거부되는 것이 Istio의 동작. Phase 12 이후 30080/30880 접속이 실패할 가능성이 높음 (정적 분석 근거, 실행 미검증) | 실기 확인 후 문서에 한계를 명시하거나, nginx/keycloak 포트에 `portLevelMtls: PERMISSIVE`를 적용하거나 Istio Gateway(NodePort)로 접근 경로를 바꿈 |

## MED

| 심각도 | 문서:줄 | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| MED | 01:202-203 vs 01:447-448, 02:260-261, 03:214-215, 03:332, 05:588-607 | platform-worker1=모니터링, worker2=CI/CD로 분리 배치 (01:447-448에서는 worker1=모니터링+CI/CD, worker2=DaemonSet 오버플로라고 다르게 서술 → 문서 내부 모순) | monitoring/argocd/jenkins/loki values 어디에도 nodeSelector/affinity/taint 없음 (`grep nodeSelector\|affinity manifests/*.yaml` 0건). 배치는 스케줄러가 결정 | "의도"로만 서술하거나 nodeSelector를 추가. 01 내부 서술 통일 |
| MED | 01:489 | dev-master에서 istiod 실행 | istio-values.yaml에 toleration/nodeSelector 없음. kubeadm 1.31 마스터는 control-plane NoSchedule taint를 가지므로 istiod는 dev-worker1에 스케줄됨 | dev-worker1로 정정 |
| MED | 01:305, 04:457, 04:1379 | CiliumNetworkPolicy "10종/10개" | Phase 10이 11개 적용 (10-install-network-policies.sh:11-23, allow-nginx-egress·allow-keycloak-egress 포함), Phase 12가 1개 추가 (12-install-istio.sh:70). manifests/network-policies/ 파일 12개 | 11개(+Istio용 1개 = 12개)로 정정. 04 요약표에 allow-keycloak-egress, allow-istio-control-plane 추가 |
| MED | 01:306 | Phase 11: "PDB 5종" | PDB 6개 적용 (11-install-hpa.sh:40-45, keycloak 포함). 08도 "6개 PDB"라고 해서 문서 간 모순 | 6종으로 정정 |
| MED | 01:754 | `[09-tech-stack.md](09-tech-stack.md)` 링크 | 해당 파일 없음. 기술 스택 문서는 `LEARN/15-tech-stack.md` (git ls-files) | 링크를 15-tech-stack.md로 수정 |
| MED | 01:796-812, 06:813 | 시리즈 로드맵: 08=네트워크 보안, 09=오토스케일링, 10=Istio, 11=데모앱, 12=대시보드 … / 06 "이것으로 시리즈를 마친다" | 실제 파일: 04=networking(Cilium+보안+Istio 통합), 07=cicd, 08=autoscaling, 09=demo-apps, 10=dashboard, 11=load-testing, 12=troubleshooting, 13=summary, 14=how-to-modify, 15=tech-stack. 06 뒤에 07-15가 있음 | 로드맵 표를 현재 파일명으로 다시 만들고, 06 마지막 문단 삭제 |
| MED | 04:649-697, 04:749, 01:520-526, 04:1342 | httpbin → postgres/rabbitmq/keycloak 통신 허용 | 대상 쪽 ingress만 허용. default-deny-all(default-deny.yaml:7-17)이 모든 Pod에 egress 규칙(DNS만)을 걸어 egress를 제한하는데, httpbin에는 egress 허용 정책이 없음 (nginx·keycloak에는 있음: allow-nginx-egress.yaml, allow-keycloak-egress.yaml). Cilium에서는 정책 설정상 httpbin 출발 트래픽이 차단됨 | `allow-httpbin-egress`(postgres 5432, rabbitmq 5672, keycloak 8080)를 추가하거나 문서에 이 한계를 적음 |
| MED | 04:1347-1356 | allow-istio-sidecars.yaml이 15000(Envoy admin), 15006을 허용 | 실제 리소스 이름은 `allow-istio-control-plane`. ingress는 istio-system에서 오는 15010/15012/15017, egress는 istio-system으로 가는 15010/15012/15014와 127.0.0.1/32의 15001/15006. 15000은 없음 (allow-istio-sidecars.yaml:4-39) | 인용을 실제 파일 내용으로 교체 |
| MED | 04:1336-1343, 01:231-233 | nginx가 `GET /api`를 httpbin으로 보내고, httpbin → redis(캐시) 체인 | nginx-app.yaml에 proxy_pass/ConfigMap 없음 → 기본 nginx 정적 페이지라 httpbin을 호출하지 않음. 정책상 redis 접근은 nginx→redis (allow-nginx-to-redis.yaml)이지 httpbin→redis가 아님. 실제 앱 사이 호출은 없고, 연결성 테스트는 `kubectl exec curl`로만 함 | "정책이 허용하는 경로"와 "실제 앱 호출"을 구분해 서술. 01 다이어그램을 nginx→redis로 수정 |
| MED | 04:1308-1322 | Gateway `/api/*` → VirtualService 80% v1 / 20% v2 | `httpbin-routing` VS(virtual-service.yaml)는 `gateways` 필드가 없어 mesh 내부 트래픽에만 적용. Gateway용 VS(istio-gateway.yaml:28-35)는 subset/weight 없이 `host: httpbin`으로 보냄 → 인그레스 트래픽에는 80/20 분할이 적용되지 않음. 또 `/api` prefix가 그대로 전달되어 httpbin에 `/api/...` 경로는 없음 | 다이어그램을 고치거나 gateway VS에 subset·weight와 rewrite를 추가 |
| MED (UNVERIFIED-런타임) | 04:1194-1214 | Cilium은 L3/L4, Istio는 L7이라는 계층 분리 설명 | 이 프로젝트는 Cilium L7 HTTP 규칙(allow-nginx-to-httpbin.yaml:18-20, allow-nginx-egress.yaml:18-20)을 사용하므로 서술 자체가 맞지 않음. 또 STRICT mTLS로 암호화된 트래픽에는 Cilium L7 HTTP 파싱을 적용할 수 없으므로 GET 허용 / POST 차단 동작이 기대와 다를 수 있음 | Cilium L7 정책과 Istio mTLS가 함께 있을 때의 상호작용을 명시. 실기 검증 결과를 기재 |
| MED | 07:493-502 (vs 04:699) | 통합 테스트 6: nginx 파드에서 RabbitMQ 관리 API(15672) 호출로 MQ 동작 확인 | nginx egress는 httpbin:80, redis:6379, DNS만 허용 (allow-nginx-egress.yaml). rabbitmq ingress는 httpbin→5672만 허용. 따라서 demo-pipeline.yaml:215-216 테스트는 정책상 항상 FAIL → 파이프라인이 실패함. 04:699 "15672 미허용" 서술과도 모순 | 테스트 방식을 `kubectl exec deploy/rabbitmq -- rabbitmq-diagnostics ping`으로 바꾸거나 문서에 이 문제를 기재 |
| MED | 07:219, 07:223, 07:545-554, 07:221 | Stage 3이 ArgoCD 동기화 실패를 잡아냄, Stage 7이 L7 정책 미적용을 검증, Stage 5가 NetworkPolicy 미적용을 잡아냄 | Stage 3: `argocd app sync … || echo "…(async)"`로 실패를 무시 (demo-pipeline.yaml:91). Stage 7: GET/POST 코드를 출력만 하고 판정·exit가 없음 (244-262). Stage 5: `get cnp … || echo`, exit 없음 (142) | "정보 출력용이며 실패를 판정하지 않음"으로 정정하거나 assert를 추가 |
| MED | 03:325 | staging: "HPA + PDB = O (metrics-server)" | staging에는 metrics-server만 설치되고, HPA/PDB는 dev에만 적용 (11-install-hpa.sh:11-45) | staging 칸을 "metrics-server만"으로 수정 |
| MED | 02:501-523 | common.sh 함수: `get_clusters`, `get_nodes`, `get_node_ip`, `log_success`, `log_phase`, log_info=파란색 | 실제 함수는 `get_cluster_names`, `get_nodes_for_cluster`, `log_warn`, `log_step`, `log_section`. `get_node_ip` 없음 (IP는 vm.sh의 `vm_get_ip`). log_info는 GREEN (common.sh:17-21, 49-60) | 실제 함수명과 색상으로 교체 |
| MED | 02:377-382, 03:421 | `vm_start`: `tart run "$name" --net-softnet-allow=0.0.0.0/0 --no-display &` | 실제는 `--no-graphics`이며 실행 중인지 확인(`vm_is_running`)하고 `sleep 2` (vm.sh:36-45). `--no-display` 플래그는 코드에 없음 | 실제 코드로 교체 |
| MED | 03:413-428 | 01-create-vms.sh가 `get_all_nodes` 루프로 clone/set/run을 하고 IP를 기다림 | 01-create-vms.sh는 `vm_create_all`(clone+set)만 호출 (01-create-vms.sh:6). 시작과 IP 대기는 install.sh의 `vm_start_all`이 수행 (install.sh:27-28). `get_all_nodes` 함수 없음 | 실제 구조로 수정 |
| MED | 03:618-637 | install_cilium: `helm install`, `--set clusterPoolIPv4PodCIDRList=$(...)` / install_hubble에서 values만 지정 | 실제는 `helm upgrade --install`이며, kube-proxy가 없는 환경에서 필수인 `k8sServiceHost`/`k8sServicePort=6443`과 `cluster.name`을 지정. hubble은 `--reuse-values` 사용 (k8s.sh:187-208). 04:220-237의 인용은 정확해서 문서 간 불일치 | 04처럼 실제 코드를 인용 |
| MED | 03:647, 02:643-649 | `helm install prometheus …` / `helm_release "prometheus" { name = "prometheus" }`, values 경로 `${path.root}/../manifests/...` | 릴리스 이름은 `kube-prometheus-stack` (07-install-monitoring.sh:17, helm-releases/main.tf:7-8), 경로는 `${var.project_root}/manifests/...`. 09 스크립트가 `alertmanager-kube-prometheus-stack-alertmanager`를 참조하므로 릴리스 이름이 다르면 동작하지 않음 | 릴리스 이름을 수정 |
| MED | 03:677, 03:666 | `kubectl apply -f manifests/istio/`, `kubectl apply -f manifests/network-policies/` ("모든 정책 파일") | istio 디렉터리에는 Helm values 파일(istio-values.yaml)이 섞여 있어 디렉터리 단위 apply가 실패함. 스크립트는 파일을 하나씩 지정해 적용 (12-install-istio.sh:53-66). network-policies는 Phase 10에서 11개, allow-istio-sidecars는 Phase 12에서 적용 | 파일 단위 적용으로 서술 |
| MED | 01:296, 02:253 | clusters.json `disk`(GB)로 디스크 할당 | `disk` 필드는 어떤 코드에서도 사용되지 않음. `vm_set_resources`는 cpu/memory만 설정 (vm.sh:30-34), Terraform도 동일 (tart-vm/main.tf:50) | "현재 미사용(예약 필드)"으로 명시 |
| MED | 06 전반 (Terraform 사용 안내) | `terraform apply`로 누구나 재현 가능 | `terraform/terraform.tfvars:1`에 `project_root = "/Users/ywlee/sideproejct/tart-infra"`가 하드코딩되어 있음 (개인 경로이고 오타 포함). 다른 환경에서는 수정하지 않으면 실패 | tfvars를 수정해야 한다는 안내 추가 |
| MED | 01:308-310 | Phase 13/14/15 대상 = "전체" | 13: 컨트롤러는 platform, 시크릿은 dev (13-install-sealed-secrets.sh:5,25-36). 14: RBAC는 전체, Gatekeeper는 dev만 (14-install-rbac-gatekeeper.sh:10-49). 15: etcd 스냅샷은 전체, Velero는 platform (15-install-backup.sh:15-34) | 대상 칸을 세분화 |
| MED | 03:332, 01:440 | platform이 "다른 클러스터들을 감시·관리하는 중앙 관제" | 위 HIGH(모니터링 범위)와 같은 이유로 다른 클러스터를 관측하지 않음. ArgoCD에도 등록된 클러스터가 없음 | 표현 완화 |

## LOW

| 심각도 | 문서:줄 | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| LOW | 01:206 | prod master (2C/3G) | 4096MB = 4G (clusters.json) | 2C/4G |
| LOW | 01:434, 03:321 | prod 총 메모리 19 GB | 4+8+8 = 20 GB | 20 GB |
| LOW | 01:705 | "VM 10대, 21 vCPU, 72GB RAM" | 합계 68GB (01:211, 02:270은 68로 서술) | 68GB로 통일 |
| LOW | 01:511-512 | RabbitMQ `rabbitmq:3-management`, Keycloak `keycloak:latest` | `rabbitmq:3-management-alpine` (rabbitmq-app.yaml:20), `quay.io/keycloak/keycloak:26.1` (keycloak-app.yaml:22) | 이미지 태그 수정 |
| LOW | 01:355 | shutdown.sh = "단일 클러스터 종료" | 모든 클러스터 워커를 drain한 뒤 전체 VM을 정지 (shutdown.sh:10-20) | 수정 |
| LOW | 02:50 | 관리 명령 `tart start` | tart에는 `start` 명령이 없고 `tart run` 사용 (vm.sh:43) | `tart run` |
| LOW | 02:463-491 | ssh_exec/ssh_exec_sudo 인용 (`$SSH_PASSWORD`, `echo | ssh … sudo bash -s`) | 실제는 `get_ssh_user/password`와 heredoc 사용 (ssh.sh:8-26). 06:369-377 인용은 정확 | "의사코드"로 표기하거나 실제 코드로 교체 |
| LOW | 02:613-630 | tart-vm 모듈: `for_each = var.nodes`, 조건 없이 clone, destroy 시 `each.key` 사용 | `for_each = local.node_map`, 존재 여부 확인 후 clone, destroy는 `self.triggers.vm_name` (tart-vm/main.tf:33-64). 06:525-565 인용은 정확 | 06처럼 실제 코드를 인용 |
| LOW | 02:555-580 | vm_start_all이 vm_create_all 내부에서 호출되고 VM별로 run 직후 IP를 기다림 | install.sh가 별도로 호출. 모두 시작한 뒤 IP를 기다림 (vm.sh:113-127) | 흐름도 수정 |
| LOW | 03:688-704 | 골든 이미지 빌드 VM 이름 `golden-builder`, `tart stop golden-builder`로 저장 | 빌드 VM은 `k8s-golden-build`이고, `tart clone k8s-golden-build k8s-golden`으로 저장 (build-golden-image.sh:69,165) | 이름 수정 |
| LOW | 05:100 | 표의 도구(Hubble 포함)가 "모두 platform 클러스터에 설치" | Hubble은 4개 클러스터 모두에 설치 (06-install-cilium.sh:7-10) | Hubble 예외 명시 |
| LOW | 05:672 | 대시보드 추가 → `dashboardProviders` 수정 | 대시보드 목록은 `grafana.dashboards` 키 (monitoring-values.yaml:19-32) | `dashboards`로 수정 |
| LOW | 07:387, 07:425-434, 07:461 | Stage 4/5/6 인용에서 `kubectl -n ...` | 실제는 모두 `--kubeconfig ${KUBECONFIG}` 사용 (demo-pipeline.yaml:108,128-142) | 인용 보정 (위 HIGH의 kubeconfig 마운트 문제와 관련) |
| LOW | 08:176-183, 08:528-530 | CPU 90%에서 "3개 → 6개로 스케일 업" / "1개까지 줄어들 수 있지만 2개 미만으로는 줄지 않음" | nginx HPA scaleUp 정책이 15초당 최대 2 Pod (nginx-hpa.yaml:23-26) → 3→5→6. 528-530은 문장 자체가 모순. 또 dev는 워커가 1대라 PDB 다이어그램(491-501)의 "다른 노드에 새로 생성"이 불가능 (clusters.json) | 정책 반영, 문장 정리, dev 단일 워커라는 한계를 명시 |

## 확인 결과 정확했던 항목 (참고)
- clusters.json 인용(01/02/06), 21 vCPU / 10 VM 합계, CIDR 표 (03/04)
- prepare_node, install_containerd, init_cluster 인용 (03:109-129, 438-462, 522-563; 실제와 달리 reset 블록이 생략되어 있지만 06:689-697에서 언급)
- cilium-values / hubble-values / monitoring-values / loki-values 인용 (04, 05)
- Istio istio-values(proxy_init 생략), PeerAuthentication, VirtualService, DestinationRule, Gateway, httpbin-v2 인용 (04)
- AlertManager 라우팅과 8개 알림 규칙 (05)
- HPA 5개와 PDB 6개 값 (08, 01:531-537)
- 대시보드 API 11개, 페이지 6개, 포트 3000/3001, 테스트 프리셋 16개 (01)
- boot/02-wait-clusters.sh의 SAN 검사, 인증서 재생성, uncordon, 120초 대기 (03:723-730)
