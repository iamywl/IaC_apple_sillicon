# 문서 감사 F — HUMAN/**, codex/*, evaluation/test-report-20260324.md, docs/bug-reports/*

- 대상(git 추적 문서만): HUMAN/README.md, HUMAN/EDU/{README, infra-study-tart-k8s, claude/README, claude/REVIEW, gemini/README, gemini/PERSONA_REVIEW, gemini/INFRA_STUDY_…Gemini4}.md, HUMAN/PPT/{README, REVIEW}.md, HUMAN/DISCUSSION/{README, 01/*, 02/*}.md, codex/01~05 + README, evaluation/test-report-20260324.md, docs/bug-reports/*.md (7개)
- 기준: 코드(config/clusters.json, scripts/**, manifests/**, terraform/**, dashboard/**). PPTX 내용은 검토하지 않음(장 수만 unzip으로 셈)
- 코드에서 센 기준값: 클러스터 4 / VM 10 / vCPU 21 / RAM 68GB, 설치 17단계, CiliumNetworkPolicy 12파일(default-deny 1 + allow 10 + istio 1), HPA 5 / PDB 6, 알림 규칙 8, Gatekeeper 제약 4(deny 1·warn 3), REST API 11, 페이지 6, 테스트 프리셋 16(k6 12 + stress-ng 4), `scripts/**/*.sh` 36개

## 1. 인용된 `파일:줄` 근거 재확인 결과 (HUMAN 문서)

모두 열어서 내용까지 확인함. 아래는 **전부 문서 주장과 일치**함.

| 문서의 인용 | 실제 그 줄 | 판정 |
|---|---|---|
| `manifests/argocd/demo-app.yaml:13` | `name: dev-cluster` | 일치 |
| `manifests/jenkins/demo-pipeline.yaml:91` | `argocd app sync … \|\| echo "ArgoCD sync triggered (async)"` | 일치 |
| `manifests/jenkins/demo-pipeline.yaml:48-84` | Security Scan 단계(grep 경고만) | 일치 |
| `manifests/loki-values.yaml:3-4` | `persistence: enabled: false` | 일치 |
| `manifests/monitoring-values.yaml:70-84` | route/receivers, 수신처 webhook-logger뿐 | 일치 |
| `manifests/monitoring-values.yaml:3`, `manifests/jenkins-values.yaml:3` | Grafana `adminPassword: admin`, Jenkins `password: admin` | 일치 |
| `manifests/velero-values.yaml:9` | `s3Url: http://minio.velero.svc:9000` | 일치 |
| `scripts/install/15-install-backup.sh:84` | velero-schedule apply `2>/dev/null \|\| true` | 일치 |
| `scripts/install/15-install-backup.sh:44-80` | SSH로 backup.sh·cron 작성, 75행 실패 시 경고만 | 일치 |
| `scripts/install/12-install-istio.sh:29-34`, `:66` | ingressgateway `service.type=NodePort` 설치 / Gateway apply | 일치 |
| `scripts/boot/02-wait-clusters.sh:42` | `kubeadm init phase certs apiserver` 에 `--service-cidr` 없음 | 일치 |
| `scripts/fix-cluster-ip-drift.sh:9` | "boot.sh 가 --service-cidr 를 안 넘겨 기본값 10.96.0.1" | 일치 |
| `scripts/fix-cluster-ip-drift.sh:121` | cilium/cilium-operator/coredns 무조건 rollout restart | 일치 |
| `manifests/demo/httpbin-app.yaml:21` | `kong/httpbin:latest` | 일치 |
| `portfolio/README.md:5,11,34,51,103` | "6개 클러스터·14대 VM", "Apple Hypervisor.framework" | 일치(인용 정확) |

또한 infra-study·HUMAN/README의 수치(클러스터별 7C/24G·4C/12G·4C/12G·6C/20G, CIDR, HPA min/max, PDB, DestinationRule 3회/30s/50%/100, VirtualService 80/20 + `x-canary`, 대시보드 주기 5/10/30/5초, SSH 타임아웃 8초, `hubble observe --last 200`·`items[0]`, Velero 03시 168h / 매시 24h, etcd 02시 5개 보관, 골든 이미지 Cilium 1.16.5)는 코드와 일치함.

## 2. 발견 사항

| 심각도 | 문서:줄 | 주장 | 실제 (코드 근거) | 수정 제안 |
|---|---|---|---|---|
| HIGH | evaluation/test-report-20260324.md:5, 19, 203-216, 229 | "상태: 모든 이슈 패치 완료", 이슈 4 Prometheus NodePort 30090 "✅ FIXED", 최종 상태 표에 `:30090` | 30090은 저장소 어디에도 없음(`grep -rn 30090 manifests scripts` 0건). `manifests/monitoring-values.yaml`은 Grafana 30300(6행)·Alertmanager 30903(55행)만 NodePort. 보고서 218행도 "Helm 업그레이드 시 초기화될 수 있음"이라 인정 → 재설치하면 사라짐 | 상태를 "이슈 4는 임시 패치(코드 미반영)"로 고치거나 `monitoring-values.yaml`에 `prometheus.service.type/nodePort` 추가 |
| HIGH | evaluation/test-report-20260324.md:242 | prod 클러스터 주요 워크로드에 metrics-server | metrics-server는 dev·staging에만 설치: `scripts/install/11-install-hpa.sh:11` `for CLUSTER in dev staging`. Terraform도 11단계 스크립트 호출뿐(`terraform/main.tf:58`) | prod 행에서 metrics-server 삭제(수동 설치였다면 그렇게 명시) |
| HIGH | codex/03-review-checklist.md:10 | 무결성 스크립트 첫 줄 `cd ~/sideproejct/IaC_apple_sillicon` | 오타(`sideproejct`) + 작성자 환경 경로. 05 문서는 Codex 환경이 다르다고 하고 `cd <repo-root>`(05:122)를 씀 → 그대로 실행하면 실패 | `cd <repo-root>` 또는 "저장소 루트에서 실행"으로 교체 |
| HIGH | codex/03-review-checklist.md:49 | 미흡 항목을 `FEEDBACK-최종재검토.md`에 적는다 | 04:31·05:145-155는 `FEEDBACK-codex.md`에만 쓰고 최종재검토는 "덮어쓰지 않는다"고 함. 또 `scripts/gen-final-feedback.py:40`이 이 파일을 `"w"`로 덮어써 Codex 기록이 사라짐 | 03:49를 `k8scert/<CERT>/FEEDBACK-codex.md`로 고침 |
| MED | HUMAN/README.md:162 (그림 ④ "Loki 쪽 isDefault=false values에 고정") / docs/bug-reports/20260324_092500_grafana_crashloop.md:85-96 | 재발 방지가 values에 반영됨 | `manifests/loki-values.yaml:21-26`에는 `grafana.enabled: false` 아래 `grafana.sidecar.datasources.isDefaultDatasource: false`만 있고 `loki.isDefault` 키 없음. 같은 HUMAN 폴더의 gemini 문서(INFRA_STUDY…Gemini4.md:293)는 "적은 키가 차트 키와 달라 영구 수정 필요"라고 반대로 씀 → **문서끼리 모순(확인됨)**. loki-stack 차트가 어느 키를 읽는지는 오프라인이라 UNVERIFIED | `helm template grafana/loki-stack -f manifests/loki-values.yaml`로 데이터소스 ConfigMap의 `isDefault` 값을 확인한 뒤, 효과 없으면 `loki.isDefault: false` 추가 + 두 문서 표현 통일 |
| MED | HUMAN/EDU/README.md:9, 18 | Claude 4주차 덱 27장 | 실제 61장(`unzip -l` 슬라이드 61개), `claude/README.md:7,22`·`claude/REVIEW.md:8`도 "27장 → 61장 재구성" | 27 → 61로 정정 |
| MED | docs/bug-reports/README.md:9-25 | 버그 리포트 인덱스 3개 파일, 합계 19건 | 폴더에 6개 리포트: 20260324_092500_grafana_crashloop(1건, BUG-008), 20260324_code_review(8건, BUG-009~016), 20260324_doc_consistency(6건, BUG-017~022) 누락 → 실제 34건. 번호도 파일마다 BUG-001부터 다시 시작하고 BUG-008이 대시보드·Grafana에서 중복 → 핵심 교훈 42-44행의 "BUG-003/004/005" 참조가 어느 파일인지 모호 | 3개 파일 추가, 통계 재계산, 참조를 "파일명#BUG-NNN"으로 |
| MED | docs/bug-reports/20260324_doc_consistency.md:9-110 | 문서 전반의 3072MB·66/71.5GB·12단계를 모두 정정함 | 남은 곳: `LEARN/12-troubleshooting.md:115` "21 vCPU / 66GB", `docs/01-infra-architecture.svg:51`·`docs/04-tech-stack-layers.svg:271`·`docs/05-component-interactions.svg:242` "71.5 GB", `docs/03-automation-pipeline.svg:32`·`05-…svg:242` "12-Phase/12 Install Phases" | 리포트에 "SVG·LEARN/12 미반영" 추가하거나 해당 파일 정정 |
| MED | HUMAN/README.md:98, HUMAN/EDU/infra-study-tart-k8s.md:179, HUMAN/PPT/REVIEW.md:71 | Terraform이 01~08단계를 모듈 3개로 다룸 | 08단계의 local-path-provisioner(`scripts/install/08-install-cicd.sh:11-12`)가 Terraform에 없음(`grep -rn local-path terraform` 0건). `terraform/modules/helm-releases/main.tf`는 kube-prometheus-stack·loki·argocd·jenkins만 → Terraform 경로에선 Jenkins PVC가 Pending(BUG-006 재발) | "01~08(단, local-path-provisioner 제외)"로 범위 명시 |
| MED | HUMAN/EDU/gemini/INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.md:5 | `cks`/`seclab` 추가 시 6클러스터·14대 VM까지 확장 가능한 구조 | `config/clusters.json`·`terraform/variables.tf`에 해당 정의 없음, 저장소에 구성 파일 없음(PPT/REVIEW.md:77도 "구성 파일은 저장소 밖"). DISCUSSION 01:110(L21)·infra-study:436은 이 숫자를 "근거 없음"으로 지적 → HUMAN 문서끼리 모순 | "4클러스터·10VM. cks·seclab은 저장소 밖 별도 실습"으로 |
| MED | codex/README.md:33 | 05 문서 = "클러스터 접속·스크린샷 캡처·검증 명령" | 05 제목·본문은 "문서 전용 — 클러스터 없음", 캡처·kubectl 불가(05:1-12) | 표 설명을 "Codex 환경 제약(클러스터 없음)·허용 명령"으로 |
| MED | codex/README.md:37-38, 51; codex/01-project-context.md:115-124 | "출력은 무조건 스크린샷"을 가장 중요한 원칙으로, Codex가 "재검토 → 부족분 반영 → 무결성 검증" 수행; 01 §4는 "문서를 직접 편집·캡처"를 루프로 제시 | 같은 README 3-9행·04:5,13-17·05:114-115는 편집·캡처·반영 금지. 03:78-80만 "Codex 범위 밖"을 명시 | README:51을 "재검토 → 피드백 표 작성"으로, 37-38행은 "교재가 지켜야 할 기준(Codex는 판정만)"으로, 01 §4에 "2·3단계는 Codex 범위 밖" 추가 |
| LOW | codex/README.md:46-48 | 2회차 "텍스트 보강 진행 중" | `k8scert/.review-loop-state.json`: `phase: "iter2-reflect-textfill-DONE; iter3 대기"`, `iter2_textfill` 완료 기록(단 `completed_iterations: 1`로 필드 자체도 불일치) | 진행 상태를 state 파일 기준으로 갱신 |
| LOW | codex/01-project-context.md:71, 80 | 자격증 폴더에 `FEEDBACK-최종재검토.md`만; `certification/`에 etcd 포함 | 5개 자격증 모두 `FEEDBACK-학부생검토.md`도 있음(git ls-files). `certification/`에 etcd 폴더 없음 | 트리에 추가 / etcd 삭제 |
| LOW (UNVERIFIED) | codex/01-project-context.md:92 | KCSA 합격 기준 67% | 저장소 내부(`k8scert/README.md:14`, `k8scert/KCSA/README.md:14`)와는 일치. 외부 공식 기준(75%로 기억)은 오프라인이라 미확인 | 공식 페이지로 재확인 |
| LOW | HUMAN/README.md:173; HUMAN/DISCUSSION/01-scope-limits-improvements/scope-limits-improvements.md:32 | "k6 16개 시나리오" / "k6 16개" | 16개 중 k6는 12개, 4개는 stress-ng(CPU Light/Heavy, Mem 64M/128M) — `dashboard/src/pages/TestingPage.tsx:19-151`. 같은 README 47행은 "k6 · stress-ng 프리셋 16개"로 정확 | "k6 · stress-ng 16개"로 |
| LOW | HUMAN/README.md:106 | "사용자 · k6 — NodePort 30080 → nginx" | 대시보드 k6 Job 대상은 클러스터 내부 `http://nginx-web.demo.svc.cluster.local`(`TestingPage.tsx` 프리셋 config) — NodePort 아님 | k6는 ClusterIP로 들어온다고 분리 표기 |
| LOW | HUMAN/PPT/REVIEW.md:75 | "metrics-server는 staging에만 있음" | dev에도 설치(`11-install-hpa.sh:11`). 반영 문구("staging은 metrics-server+쿼터, prod는 쿼터만")는 맞음 | "(워크로드 클러스터 중) prod에는 없음"으로 |
| LOW | HUMAN/EDU/infra-study-tart-k8s.md:372 vs evaluation/test-report-20260324.md:124 · gemini 문서:287 | Keycloak 헬스 포트 9000 이동 시점: "25부터" vs "26.x부터" | 문서끼리 불일치(코드는 `keycloak-app.yaml:22` 26.1, probe 9000으로 어느 쪽이든 동작). Keycloak 25에서 관리 포트 도입이 맞는 것으로 알고 있으나 외부 사실이라 UNVERIFIED | 한쪽으로 통일 |
| LOW | HUMAN/EDU/gemini/INFRA_STUDY…Gemini4.md:216 | Scale Test 프리셋 쿨다운 60초(Heavy 90초) | Scale Test 3종은 모두 60초, 90초는 `Cascade — Heavy`(`TestingPage.tsx:102` 부근) | "(Cascade Heavy 90초)"로 |
| LOW | HUMAN/EDU/gemini/INFRA_STUDY…Gemini4.md:40 | Prometheus `:30090` | 코드에 없음(위 HIGH 1번과 같은 원인). "별도 패치 기준"이라 단서는 있음 | "NodePort 미설정(kubectl patch 시 30090)"으로 |
| LOW | HUMAN/EDU/gemini/PERSONA_REVIEW.md:56; HUMAN/EDU/gemini/README.md:21 | 산출 경로 `study/INFRA_STUDY_…`; 재빌드 명령 `/home/ywlee/.cache/ti-doc-tools/venv/bin/python …` | 파일은 `HUMAN/EDU/gemini/`에 있음. 개인 venv 절대경로는 다른 환경에서 실행 불가(EDU/README.md:28은 `python HUMAN/EDU/gemini/generate_study_pptx.py`) | 경로 갱신, 명령을 EDU/README와 통일 |
| LOW | HUMAN/DISCUSSION/02-mlops-direction/mlops-direction.md:5 | 01 문서 "한계 L1~L21" | 01 v2는 L22·L23·L25까지 있음(DISCUSSION/README.md:102도 L1~L25) | L1~L25로 |
| LOW | HUMAN/README.md:62, 153 / infra-study:150 (누락) | Harbor가 platform에 있음 | 노드 containerd 신뢰 설정은 `${WORKER_IP}:30500`(`17-install-harbor.sh:40-46`)인데 `harbor-values.yaml:1-6`은 30400만 노출 → 노드가 30500으로 pull 불가. gemini 문서:245만 이 드리프트를 적음 | "알려진 빈틈"에 Harbor 포트 불일치 추가 |
| LOW | HUMAN/EDU/gemini/INFRA_STUDY…Gemini4.md:76-77 (및 Jenkins 7단계를 "확인"으로 서술한 HUMAN/README.md:146) | Smoke/Health 단계가 Keycloak 상태를 확인 | `demo-pipeline.yaml:254`는 `:30880/health/ready`를 호출하나 헬스 엔드포인트는 관리 포트 9000(`keycloak-app.yaml:50-57`)이고 NodePort는 8080만 노출 → 항상 DOWN 출력(실패로 안 막음) | 문서에 "Keycloak 헬스 확인은 현재 포트 불일치로 무의미" 표기 또는 파이프라인 수정 |
| LOW | evaluation/test-report-20260324.md:15, 34, 251 | 셸 스크립트 32개 | 현재 `git ls-files 'scripts/*.sh'` 36개(fix-cluster-ip-drift·setup-ssh-keys·capture-shot·shutdown-all 등 이후 추가) | "당시 32개" 명시 |
| LOW | docs/bug-reports/20260227_040000_dashboard.md:167, 176 | BUG-006 카테고리 "백엔드", `parseDurationSec()` 추가 | 함수는 프론트엔드 `dashboard/src/pages/TestingPage.tsx:158`에 있음(서버에는 없음) | 카테고리를 프론트엔드로 |
| LOW | docs/bug-reports/20260226_000600_vm_deployment.md:11, 67, 86, 114 | `setup_cluster.sh`로 대체; `useradd`로 프로비저닝; stderr를 로그 파일로 | `setup_cluster.sh`는 없음(현재 `scripts/install.sh`). `useradd`는 scripts 어디에도 없음(기본 admin 계정 사용). `vm.sh:43` `tart run … &`은 로그 리다이렉트 없음 | "이후 scripts/install.sh 체계로 재편" 주석 추가, useradd·로그 문구 정정 |

## 3. 버그 리포트 / 평가 보고서 — 수정 여부 대조

| 리포트 · 항목 | 리포트 상태 | 현재 코드 | 판정 |
|---|---|---|---|
| vm_deployment BUG-001 `--config` 제거 | 수정 | `scripts/lib/vm.sh:43` `--no-graphics --net-softnet-allow=0.0.0.0/0` | 수정됨 |
| installation BUG-001 heredoc | 수정 | `scripts/lib/ssh.sh:23-25` | 수정됨 |
| installation BUG-002 conntrack | 수정 | `scripts/lib/k8s.sh:48` | 수정됨 |
| installation BUG-003 softnet | 수정 | `vm.sh:43` | 수정됨 |
| installation BUG-004 k8sServiceHost | 수정 | `k8s.sh:193-194` | 수정됨 |
| installation BUG-005 / code_review BUG-010 `grep -cv " Ready "` | 수정 | `k8s.sh:161` | 수정됨 |
| installation BUG-006 local-path + `admin.password` | 수정 | `08-install-cicd.sh:11-12`, `jenkins-values.yaml:2-3` | 수정됨(Terraform 경로엔 local-path 없음, 위 MED) |
| installation BUG-007 / code_review BUG-012 / doc BUG-017·022 prod-master 2C/4096 | 수정 | `config/clusters.json`, `terraform/variables.tf:71` 둘 다 cpu 2 / 4096 | 수정됨 |
| dashboard BUG-001 ESM `__dirname` | 수정 | `dashboard/server/config.ts:3-5` | 수정됨 |
| dashboard BUG-002 마지막 컬럼 | 수정 | `dashboard/server/collectors/tart.ts:24` | 수정됨 |
| dashboard BUG-004 `_COMMON_DIR` | 수정 | `scripts/lib/common.sh:4` | 수정됨 |
| dashboard BUG-006 parseDurationSec | 수정 | `TestingPage.tsx:158` | 수정됨(위치만 프론트) |
| dashboard BUG-007 strictPort | 수정 | `dashboard/vite.config.ts:8-9` | 수정됨 |
| dashboard BUG-008 sre-test 정책 | 수정 | `dashboard/server/jobs.ts:8-19` | 수정됨 |
| grafana BUG-008 isDefault | "권장"(열림처럼 서술) | `loki-values.yaml:21-26`에 `isDefaultDatasource: false` 추가됨, 권장 키(`isDefault`)와 다름 | 상태 서술이 낡음 + 실효성 UNVERIFIED (위 MED) |
| code_review BUG-009 print_access_info | 수정 | `scripts/demo.sh:146-151` 인라인 | 수정됨 |
| code_review BUG-011 `base64 --decode` | 수정 | `08-install-cicd.sh:43,47` | 수정됨 |
| code_review BUG-013 `--install` | 수정 | `09-install-alerting.sh:10` | 수정됨 |
| code_review BUG-014 trap INT TERM | 수정 | `build-golden-image.sh:46` | 수정됨 |
| code_review BUG-015 `read -rp` | 수정 | `destroy.sh:10` | 수정됨 |
| code_review BUG-016 / doc BUG-018 README 68GB | 수정 | `README.md:111,116,121,217` | 수정됨(LEARN/12·SVG 잔존, 위 MED) |
| evaluation 이슈 1 recharts formatter | FIXED | `LoadAnalysisPage.tsx:695`, `ScalingPage.tsx:195` | 수정됨 |
| evaluation 이슈 3 Keycloak 3건 | FIXED | `keycloak-app.yaml:18,22,51,57`, `postgres-app.yaml:18`, `allow-keycloak-egress.yaml`, `10-install-network-policies.sh:22` | 수정됨 |
| evaluation 이슈 4 Prometheus 30090 | FIXED | 코드에 없음 | **코드 미반영** (위 HIGH) |

열린 것으로 적혀 있는데 이미 고쳐진(낡은) 항목: grafana 리포트의 "재발 방지 권장"(values에 일부 반영됨). 그 외 "열림"으로 남은 항목은 없음.

## 4. codex/ — 저장소 현재 상태와 대조

- 일치: `k8scert/CLAUDE.md`(§4 절대 규칙·§5 문서 작성 규약 존재), `.review-loop-state.json`, 자격증 5개 폴더의 01~05 문서·daily 수(KCNA 10·KCSA 10·CKA 20·CKAD 14·CKS 14), `scripts/capture-shot.sh`·`wf-final-review.js`·`gen-final-feedback.py`, `scripts/setup-ssh-keys.sh`의 `~/.ssh/config` Host 별칭(= `ssh <vm-별칭>` 안내 근거)
- 불일치: 위 표의 03:10(경로), 03:49(출력 파일), README:33·37-38·51(역할 모순), README:46-48(진행 상태), 01:71·80(트리)

## 5. 문서별 총평

- **HUMAN/README.md · EDU/infra-study-tart-k8s.md · DISCUSSION/01**: 인용 근거와 수치가 코드와 거의 정확히 맞음. Terraform 범위·Loki isDefault·k6 개수 같은 세부만 고치면 됨
- **HUMAN/EDU/README.md**: Claude 덱 장 수(27)가 재구성 전 값으로 남음
- **HUMAN/EDU/gemini/**: 내용은 대체로 정확하나 6클러스터·14VM 확장 서술, 옛 경로(`study/`), 개인 venv 경로가 남음. Loki 키 문제는 이 문서 쪽 서술이 더 정확할 가능성
- **docs/bug-reports/README.md**: 3월 24일 리포트 3개(15건)가 인덱스에 빠져 있어 **인덱스 전체가 낡음**
- **evaluation/test-report-20260324.md**: "모든 이슈 패치 완료"가 과장(Prometheus NodePort 코드 미반영), prod metrics-server 오기
- **codex/**: 역할 정의(문서 리뷰만)와 남은 문장(반영·캡처·최종재검토 파일 쓰기, 개인 경로 cd)이 서로 충돌 → Codex가 그대로 따르면 실패하거나 기존 피드백 파일을 덮어쓸 수 있음

## 6. 집계

- HIGH 4 · MED 8 · LOW 16 (UNVERIFIED 표시 2건 포함)
