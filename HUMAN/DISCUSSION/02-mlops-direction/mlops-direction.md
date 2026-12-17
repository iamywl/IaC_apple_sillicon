# [Claude 작성] MLOps 확장 — 이 프로젝트는 어느 방향으로 가야 하나

- 작성: Claude (Anthropic AI) · 2026-12-17 · v2 (페르소나 검토 반영, 검토 기록은 [`REVIEW.md`](./REVIEW.md))
- 성격: 결정 문서가 아니라 **논의용 문서**임. 선택지와 근거를 놓고 방향을 정하기 위함
- 함께 볼 문서: [`../01-scope-limits-improvements/`](../01-scope-limits-improvements/) (한계 L1~L21, 개선 P0~P5)
- 외부 사실(이미지 · 도구 동작)은 2026-12-17에 확인한 내용임. 버전이 바뀌면 다시 확인해야 함

---

## 1. 핵심 질문

> 이 플랫폼에 MLOps를 얹는다면, **무엇을 증명하기 위해**, **어떤 순서로**, **어디까지** 할 것인가?

- 프로젝트 목표는 "트래픽이 흐르는 플랫폼 1개로 인프라 · 미들웨어 · 보안 · 관측 · SRE를 증명"하는 것임
- MLOps는 이 목표의 **새 주인공**이 될 수도, **또 하나의 무대**가 될 수도 있음 → 이 구분이 방향을 가름

```mermaid
flowchart LR
    Q{"MLOps를<br/>무엇으로 둘까"}
    Q -->|"새 주인공"| A["ML 파이프라인 자체를 증명<br/>학습 · 추적 · 레지스트리 · 서빙"]
    Q -->|"무대"| B["추론 API를 트래픽 원천으로 씀<br/>배포 · 관측 · 장애 복구를 증명"]
    A --> A1["직무: MLOps 엔지니어"]
    B --> B1["직무: SRE · 플랫폼 엔지니어<br/>(지금 목표와 같음)"]
```

## 2. 지금 플랫폼의 제약

| 제약 | 현황 | MLOps에 주는 영향 |
|---|---|---|
| GPU | **Tart(Virtualization.framework)** 리눅스 게스트는 Apple GPU(Metal)를 못 씀. Metal 전달은 macOS 게스트에만 있고, 리눅스 게스트의 virtio-gpu는 화면 출력용(2D)뿐임 | 클러스터 안 학습 · 추론은 CPU뿐 |
| 아키텍처 | VM이 ARM64 | 도구별 arm64 이미지 확인이 필요함 → 아래 표 |
| 자원 | 호스트 16코어 · 128GB 중 VM에 vCPU 21 · RAM 약 68GB 배정 | 메모리는 여유가 있으나 **CPU는 이미 오버커밋**이라 CPU가 병목 |
| 저장소 | S3 호환 저장소가 없음 | 모델 아티팩트 · 데이터셋 둘 곳이 없음 (Velero도 같은 이유로 멈춤, L5) |
| 배포 | ArgoCD에 dev가 등록되지 않음 (L1) | 모델 서빙도 GitOps로 배포할 수 없음 |
| 관측 | Prometheus가 platform만 수집 (L2), 트레이스 없음 (L19) | 추론 지연 · 에러를 클러스터 너머로 못 봄 |
| 진입 | NodePort 진입 + STRICT mTLS 충돌 가능성 (L9) | 호스트 → 클러스터 MLflow 기록 경로를 따로 만들어야 함 |

- GPU 제약은 **Tart(VZ)에 한정**된 것임
  - libkrun/krunkit(Podman machine · Lima)은 virtio-gpu + Venus → MoltenVK로 리눅스 게스트에 Vulkan을 줌
  - 다만 실험 단계이고 PyTorch MPS · CUDA는 쓸 수 없어, 이 프로젝트에서는 **검토 후 배제**함
- 결론: **MLOps 이전에 풀어야 할 선결 과제가 01 문서의 P0~P2와 거의 겹침**

### arm64 이미지 확인 결과 (2026-12-17, 레지스트리 manifest 조회)

| 도구 | 이미지 | linux/arm64 |
|---|---|---|
| MLflow | `ghcr.io/mlflow/mlflow` | 있음 |
| Argo Workflows | `workflow-controller`, `argoexec` | 있음 |
| KServe | `kserve-controller`, `storage-initializer`, `sklearnserver` | 있음 |
| KServe | `huggingfaceserver` | **없음 (amd64 전용)** → HF 모델은 직접 빌드(Harbor)하거나 sklearn · ONNX 런타임 사용 |
| MinIO 커뮤니티판 | 공식 이미지 | **배포 중단** (2025-10부터 소스로만 배포, 유지보수 모드) → 아래 위험 참고 |

