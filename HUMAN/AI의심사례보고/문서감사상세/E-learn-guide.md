# E. LEARN/guide/*.md 감사 보고서 (14개 파일: README + 00~12)

검증 기준: 저장소 코드(config/clusters.json, scripts/**, manifests/**, terraform/**, dashboard/**). 클러스터 실행 불가 환경이므로 런타임 동작은 코드로만 판단했으며, 코드만으로 확정 불가한 항목은 UNVERIFIED로 표기.

## 핵심 요약

- 심각도별 건수: **HIGH 20 / MED 27 / LOW 19** (합계 66)
- 문서 묶음 전체의 구조적 문제:
  1. **"동작한다"고 서술하지만 코드가 실제로 연결하지 않는 기능**이 여럿 있다: etcd 백업(etcdctl 미설치), Velero(MinIO 미배포 + demo 네임스페이스가 없는 platform 클러스터에만 설치), ArgoCD demo-apps / Jenkins demo-pipeline(어떤 스크립트도 apply하지 않음), Sealed Secrets(컨트롤러는 platform, 시크릿은 dev에 평문 Secret으로 들어감), Harbor 레지스트리 포트 30500(노출되지 않음), 대시보드 프론트 포트 5173(실제 3000).
  2. **12단계 시절 내용이 남아 있음**: 00의 디렉터리 트리와 "12개 스크립트", 03의 "Istio가 마지막 단계"와 12행짜리 요약표, 09의 Bash↔Terraform 대응표(13~17 누락).
  3. **수치 불일치**: HPA min/max/target(03, 04, 07), 총 메모리(00), RAM 요구사항(README↔00), PDB 이름(07), CNP 목록(03, 04).
- 전반적으로 낡은 문서: **03-phase-by-phase.md**(Phase 1~12 상세는 대체로 정확하지만 요약표와 결론부가 12단계 기준), **00-prerequisites.md**(디렉터리 구조가 옛 구조), **09-terraform-alternative.md**(Terraform 경로가 17단계 중 일부만 구현한다는 사실이 누락됨, 커스터마이징 예시가 작동하지 않음), **10/11**(보안·백업 기능이 동작한다고 과장).

## 상세 표

| 심각도 | 문서:라인 | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | 11-backup-dr.md:12-15, 47-63; 03-phase-by-phase.md:1171-1179, 1186; 04-cluster-verification.md:694-702 | 모든 마스터에서 etcd 스냅샷 백업이 동작하고, 수동 실행 시 HASH/REVISION 표와 "Backup completed"가 출력됨. 03은 "etcdctl이 없으면 초기 백업만 실패할 수 있고 cron은 정상"이라고 함 | 어떤 스크립트도 etcdctl(etcd-client)을 설치하지 않는다(scripts/lib/k8s.sh:51 containerd 등, :68 kubelet kubeadm kubectl만 설치; `git grep etcdctl`은 15-install-backup.sh에서만 나옴). backup.sh는 `set -euo pipefail`에서 etcdctl을 호출하므로(15-install-backup.sh:46-57) 초기 실행뿐 아니라 매일 02:00 cron도 매번 실패하고, 15-install-backup.sh:80은 경고만 찍고 넘어간다 | 15단계에서 `apt-get install etcd-client`(또는 etcd 컨테이너 안에서 `crictl exec ... etcdctl`)를 추가하거나, 문서에 "현재 etcdctl 미설치로 백업이 동작하지 않음"을 명시 |
| HIGH | 11-backup-dr.md:113-184, 199-203, 215; 03-phase-by-phase.md:1137, 1187; 04-cluster-verification.md:705-719 | Velero가 백업/복원을 수행하고, 스케줄 2개가 LAST BACKUP을 남기며, 네임스페이스 삭제는 Velero로 복원 | velero-values.yaml:2-9의 BackupStorageLocation은 `http://minio.velero.svc:9000`인데 MinIO는 어디서도 배포되지 않는다(`git grep -il minio`는 velero-values.yaml 하나뿐). 자격증명 Secret 설정도 없다. 그래서 BSL이 Unavailable이 되고 백업이 실패한다. 03:1187의 "Velero MinIO가 시작되지 않으면"은 존재하지 않는 컴포넌트를 전제로 한다 | MinIO 배포와 credentials를 추가하거나, 문서에 "저장소 미구성으로 백업 불가" 경고 추가 |
| HIGH | 11-backup-dr.md:119-126, 143-184, 215 | platform 클러스터 Velero로 demo 네임스페이스를 백업/복원 | Velero는 platform에만 설치된다(15-install-backup.sh:15-29). demo 네임스페이스와 데모 앱은 dev에 있다(10-install-network-policies.sh:5-8, 11-install-hpa.sh:22-31). 16단계는 dev/staging/prod에만 demo ns를 만든다(16-install-resource-quotas.sh:10-14). platform에는 demo ns가 없으므로 hourly-demo-backup(velero-schedule.yaml:19-30)과 문서의 수동 백업은 빈 백업을 만든다 | Velero를 dev에 설치하거나 클러스터마다 설치. 문서의 kubeconfig/대상 클러스터를 수정 |
| HIGH | 11-backup-dr.md:205-214; 06-cicd-workflow.md:19, 214-266, 303-403 | ArgoCD `demo-apps`가 Synced/Healthy이고 selfHeal로 복구. Jenkins에 `demo-pipeline` 작업이 존재 | manifests/argocd/demo-app.yaml과 manifests/jenkins/demo-pipeline.yaml을 apply하는 스크립트나 Terraform 리소스가 없다(`git grep demo-app.yaml\|demo-pipeline -- scripts terraform` 결과 없음). destination `dev-cluster`(demo-app.yaml:13)는 ArgoCD에 등록되지 않는다(`argocd cluster add` 없음). Jenkinsfile의 `/kubeconfig/dev.yaml`(demo-pipeline.yaml:18)은 마운트되지 않고 ConfigMap을 Job으로 만드는 JCasC 설정도 없다(jenkins-values.yaml) | 수동 등록 절차(`argocd cluster add`, `kubectl apply -f manifests/argocd/demo-app.yaml`, Jenkins Job 생성, kubeconfig Secret 마운트)를 문서에 추가하거나 설치 스크립트에 포함 |
| HIGH | 10-security-secrets.md:65-84 | 공개키로 만든 SealedSecret을 `kubeconfig/dev.yaml`에 apply하면 컨트롤러가 Secret을 자동 생성 | 컨트롤러와 SealedSecret CRD는 platform에만 설치된다(13-install-sealed-secrets.sh:5-17). dev에는 CRD가 없어 `kind: SealedSecret` apply가 실패하고, 설치되더라도 platform 키로 봉인한 것은 복호화할 수 없다 | 대상 kubeconfig를 platform으로 바꾸거나 컨트롤러를 dev에도 설치 |
| HIGH | 10-security-secrets.md:86-99, 227; 03-phase-by-phase.md:1014-1018 | Phase 13이 데모 "Sealed" 시크릿을 생성하고, 시크릿이 암호화되어 저장됨 | manifests/sealed-secrets/demo-db-secret.yaml:1-14와 demo-api-secret.yaml:1-13은 `kind: Secret`이고 `stringData`에 평문 비밀번호가 있다(파일 주석 :16 "In production, this would be a SealedSecret"). Git에 평문이 커밋되어 있다 | "데모 시크릿은 평문 Secret이며 SealedSecret 아님"을 명시하고, 체크리스트의 '구현' 표기를 수정 |
| HIGH | 10-security-secrets.md:130-137 | `--as=system:serviceaccount:demo:default`로 `can-i create deployments` → yes | namespace-admin은 Group `developers`에만 바인딩된다(rbac/developer-rolebinding.yaml:8-14). demo:default SA는 secret-reader(특정 secret get/list)에만 바인딩된다(sealed-secrets/secret-reader-rbac.yaml:1-24). 따라서 결과는 no | `--as=dev-user --as-group=developers`로 바꾸기 |
| HIGH | 05-dashboard-guide.md:14, 98, 109, 115, 468; 02-quick-start.md:63-64, 172-177, 372, 564-569 | 프론트엔드는 `http://localhost:5173`, (02) 백엔드는 3000 | dashboard/vite.config.ts:8-9에서 `port: 3000, strictPort: true`이고 백엔드는 3001이다(server/index.ts:10). 5173에서는 아무것도 동작하지 않는다(demo.sh:74-75, 189-190, 210도 같은 오류) | 프론트 3000, 백엔드 3001로 수정(demo.sh도 함께) |
| HIGH | 03-phase-by-phase.md:1261, 1282; 12-resource-management.md:183, 202-213, 233-239 | Harbor 레지스트리는 `<ip>:30500`, docker push와 노드 pull 가능 | harbor-values.yaml:1-6은 http nodePort 30400 하나만 노출하고 30500은 어디에도 정의되지 않는다. 17-install-harbor.sh:33-44는 존재하지 않는 30500 포트로 hosts.toml을 쓴다. 또한 containerd config는 `config default` 뒤 SystemdCgroup만 바꾸므로(scripts/lib/k8s.sh:53-55) registry `config_path`가 설정되지 않아 certs.d/hosts.toml이 무시될 가능성이 크다(UNVERIFIED: containerd 버전 의존) | 레지스트리는 30400(포털과 같은 nginx 프록시)로 접근하도록 수정하고, containerd `config_path = "/etc/containerd/certs.d"` 설정을 추가 |
| HIGH | 09-terraform-alternative.md:415-436 | `terraform.tfvars`의 `clusters`로 클러스터 수와 노드를 바꿀 수 있음(platform만 구축하는 예시) | k8s-cluster 모듈은 scripts/lib 함수를 그대로 호출하고(modules/k8s-cluster/main.tf:161, 180, 239, 258), 이 함수들은 config/clusters.json을 읽는다(scripts/lib/common.sh:5, 57-95, 예: get_workers_for_cluster). tfvars를 바꿔도 init_cluster는 clusters.json의 worker(platform-worker2 등)를 join하려 하다 실패한다 | "클러스터 구성은 config/clusters.json과 tfvars를 모두 맞춰야 한다"로 수정하거나 예시를 삭제 |
| HIGH | 09-terraform-alternative.md:438-443 | Golden Image 사용 시 `base_image = "local:golden-k8s"` | 골든 이미지 이름은 `k8s-golden`이다(build-golden-image.sh:23, 165). Terraform 경로는 골든 이미지여도 prepare/runtime/kubeadm 단계를 건너뛰지 않는다(modules/k8s-cluster/main.tf:40-95에 조건 없음) | `k8s-golden`으로 수정하고 스킵 미지원을 명시 |
| HIGH | 09-terraform-alternative.md:456-479, 130-149 | Terraform이 Bash 방식과 동일한 인프라를 구축하고, 미구현은 10단계뿐 | Terraform은 Phase 1~8과 11, 12만 수행한다(main.tf:13-63, modules/helm-releases/main.tf:7-58). 9단계(webhook-logger, PrometheusRule), 10, 13, 14, 15, 16, 17은 미구현이다. 08단계의 local-path-provisioner도 없어서, Jenkins persistence(jenkins-values.yaml:29-31)의 PVC가 기본 StorageClass 없이 Pending이 되고 helm_release가 대기 상태에 머물 수 있다 | 대응표에 9(부분), 13~17 미구현과 local-path 부재를 추가 |
| HIGH | 03-phase-by-phase.md:832-840, 852 | HPA 예시가 `nginx`, MIN 1/MAX 5, 목표 80%, "80% 초과 시 스케일" | nginx-web-hpa는 min 3/max 10/50%(hpa/nginx-hpa.yaml:4, 11-19), httpbin-hpa는 2/6/50%(httpbin-hpa.yaml:11-19) | 실제 값으로 교체 |
| HIGH | 04-cluster-verification.md:207-214; 07-testing-scenarios.md:325-328 | httpbin max 8, redis/postgres/rabbitmq max 5 | httpbin 6(httpbin-hpa.yaml:12), redis 4(redis-hpa.yaml:12), postgres 4(postgres-hpa.yaml:12), rabbitmq 3(rabbitmq-hpa.yaml:12) | 수치 수정 |
| HIGH | 01-architecture.md:25 | staging 클러스터 = "HPA/부하 테스트, metrics-server, HPA, PDB, 부하 테스트용 앱" | staging에는 metrics-server(11-install-hpa.sh:10-18)와 Quota/LimitRange(16단계), RBAC만 설치된다. HPA/PDB/데모 앱은 dev에만 적용된다(11-install-hpa.sh:21-46 `CLUSTER="dev"`) | staging 역할 설명을 실제 구성으로 수정(HPA/PDB는 dev) |
| HIGH | 07-testing-scenarios.md:673 | Circuit breaker 연결 풀 테스트 명령 `for ... do curl ... &; done` | `&;`는 sh 문법 오류라 명령이 바로 실패한다 | `curl ... & done; wait`로 수정 |
| HIGH | 03-phase-by-phase.md:1323 | 다음 장 링크 `04-daily-operations.md` | 해당 파일 없음(git ls-files). 실제 파일은 04-cluster-verification.md | 링크 수정 |
| HIGH | 00-prerequisites.md:126-130 | prod-master 3,072MB, 합계 68,608MB | clusters.json에서 prod-master는 4096이고(config/clusters.json:39) 합계는 69,632MB(68GB) | 수치 수정 |
| HIGH | 08-troubleshooting.md:1151-1152 | clusters.json에서 필요한 클러스터만 남기면 하나만 구축 가능 | 단계 스크립트가 클러스터 이름을 하드코딩한다: dev(10:5, 11:21, 12:5, 13:24, 14:21), `for CLUSTER in dev staging`(11:10), `for cluster_name in dev staging prod`(16:10), platform-worker1(07:34, 08:43, 17:30). 클러스터를 제거하면 kubeconfig가 없어 실패한다 | "스크립트 하드코딩 때문에 불가하며 수정 필요"로 정정 |
| HIGH | 08-troubleshooting.md:816 | Grafana 기본 자격증명 admin / prom-operator | monitoring-values.yaml:3 `adminPassword: admin`. 다른 문서(02:368, 04:294)도 admin/admin | admin/admin으로 수정 |
| MED | 02-quick-start.md:369-370; 03-phase-by-phase.md:612-614 | Jenkins 비밀번호는 자동 생성 | jenkins-values.yaml:2-3 `admin.password: admin`(06:12, 04:325와 모순) | admin/admin으로 통일 |
| MED | 08-troubleshooting.md:860-862 | Jenkins 초기 비밀번호 `/var/jenkins_home/secrets/initialAdminPassword` | Helm 차트+JCasC 구성에서는 admin.password가 지정되어 setup wizard가 비활성이므로 이 파일이 없다(UNVERIFIED 런타임). 비밀번호는 jenkins Secret에 있다(08-install-cicd.sh:47) | `kubectl get secret jenkins -o jsonpath='{.data.jenkins-admin-password}'`로 교체 |
| MED | 08-troubleshooting.md:750-761 | `prometheus.server.resources`, 기존 limit 1Gi, retention 15d | 실제 키는 `prometheus.prometheusSpec`이고 limit 2Gi, retention 7d(monitoring-values.yaml:31-38) | 실제 키/값으로 수정 |
| MED | 08-troubleshooting.md:622-623 | NodePort 문제 시 kube-proxy 상태 확인 | kube-proxy를 설치하지 않는다(k8s.sh:118 `--skip-phases=addon/kube-proxy`, cilium-values.yaml:1 `kubeProxyReplacement: true`) | `cilium service list` 확인으로 교체 |
| MED | 08-troubleshooting.md:686-704 | `kubectl get/describe/delete networkpolicy` | 프로젝트 정책은 CiliumNetworkPolicy(manifests/network-policies/*.yaml `kind: CiliumNetworkPolicy`)라서 networkpolicy 조회 결과가 비어 있다 | `kubectl get cnp -n demo`로 교체 |
| MED | 08-troubleshooting.md:187 | VM 디스크 20GB는 terraform.tfvars에서 설정 | terraform.tfvars:1은 project_root만 담고 있다. disk 값은 어디에서도 tart에 적용되지 않는다(vm.sh:31-35 cpu/memory만, 01:110도 "별도 설정 없음") | 문구 수정 |
| MED | README.md:43-50 vs 00-prerequisites.md:107-112 | README: 최소 RAM 32GB, 디스크 100GB, 128GB 권장. 00: 최소 64GB, 디스크 200GB | 문서 간 모순. 할당 합계 68GB(clusters.json) | 한쪽으로 통일 |
| MED | 00-prerequisites.md:319-333, 339-398, 405-406 | 디렉터리에 CERT/ 등이 있고 install/ 아래 12개 스크립트, "12개 단계 호출" | 실제로는 install/ 아래 17개 스크립트(git ls-files scripts/install/), CERT/ 없음(certification/, k8scert/, HUMAN/, codex/, evaluation/, portfolio/, docs/ 존재), manifests 하위 gatekeeper/, sealed-secrets/, rbac/, backup/, resource-quotas/, argocd/, jenkins/와 harbor/velero values 누락 | 트리를 현재 구조로 갱신 |
| MED | 03-phase-by-phase.md:875 | "Istio가 마지막 단계인 이유는…" | install.sh:84-99에서 12 이후 13~17이 이어진다 | 문구 삭제/수정 |
| MED | 03-phase-by-phase.md:1302-1319 | 전체 파이프라인 요약표가 1~12단계만, "Phase 7~12는…" | 17단계(install.sh:87-99) | 13~17 행 추가 |
| MED | 03-phase-by-phase.md:700-713 | 10단계 allow 규칙 apply 목록 | 실제로는 allow-keycloak-egress.yaml도 apply한다(10-install-network-policies.sh:23). 문서는 9개, 코드는 10개 | 누락 줄 추가 |
| MED | 04-cluster-verification.md:428-441 | `kubectl get cnp` 결과에 `allow-istio-sidecars`가 있고 allow-keycloak-egress 없음 | 실제 이름은 `allow-istio-control-plane`(network-policies/allow-istio-sidecars.yaml:4), allow-keycloak-egress 존재(allow-keycloak-egress.yaml:4). 총 12개 | 목록 수정 |
| MED | 04-cluster-verification.md:196 | `istio-system` 네임스페이스에 `istio-ingressgateway-*` | ingress gateway는 `istio-ingress` 네임스페이스에 설치된다(12-install-istio.sh:30-35) | 네임스페이스 수정 |
| MED | 07-testing-scenarios.md:330-340; 05-dashboard-guide.md:507 | stress-ng CPU Job을 실행하면 nginx-web-hpa가 스케일업 | stress Job은 별도 Pod(stress-test.yaml:1-20, jobs.ts:198-209)라 nginx-web Pod CPU를 올리지 않는다. HPA는 대상 Deployment Pod CPU만 본다(nginx-hpa.yaml:7-19) | HPA 관찰에는 k6 부하를 사용하도록 수정 |
| MED | 07-testing-scenarios.md:771-780 | PDB 목록에 `pdb-httpbin`, `pdb-nginx` 등 7개(nginx 중복) | 실제 이름은 nginx-web-pdb, httpbin-pdb, keycloak-pdb, postgres-pdb, rabbitmq-pdb, redis-pdb 6개(manifests/hpa/pdb-*.yaml:4) | 목록 수정 |
| MED | 10-security-secrets.md:210-216 | `kubectl create deployment test-no-label`로 require-app-label 경고 유발 | `kubectl create deployment`는 `app=<name>` 라벨을 자동으로 붙이므로 위반이 생기지 않는다. 또한 constraint는 warn이다(constraints/require-app-label.yaml:6) | 라벨 없는 YAML apply 예시로 교체 |
| MED | 03-phase-by-phase.md:1199; 12-resource-management.md:253; 10-security-secrets.md:231 | Gatekeeper가 리소스 제한을 "강제" | container-must-have-limits는 `enforcementAction: warn`(constraints/container-must-have-limits.yaml:6) | "경고"로 표현 수정 |
| MED | 01-architecture.md:131-132 | Prometheus/Grafana/Loki/AlertManager는 worker1, ArgoCD/Jenkins는 worker2에서 실행 | nodeSelector/affinity가 없다(`git grep nodeSelector -- manifests` 결과 없음). 배치는 스케줄러가 결정한다 | "배치는 보장되지 않음"으로 수정 |
| MED | 01-architecture.md:21-26 | platform 컴포넌트 목록 / dev 컴포넌트 | platform에는 Sealed Secrets, Velero, Harbor도 있고(13:5, 15:15, 17:7), dev에는 Gatekeeper도 있다(14:21). prod에는 워크로드 없이 RBAC/Quota만 있다 | 표 갱신 |
| MED | 01-architecture.md:229-236 | NodePort 서비스는 4개(Grafana/ArgoCD/Jenkins/AlertManager) | 그 밖에 Hubble UI 31235(hubble-values.yaml:6-9), Harbor 30400(harbor-values.yaml:6), nginx 30080, keycloak 30880(demo/*.yaml), Istio gateway NodePort(12:35)가 있다 | 표 보완 |
| MED | 02-quick-start.md:31 | 기존 VM이 있으면 "Boot existing VMs instead of reinstalling?" 프롬프트 표시 | 실제로는 한글 1/2 선택 메뉴와 재확인 yes/no(demo.sh:91-130) | 실제 프롬프트로 수정 |
| MED | 02-quick-start.md:407-416 | demo 파드 6개 각 1개, 2/2 | nginx-web 3, httpbin 2 replicas(nginx-app.yaml:14, httpbin-app.yaml:9), httpbin-v2 추가(12:56) | 예시 보완 |
| MED | 09-terraform-alternative.md:468 | 09-install-alerting은 module.helm에 포함 | values의 alertmanager 활성화만 반영되고 webhook-logger.yaml과 prometheus-rules.yaml은 Terraform에서 apply되지 않는다(09-install-alerting.sh:17-22) | "부분 구현"으로 수정 |
| MED | 09-terraform-alternative.md:94-106 | tfvars에 project_root를 확인하라 | 커밋된 값은 `/Users/ywlee/sideproejct/tart-infra`(terraform.tfvars:1)로, 현재 저장소명(IaC_apple_sillicon)과 다르고 오타(sideproejct)가 있다 | 문서에 "기본값은 그대로 쓰면 실패" 경고 추가 |
| MED | 05-dashboard-guide.md:217 | Load Analysis 경로 `/load-analysis` | 실제 `/analysis`(src/App.tsx:68) | 경로 수정 |
| MED | 12-resource-management.md:78-147 (및 07:693-738 Pod 재생성 시나리오) | LimitRange가 기본값만 주입하므로 데모 파드 생성/재생성에 문제 없음 | dev LimitRange min이 cpu 50m/memory 64Mi(limitrange-dev.yaml:19-21)인데, Istio sidecar init 컨테이너 요청은 cpu 10m/memory 16Mi(istio-values.yaml:21-27)라 16단계 이후 새로 생성되는 demo Pod는 min 위반으로 거부될 가능성이 크다(UNVERIFIED 런타임) | proxy_init requests 상향 또는 LimitRange min 하향, 문서에 주의 추가 |
| MED | 03-phase-by-phase.md:1290 | Harbor PV가 없으면 hostPath 사용 | platform에는 08단계에서 local-path-provisioner가 기본 SC로 설치된다(08-install-cicd.sh:10-12) | 문구 수정 |
| LOW | 03-phase-by-phase.md:47-52 | 베이스 이미지 pull은 install.sh가 01 실행 전에 수행 | pull은 01-create-vms.sh 안의 vm_create_all이 한다(vm.sh:90-99) | 문구 수정 |
| LOW | 03-phase-by-phase.md:247; 04:151 | Cilium 1.16.x | 차트 버전 고정 없음(k8s.sh:194 `--version` 없음) | "최신 차트(버전 미고정)"로 수정 |
| LOW | 03-phase-by-phase.md:789 | metrics-server values에 `--kubelet-insecure-tls`가 "있을 가능성이 높다" | 실제로 있다(metrics-server-values.yaml:2) | 단정형으로 수정 |
| LOW | 03-phase-by-phase.md:738 | CNP 이름 `default-deny` | `default-deny-all`(default-deny.yaml:4) | 수정 |
| LOW | 03-phase-by-phase.md:1229-1230; 04:737; 12:46-60 | Quota 사용량 예시 수치 | 실측이 아닌 임의 값(코드 근거 없음) | "예시" 표기 |
| LOW | 03-phase-by-phase.md:1298 | Istio NetworkPolicy 주의가 Harbor 트러블슈팅 절에 있음 | 위치 오류 | Phase 12 절로 이동 |
| LOW | 02-quick-start.md:171-175 | 전체 모드에서 "Dashboard started (PID…)" 출력 | 해당 출력은 --dashboard-only 모드에서만 나온다(demo.sh:73). 전체 모드는 "Demo Ready!"(demo.sh:183-191) | 예시 수정 |
| LOW | 02-quick-start.md:219 | Golden image에서도 "Phase 5~12" 실행 | 5~17 | 수정 |
| LOW | 02-quick-start.md:548; 08 전반 | `tart run --no-graphics &` | 스크립트는 `--net-softnet-allow=0.0.0.0/0`도 붙인다(vm.sh:43) | 플래그 통일 |
| LOW | 05-dashboard-guide.md:450-460 | scaling 응답 필드 `cpuPercent`, `cpuTarget` | `currentCpuPercent`, `targetCpuPercent`(shared/types.ts:196-206) | 필드명 수정 |
| LOW | 04-cluster-verification.md:359-362 | ArgoCD를 `https://…:30800`로 확인 | argocd-values.yaml:3-6은 nodePortHttp 30800과 `--insecure`라 HTTPS는 실패한다 | http로 수정 |
| LOW | 04:499-507; 07:415-417, 547 | redis Pod에서 `curl` 실행 | redis:7-alpine에는 curl이 없다(UNVERIFIED). exit 28이 아니라 command not found가 나온다 | 다른 이미지 사용 |
| LOW | 07-testing-scenarios.md:629-635 | `/headers` 응답에서 "v2" grep으로 분포 측정 | httpbin 응답에는 버전 정보가 없다(httpbin-v2.yaml은 같은 이미지에 라벨만 다름) | 측정 방법 수정(예: Envoy 통계, 응답 헤더) |
| LOW | 08-troubleshooting.md:132 | `brew install sshpass` | 00:247, 260에서 공식 brew에 없다고 함(내부 모순). common.sh:28도 같은 안내 | tap 명령으로 통일 |
| LOW | 08-troubleshooting.md:356 | 버전 v1.29.x | K8S_VERSION=1.31(k8s.sh:8) | 수정 |
| LOW | 08-troubleshooting.md:407, 722 | `prometheus-server` Pod | kube-prometheus-stack의 Pod 이름은 `prometheus-kube-prometheus-stack-prometheus-0` | 수정 |
| LOW | 01-architecture.md:197; 02:474-480 | IP 드리프트는 02-wait-clusters가 처리 | boot.sh:21이 fix-cluster-ip-drift.sh(worker kubelet.conf, cilium host 등)도 실행한다 | 설명 보완 |
| LOW | 10-security-secrets.md:113 | 역할 이름 `developer-rolebinding` | 파일명이고 실제 RoleBinding 이름은 `developer-namespace-admin`(developer-rolebinding.yaml:4) | 수정 |
| LOW | 09-terraform-alternative.md:239 | scripts/lib 함수를 "SSH를 통해" 호출 | 로컬에서 local-exec로 source해서 호출한다(modules/k8s-cluster/main.tf:160-164) | 문구 수정 |

## 정확하다고 확인한 주요 항목(참고)
- clusters.json 전문(01:38-84), CIDR 표(01, 09), 노드 CPU/메모리 표(01:128-139, 09:222-233)는 코드와 일치한다.
- Phase 1~9, 11, 12, 13, 14의 helm/kubectl 명령과 네임스페이스, 릴리스 이름은 스크립트와 일치한다(10의 누락 1건 제외).
- ResourceQuota/LimitRange 표(03:1213-1220, 12:16-27, 82-93)는 manifests/resource-quotas/*.yaml과 일치한다.
- Gatekeeper constraint 4개의 이름과 동작(warn/deny)은 일치한다.
- 대시보드 API 라우트, 수집 주기(5/10/30/5초), 테스트 타입, 기본값(50VU/30s, ttl 300)은 server 코드와 일치한다(포트 3000/5173 문제 제외).
- Velero 스케줄 이름, 주기, TTL 표(11:123-126)는 velero-schedule.yaml과 일치한다. 다만 실제 동작은 불가하다(위 HIGH 참조).