## 3. 선택지

```mermaid
flowchart LR
    subgraph A["A. 경량 스택 (클러스터 안)"]
        A3["Argo Workflows<br/>재학습"] --> A1["MLflow<br/>추적 · 레지스트리"] --> A2["KServe Raw<br/>또는 Deployment"]
        A4[("S3 저장소")] --- A1
    end
    subgraph B["B. Kubeflow 전체"]
        B1["Pipelines · Notebooks<br/>Training Operator · KServe"]
    end
    subgraph C["C. 하이브리드"]
        C1["Mac 호스트<br/>MLX · PyTorch MPS"] -->|"기록"| C2["클러스터 MLflow"] --> C3["클러스터 서빙"]
    end
    subgraph D["D. 서빙만 (무대)"]
        D1["작은 모델"] --> D2["추론 API<br/>Istio 카나리 · HPA"] --> D3["Prometheus SLO"]
    end
```

| 기준 | A. 경량 스택 | B. Kubeflow 전체 | C. 하이브리드 | D. 서빙만 |
|---|---|---|---|---|
| 지금 목표와 맞는 정도 | 중간 | 낮음 | 중간 | **높음** |
| 추가 자원 (requests 기준 추정, 실측 전) | vCPU 3~4 · 6~8GB | vCPU 8 안팎 · 16GB 이상 | A와 비슷 + 호스트 학습 | vCPU 2~4 · 4~8GB |
| arm64 위험 | 낮음~중간 (HF 런타임만 없음) | 높음 (구성 요소가 많음) | A와 같음 | 낮음 (이미지를 직접 빌드) |
| 선결 과제 | S3 저장소 · ArgoCD · 관측 연결 · cert-manager | A + 대규모 의존성 | A + 호스트 진입 경로 | ArgoCD · 관측 연결 |
| 보여 주는 것 | 실험 → 등록 → 서빙 흐름 | 엔드투엔드 ML 플랫폼 | GPU 제약을 설계로 푼 판단 | 모델 배포 · 롤백 · SLO 운영 |
| 운영 부담 | 중간 | 매우 큼 | 중간 | 작음 |

- KServe RawDeployment는 Knative 없이 일반 Deployment + HPA로 돎 (scale-to-zero 없음)
  - 대신 KServe 웹훅에 **cert-manager**가 필요함
  - 내장 카나리(`canaryTrafficPercent`)는 Serverless 모드 기준 기능으로 알려져 있음 → Raw 모드에서는 **지금 쓰는 Istio VirtualService로 카나리를 직접 걺** (문서 재확인 필요)

## 4. 방향 제안 (논의 출발점)

```mermaid
flowchart LR
    S0["0단계<br/>선결 과제<br/>01 문서 P0~P2"] --> S1["1단계 — D<br/>결제 흐름 안의<br/>추론 API"]
    S1 --> S2["2단계 — C<br/>호스트 학습 → MLflow<br/>→ 클러스터 서빙"]
    S2 --> S3["3단계 — A 일부<br/>Argo Workflows로<br/>재학습 자동화"]
    S3 -.-> S4["보류 — B<br/>Kubeflow 전체"]
```

| 단계 | 목표 | 산출물 | 선결 | 기간 (추정) |
|---|---|---|---|---|
| 0 | 연결 · 저장소 바로잡기 | 01 문서 P0~P2 완료 | — | 4~5주 |
| 1 — D | 01 문서 P3 무대(주문 · 결제)에 **이상 거래 점수 추론 호출**을 넣어 한 흐름으로 묶음 | 카나리 교체 · 롤백 시간 실측표, 추론 p95 대시보드 캡처 | 0단계, OpenTelemetry(트레이스) | 3주 |
| 2 — C | 학습은 Mac 호스트 GPU(MPS), 기록 · 등록은 클러스터 MLflow | MLflow 실험 화면, 호스트 ↔ 클러스터 경로 설계 ADR | S3 저장소, Ingress gateway(호스트 진입) | 2주 |
| 3 — A 일부 | 재학습 → 평가 → 등록 → 카나리 배포 자동화 | Argo Workflows 실행 기록, 리드 타임 측정 | cert-manager(KServe 쓸 때) | 2~3주 |
| 보류 — B | — | — | — | Mac 한 대 · CPU 오버커밋 조건에서 얻는 것이 적음 |

- 1단계를 P3 무대와 **합친 이유**: 트레이스(L19) · 미들웨어 · ML 서빙을 한 요청 흐름 안에서 함께 증명할 수 있음
- 01 문서의 순서와 맞춤: MLOps는 P0~P2 뒤, **P3와 함께** 시작하고 P4(장애 실측)에서 모델 롤백도 같이 잼
- **주장 범위**: 1단계(D)만으로는 "MLOps 엔지니어"라고 주장하지 않음. "ML 서빙을 운영할 줄 아는 SRE · 플랫폼 엔지니어"까지가 범위임

### 기존 구성 요소 재사용

| 기존 구성 | MLOps에서의 쓰임 |
|---|---|
| Istio VirtualService · DestinationRule | 모델 버전 카나리 · 섀도 트래픽, 이상치 격리 |
| HPA · PDB | 추론 서버 확장 · 가용성 |
| Harbor | 모델 서빙 이미지 저장 · 취약점 스캔 (HF 런타임 arm64 직접 빌드 포함) |
| Sealed Secrets | S3 저장소 접근 키 암호화 |
| Gatekeeper | 서빙 파드에 리소스 limits · 이미지 출처 강제 |
| k6 · SRE 대시보드 | 추론 API 부하 실험, 지연 분포 관찰 |

### 측정할 지표 (안)

| 지표 | 종류 | 의미 |
|---|---|---|
| 추론 p95 지연 · 에러율 | 서빙 SLO | 사용자 체감 품질 |
| 요청당 CPU 비용 | 효율 | CPU 오버커밋 환경에서 추론이 다른 클러스터에 주는 부담 |
| 카나리 구간 예측 분포 차이 | **모델 품질 신호** | 새 모델이 "나쁜 모델"인지 감지하는 기준 (구버전 대비 점수 분포 차이) |
| 모델 교체 시간 | 배포 | 등록 → 카나리 → 전체 전환까지 |
| 롤백 시간 (모델 MTTR) | 복구 | 품질 신호 경보 → 이전 버전 복귀까지 |
| 재학습 리드 타임 | 자동화 | 데이터 갱신 → 새 모델 서빙까지 (3단계) |

## 5. 위험과 확인할 것

- **S3 호환 저장소 선택**: MinIO 커뮤니티판은 공식 이미지 배포가 멈췄고, 알려진 취약점(CVE-2025-62506)도 커뮤니티판에서는 패치되지 않음
  - 후보: Chainguard MinIO 이미지 · SeaweedFS · Garage 등 → 0단계에서 하나를 골라 Velero · MLflow가 함께 씀
- KServe Raw 모드의 카나리 경로와 STRICT mTLS · Cilium 정책 상호작용은 실제 설치로 확인 필요
- CPU 오버커밋 상태에서 추론 부하를 걸면 다른 클러스터의 지연이 같이 흔들릴 수 있음 → 실험 시 쿼터 · 노드 분리로 격리
- MLOps를 추가해도 01 문서의 한계(백업 · 연결 · MTTR)가 그대로면 포트폴리오 메시지가 흐려짐

### 근거 링크

- MinIO 배포 방식 변경: https://github.com/minio/minio · https://www.chainguard.dev/unchained/secure-and-free-minio-chainguard-containers
- KServe 이미지: https://hub.docker.com/r/kserve/huggingfaceserver/tags · https://hub.docker.com/r/kserve/sklearnserver/tags
- KServe Raw 모드 · cert-manager: https://kserve.github.io/website/0.15/admin/kubernetes_deployment · https://kserve.github.io/website/0.15/modelserving/autoscaling/raw_deployment_autoscaling
- 리눅스 게스트 GPU: https://developer.apple.com/forums/thread/830147 · https://lima-vm.io/docs/config/vmtype/krunkit/ · https://developers.redhat.com/articles/2025/06/05/how-we-improved-ai-inference-macos-podman-containers

## 6. 열린 질문

1. MLOps 엔지니어 직무에도 지원할 것인가? (그렇다면 2~3단계 비중을 높여야 함)
2. 1단계 이상 거래 점수 모델은 무엇이 좋은가 (규칙 기반 대비 sklearn 모델 등) — 트래픽 실험에 맞는 크기는?
3. 2단계에서 호스트 학습을 "클러스터 밖"으로 둔 설계를 ADR로 어떻게 남길 것인가?
4. S3 호환 저장소는 무엇으로 할 것인가 (Velero · MLflow 공용)?
