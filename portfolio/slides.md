---
marp: true
theme: default
paginate: true
size: 16:9
style: |
  section {
    font-family: 'Apple SD Gothic Neo', 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #F8FAFC;
    color: #0F172A;
    padding: 36px 48px;
    font-size: 17px;
    line-height: 1.45;
  }
  section.hero {
    background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
    color: #F8FAFC;
  }
  section.hero h1 { color: #FFFFFF; font-size: 42px; margin-bottom: 10px; }
  section.hero h2 { color: #93C5FD; font-size: 20px; font-weight: 500; border: none; }
  section.hero a { color: #60A5FA; }
  h1 { color: #0F172A; font-size: 28px; margin: 0 0 6px 0; }
  h2 { color: #1E3A8A; font-size: 24px; border-bottom: 2px solid #2563EB; padding-bottom: 6px; margin: 0 0 14px 0; }
  h3 { color: #0F172A; font-size: 17px; margin: 6px 0; }
  .tag {
    display: inline-block; background: #DBEAFE; color: #1D4ED8;
    font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; margin-bottom: 8px;
  }
  .hero .tag { background: #1D4ED8; color: #FFFFFF; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
  .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .grid5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
  .card {
    background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 4px solid #2563EB;
    border-radius: 10px; padding: 12px 14px; font-size: 14px;
  }
  .card.teal { border-top-color: #0D9488; }
  .card.indigo { border-top-color: #4F46E5; }
  .card.amber { border-top-color: #D97706; }
  .card.red { border-top-color: #DC2626; }
  .card.green { border-top-color: #059669; }
  .card.purple { border-top-color: #7C3AED; }
  .hero .card { background: rgba(30,41,59,0.85); border-color: #334155; color: #E2E8F0; }
  .kpi-num { font-size: 24px; font-weight: 800; color: #60A5FA; line-height: 1.1; }
  .kpi-lbl { font-size: 12px; color: #CBD5E1; margin-top: 4px; }
  .flow {
    display: flex; align-items: stretch; justify-content: space-between; gap: 6px; margin: 10px 0;
  }
  .step {
    flex: 1; background: #FFFFFF; border: 1.5px solid #2563EB; border-radius: 8px;
    padding: 10px 8px; text-align: center; font-size: 13px;
  }
  .step.dark { background: #0F172A; color: #FFFFFF; border-color: #3B82F6; }
  .step.red { background: #FEF2F2; border-color: #DC2626; }
  .step.green { background: #ECFDF5; border-color: #059669; }
  .step.teal { background: #F0FDFA; border-color: #0D9488; }
  .step.amber { background: #FFFBEB; border-color: #D97706; }
  .arr { display: flex; align-items: center; font-size: 20px; font-weight: 800; color: #2563EB; }
  .pill {
    display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700;
    background: #EFF6FF; color: #1D4ED8; margin: 2px;
  }
  .pill.green { background: #ECFDF5; color: #059669; }
  .pill.red { background: #FEF2F2; color: #DC2626; }
  .pill.amber { background: #FFFBEB; color: #B45309; }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  th { background: #0F172A; color: #FFFFFF; padding: 7px 9px; text-align: left; }
  td { background: #FFFFFF; border: 1px solid #CBD5E1; padding: 6px 9px; vertical-align: top; }
  footer { font-size: 11px; color: #64748B; }
---

<!-- _class: hero -->
<!-- _paginate: false -->

<div class="tag">INFRASTRUCTURE · DEVOPS · SRE PORTFOLIO</div>

# Tart Multi-Cluster Kubernetes Infrastructure

## Apple Silicon Mac 1대 위에 6개 K8s 클러스터 · 14대 VM을 코드로 구축하고<br>eBPF Zero-Trust · Istio 메시 · 풀스택 SRE 대시보드까지 실측 검증한 프로젝트

<div class="grid5" style="margin-top: 28px;">
  <div class="card"><div class="kpi-num">6 Clusters</div><div class="kpi-lbl">14 ARM64 VMs</div></div>
  <div class="card teal"><div class="kpi-num">17-Phase</div><div class="kpi-lbl">원클릭 IaC 파이프라인</div></div>
  <div class="card indigo"><div class="kpi-num">67% 단축</div><div class="kpi-lbl">골든 이미지 45→15분</div></div>
  <div class="card green"><div class="kpi-num">&lt; 10ms</div><div class="kpi-lbl">SRE 캐시 API 응답</div></div>
  <div class="card amber"><div class="kpi-num">791장</div><div class="kpi-lbl">CNCF 5종 실측 캡처</div></div>
</div>

<div style="margin-top: 34px; font-size: 15px; color: #CBD5E1;">
🔗 <b>GitHub</b>: <a href="https://github.com/iamywl/IaC_apple_sillicon">https://github.com/iamywl/IaC_apple_sillicon</a> &nbsp;|&nbsp;
✉ <b>Contact</b>: yoonwoodev@kakao.com &nbsp;|&nbsp; <b>Period</b>: 2026.02 ~ 2026.06 (144 Commits)
</div>

---

<div class="tag">01 · PROFILE & PHILOSOPHY</div>

## 개발자 철학 · 이력 · 핵심 스킬스택

> **"재현 불가능한 인프라는 기술 부채다 — 코드로 검증하고, 관측으로 증명한다."**

<div class="grid3" style="margin-bottom: 12px;">
  <div class="card"><b>1. Everything as Code</b><br>SSoT(<code>clusters.json</code>) 하나로 14 VM·6 클러스터 완전 재현</div>
  <div class="card teal"><b>2. Observability-First</b><br>추측 금지 · Hubble/PromQL/실측 캡처로 근본 원인 특정</div>
  <div class="card indigo"><b>3. Separation of Concerns</b><br>관제↔워크로드 · 수집↔조회 · 선언형↔명령형 철저한 분리</div>
</div>

<div class="grid2">
  <div class="card">
    <h3>📌 이력 및 연구 활동</h3>
    • <b>2026.02~06</b>: Tart Multi-Cluster K8s IaC & SRE Dashboard 단독 구축 (144 커밋)<br>
    • <b>2026.03~06</b>: CNCF 5종(KCNA·KCSA·CKA·CKAD·CKS) 실측 랩 (110문서·791캡처)<br>
    • <b>2026.03~04</b>: 21개 클라우드 네이티브 오픈소스 심화 문서화 (156문서)<br>
    • <b>Contact</b>: <a href="https://github.com/iamywl">github.com/iamywl</a> · <code>yoonwoodev@kakao.com</code>
  </div>
  <div class="card teal">
    <h3>🛠 핵심 스킬스택</h3>
    <span class="pill">Tart VM</span><span class="pill">Terraform</span><span class="pill">Bash IaC</span><span class="pill">kubeadm v1.31</span><br>
    <span class="pill green">Cilium eBPF</span><span class="pill green">Hubble</span><span class="pill green">Istio mTLS</span><span class="pill green">Zero-Trust L7</span><br>
    <span class="pill amber">Prometheus</span><span class="pill amber">Grafana</span><span class="pill amber">Loki</span><span class="pill amber">k6</span><br>
    <span class="pill">Jenkins CI</span><span class="pill">ArgoCD GitOps</span><span class="pill">Harbor</span><span class="pill">Kyverno·Falco·gVisor</span><br>
    <span class="pill green">React 19</span><span class="pill green">TypeScript</span><span class="pill green">Express</span><span class="pill green">SSH Pool</span>
  </div>
</div>

---

<div class="tag">02 · PROJECT SUMMARY</div>

## 프로젝트 서머리 & 모듈별 바로가기

<div class="grid3">
  <div class="card"><b>① 멀티클러스터 IaC 파이프라인</b><br>6 클러스터 · 14 VM · 17단계 자동화<br>Terraform 3모듈 + 골든 이미지(67%↓)<br><a href="#4">→ Slide 4</a> · <a href="#7">Slide 7</a></div>
  <div class="card indigo"><b>② 아키텍처 결정 & 트레이드오프</b><br>8대 ADR 의사결정 근거<br>AWS/Ansible 대신 로컬 스택을 택한 이유<br><a href="#5">→ Slide 5</a> · <a href="#6">Slide 6</a></div>
  <div class="card teal"><b>③ Zero-Trust L7 & Istio 메시</b><br>Cilium eBPF(kube-proxy 대체)<br>GET 필터 · STRICT mTLS · 카나리 80/20<br><a href="#8">→ Slide 8</a></div>
  <div class="card green"><b>④ 풀스택 SRE 대시보드 & k6</b><br>SSH Pool + 4수집기 + &lt;10ms 캐시<br>16개 부하 시나리오 → HPA 연쇄 확장<br><a href="#9">→ Slide 9</a></div>
  <div class="card purple"><b>⑤ Jenkins 7단계 CI & ArgoCD</b><br>K8s 동적 빌드 Pod · 보안 스캔<br>Auto-Sync · Self-Heal · Harbor · Sealed<br><a href="#10">→ Slide 10</a></div>
  <div class="card red"><b>⑥ 실전 트러블슈팅 7선 & CNCF 랩</b><br>IP Drift · Cilium 순환 · Keycloak 3중장애<br>Grafana · gVisor v3 · 791장 실측 캡처<br><a href="#11">→ Slide 11</a> · <a href="#12">Slide 12</a></div>
</div>

<div class="grid3" style="margin-top: 12px;">
  <div class="step teal"><b>🏆 가장 큰 규모</b><br>단일 Mac(128GB) 위 6 클러스터·14 VM·71 매니페스트·40 TS/React·144 커밋</div>
  <div class="step"><b>🔬 주요 연구 분야</b><br>IaC 재현성 · eBPF 네트워킹 · Zero-Trust 보안 · HPA 정량 성능 공학</div>
  <div class="step dark"><b>🔗 GitHub & 문서</b><br><a href="https://github.com/iamywl/IaC_apple_sillicon" style="color:#93C5FD;">iamywl/IaC_apple_sillicon</a><br>36 스크립트 · 13 TF · 110 K8s문서</div>
</div>

---

<div class="tag">03 · SYSTEM ARCHITECTURE</div>

## 전체 멀티클러스터 아키텍처 도해 (6 Clusters · 14 VMs)

<div style="border: 2px solid #0F172A; border-radius: 12px; padding: 12px; background: #FFFFFF;">
  <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
    <span class="pill" style="background:#0F172A; color:#FFF;">Apple Silicon MacBook Pro (M4 Max · 16 Core · 128GB RAM · Hypervisor.framework)</span>
    <span class="pill green">softnet L3 VM↔VM 통신 · ARM64 Native</span>
  </div>
  <div class="grid3">
    <div class="card"><b>platform (관제 · 3 VM · 7C/24G)</b><br><small>10.10/16 · Svc 10.96/16</small><br>• worker1: Prometheus·Grafana·Loki·Alert<br>• worker2: Jenkins·ArgoCD·Harbor·Velero</div>
    <div class="card teal"><b>dev (개발/실험 · 2 VM · 4C/12G)</b><br><small>10.20/16 · Svc 10.97/16</small><br>• Istio mTLS · Cilium L7 · HPA/PDB<br>• nginx·httpbin·redis·pg·mq·keycloak</div>
    <div class="card indigo"><b>staging (사전검증 · 2 VM · 4C/12G)</b><br><small>10.30/16 · Svc 10.98/16</small><br>• metrics-server · ResourceQuota<br>• prod 배포 전 최종 검증</div>
    <div class="card green"><b>prod (운영 HA · 3 VM · 6C/20G)</b><br><small>10.40/16 · Svc 10.99/16</small><br>• worker1/2 이중화 고가용성<br>• Cilium eBPF · PDB · etcd DR</div>
    <div class="card purple"><b>cks (보안 실기 · 2 VM · 4C/12G)</b><br><small>10.50/16 · Svc 10.100/16</small><br>• containerd 2.2.1(v3) · gVisor(runsc)<br>• Kyverno · Trivy · etcd 암호화</div>
    <div class="card amber"><b>seclab (런타임 보안 · 2 VM · 4C/12G)</b><br><small>10.60/16 · Svc 10.101/16</small><br>• Falco 커스텀 룰 침입 탐지<br>• Istio 1.24.2 STRICT mTLS 실측</div>
  </div>
  <div class="flow" style="margin-top:10px; margin-bottom:0;">
    <div class="step dark"><b>⚙ Host IaC & Day-2 Control</b><br>clusters.json(SSoT) → Bash 17단계 + Terraform 3모듈 + fix-cluster-ip-drift.sh</div>
    <div class="arr">⇄</div>
    <div class="step dark"><b>📊 SRE Operations Dashboard (React 19 + Express)</b><br>SSH Pool + 4 Collectors(5~30s) + Cache-Aside(&lt;10ms) + k6 16 Scenarios</div>
  </div>
</div>

---

<div class="tag">04 · ARCHITECTURE DECISIONS (ADR)</div>

## 왜 이런 아키텍처를 선택했는가? — 핵심 의사결정 8선

<div class="grid4">
  <div class="card"><b>ADR-1 · Tart VM</b><br><span class="pill red">대안: Docker/VBox</span><br>Apple Hypervisor 네이티브 ARM64 + CLI 자동화</div>
  <div class="card teal"><b>ADR-2 · 4+2 분리</b><br><span class="pill red">대안: 단일 NS 분리</span><br>관제·서비스·보안 물리 격리 & 장애 전파 차단</div>
  <div class="card indigo"><b>ADR-3 · kubeadm</b><br><span class="pill red">대안: k3s/kind</span><br>PKI·Static Pod·etcd 직접 제어 + kube-proxy 제거</div>
  <div class="card purple"><b>ADR-4 · Bash+TF</b><br><span class="pill red">대안: 단일 도구</span><br>TF 상태/의존성 + Bash 디버깅·Day-2 운영</div>
  <div class="card teal"><b>ADR-5 · Cilium eBPF</b><br><span class="pill red">대안: iptables O(n)</span><br>eBPF O(1) + L7 HTTP 필터 + Hubble 단일 통합</div>
  <div class="card"><b>ADR-6 · softnet</b><br><span class="pill red">대안: NAT/Bridged</span><br>VM↔VM L3 직접 통신 확보(IP 변동은 스크립트 복구)</div>
  <div class="card green"><b>ADR-7 · Golden Image</b><br><span class="pill red">대안: 10대 개별설치</span><br><code>k8s-golden</code> 사전 베이킹 → 45분→15분(67%↓)</div>
  <div class="card amber"><b>ADR-8 · Cache-Aside</b><br><span class="pill red">대안: 실시간 SSH</span><br>백그라운드 4수집기 + 캐시 → &lt;10ms·부분장애 격리</div>
</div>

---

<div class="tag">05 · TECH STACK & TRADE-OFFS</div>

## 기술 스택 7계층 도해 & 더 좋은 스택을 쓰지 못한 이유

<div class="grid2">
  <div>
    <h3>📐 Top-Down 7계층 스택</h3>
    <table>
      <tr><th>계층</th><th>기술 스택 & 역할</th></tr>
      <tr><td><b>L7 UI/Test</b></td><td>React 19 · Express · Recharts · k6(16시나리오) · stress-ng</td></tr>
      <tr><td><b>L6 CI/CD</b></td><td>Jenkins(7단계 K8s Agent) · ArgoCD · Harbor · Helm v3</td></tr>
      <tr><td><b>L5 Observe</b></td><td>Prometheus · Grafana · Loki · AlertManager(8규칙) · Hubble</td></tr>
      <tr><td><b>L4 Sec/Mesh</b></td><td>Istio(mTLS/Canary/CB) · Cilium L7 · Kyverno · Falco · Keycloak</td></tr>
      <tr><td><b>L3 Orch</b></td><td>Kubernetes v1.31(kubeadm) · HPA/PDB · Quota · etcd/Velero</td></tr>
      <tr><td><b>L2 CNI/RT</b></td><td>Cilium eBPF(kube-proxy 대체) · containerd 2.x · gVisor(runsc)</td></tr>
      <tr><td><b>L1 IaC/VM</b></td><td>Tart VM(14대) · Terraform(3모듈) · Bash(36개) · SSoT</td></tr>
    </table>
  </div>
  <div>
    <h3>⚖️ 엔터프라이즈 대안 vs 현실 트레이드오프</h3>
    <table>
      <tr><th>대안 → 선택</th><th>현실 제약 & 얻은 가치</th></tr>
      <tr><td><b>AWS EKS</b><br>→ Tart + kubeadm</td><td>6클러스터 상시 과금(월 수백만원) 제약 → <b>비용 0원</b> 무제한 파괴/재구축 + Control Plane 내부 체득</td></tr>
      <tr><td><b>Ansible</b><br>→ Bash 라이브러리</td><td>동적 DHCP 14 VM에서 인벤토리 오버헤드 제거 <i>(※ 100대+ 확장 시 Ansible 전환 인지)</i></td></tr>
      <tr><td><b>Datadog</b><br>→ Prom+Loki+자체UI</td><td>SaaS 비용 제약 → 오픈소스 통합 충돌(BUG-008) 해결 & Cache-Aside 대시보드 직접 구현</td></tr>
      <tr><td><b>MetalLB</b><br>→ NodePort+복구</td><td>softnet L2 BGP 제약 → 재부팅 IP 변경 시 인증서·정적파드·CNI 자동 복구 직접 설계</td></tr>
      <tr><td><b>Vault HA</b><br>→ Sealed Secrets</td><td>128GB 메모리 예산 최적화 → GitOps 친화적 경량 암호화로 평문 시크릿 커밋 차단</td></tr>
    </table>
  </div>
</div>

---

<div class="tag">06 · SCENARIO A & B</div>

## 시나리오 A·B 도해: 17단계 원클릭 구축 & IP Drift 자동 복구

### 🚀 시나리오 A: Zero-to-Cluster 17단계 자동 프로비저닝
<div class="flow">
  <div class="step dark"><b>Phase 01</b><br>Tart VM 복제<br>softnet · IP 폴링</div>
  <div class="arr">▶</div>
  <div class="step amber"><b>Phase 02~04</b><br>OS · containerd<br><b>골든이미지 스킵</b></div>
  <div class="arr">▶</div>
  <div class="step"><b>Phase 05~06</b><br>kubeadm init ×4<br>Cilium + Hubble</div>
  <div class="arr">▶</div>
  <div class="step teal"><b>Phase 07~09</b><br>Prom·Grafana·Loki<br>Jenkins·ArgoCD</div>
  <div class="arr">▶</div>
  <div class="step green"><b>Phase 10~17</b><br>Zero-Trust·HPA<br>Istio·DR·Harbor</div>
</div>

### 🔧 시나리오 B: VM 재부팅 후 DHCP IP Drift 4중 장애 자동 복구 (`fix-cluster-ip-drift.sh`)
<div class="flow">
  <div class="step red"><b>🔴 DHCP 변경</b><br>SAN·StaticPod<br>Worker·CNI 붕괴</div>
  <div class="arr">▶</div>
  <div class="step"><b>① PKI SAN</b><br>--service-cidr 포함<br>apiserver.crt 갱신</div>
  <div class="arr">▶</div>
  <div class="step"><b>② 정적 파드</b><br>.conf IP 치환 +<br>manifests 재로드</div>
  <div class="arr">▶</div>
  <div class="step teal"><b>③ Worker</b><br>kubelet.conf 갱신<br>+ kubelet 재시작</div>
  <div class="arr">▶</div>
  <div class="step teal"><b>④ Cilium</b><br>SERVICE_HOST 패치<br>+ DS 롤아웃</div>
  <div class="arr">▶</div>
  <div class="step green"><b>🟢 Ready</b><br>수 분 내<br>무손실 복구</div>
</div>

---

<div class="tag">07 · SCENARIO C — NETWORK & MESH</div>

## 시나리오 C 도해: Zero-Trust L7 + Istio mTLS + 카나리 + 서킷브레이커

<div class="flow" style="margin-top: 16px;">
  <div class="step dark"><b>Client / k6</b><br>HTTP 요청<br>(NodePort)</div>
  <div class="arr">▶</div>
  <div class="step"><b>nginx-web</b><br>Frontend Proxy<br>HPA 3→10 · PDB</div>
  <div class="arr">▶</div>
  <div class="step teal" style="flex: 1.6; text-align:left;">
    <b>🛡 이중 보안 & 트래픽 게이트</b><br>
    ① <b>Cilium L7</b>: HTTP GET만 허용 (POST/DEL 차단)<br>
    ② <b>Istio STRICT mTLS</b>: Pod 간 자동 암호화<br>
    ③ <b>VirtualService</b>: v1(80%) / v2(20%) 카나리<br>
    ④ <b>Outlier Detection</b>: 5xx 3회 → 30초 격리
  </div>
  <div class="arr">▶</div>
  <div class="step" style="flex: 1.1;">
    <b>httpbin v1 (80%)</b><br>Stable · HPA 2→6<br>─────────<br><b>httpbin v2 (20%)</b><br>Canary 검증
  </div>
  <div class="arr">▶</div>
  <div class="step amber" style="flex: 1.2; text-align:left;">
    <b>백엔드 화이트리스트</b><br>
    • Redis (:6379)<br>
    • PostgreSQL (:5432)<br>
    • RabbitMQ (:5672)<br>
    • Keycloak (:8080)
  </div>
</div>

<div class="step dark" style="margin-top: 18px; text-align:left; padding: 14px 18px;">
  <b>👁 Hubble eBPF 실시간 네트워크 관측성 & Zero-Trust 검증</b><br>
  • <code>default-deny-all</code> 기반 <b>10개 화이트리스트(Ingress + Egress 양방향)</b>로 최소 권한 통신 강제<br>
  • 모든 <code>FORWARDED / DROPPED</code> 패킷을 Hubble이 10초 주기로 수집 → <b>SRE Dashboard Traffic SVG 토폴로지 맵</b>에 실시간 시각화
</div>

---

<div class="tag">08 · SCENARIO D & F — SCALING & SRE DASHBOARD</div>

## 시나리오 D·F 도해: k6 HPA 연쇄 스케일링 & &lt;10ms SRE 대시보드

<div class="grid2">
  <div class="card">
    <h3>📈 시나리오 D: k6 → HPA → PDB → 정량 분석</h3>
    <div class="step amber" style="margin:6px 0;"><b>1. k6 부하 주입</b> (16 시나리오 · 10~200 VU · Cascade)</div>
    <div style="text-align:center; color:#2563EB; font-weight:800;">▼</div>
    <div class="step teal" style="margin:6px 0;"><b>2. metrics-server</b> (15초 주기 CPU/MEM 수집)</div>
    <div style="text-align:center; color:#2563EB; font-weight:800;">▼</div>
    <div class="step" style="margin:6px 0;"><b>3. HPA 자동 확장 (CPU 50%)</b><br>nginx 3→10 · httpbin 2→6 · redis/pg 1→4 · mq 1→3</div>
    <div style="text-align:center; color:#2563EB; font-weight:800;">▼</div>
    <div class="step green" style="margin:6px 0;"><b>4. PDB 보호 & LoadAnalysisPage</b><br>스케일업 지연 · p95/p99 · Pod당 RPS 정량 분석</div>
  </div>
  <div class="card teal">
    <h3>⚡ 시나리오 F: 수집(Write)↔조회(Read) 분리</h3>
    <div class="step dark" style="margin:6px 0;"><b>10~14 Tart VMs ⇄ SSH Connection Pool</b> (상시 연결)</div>
    <div style="text-align:center; color:#0D9488; font-weight:800;">▼</div>
    <div class="step teal" style="margin:6px 0;"><b>4개 비동기 수집기 (Promise.allSettled 부분장애 격리)</b><br>Main(5s) · Scaling(5s/360pt) · Traffic(10s) · Services(30s)</div>
    <div style="text-align:center; color:#0D9488; font-weight:800;">▼</div>
    <div class="step" style="margin:6px 0;"><b>In-Memory Cache → Express REST API (11+)</b><br>실시간 SSH 제거 → <b>&lt; 10ms 즉시 응답</b></div>
    <div style="text-align:center; color:#0D9488; font-weight:800;">▼</div>
    <div class="step green" style="margin:6px 0;"><b>React 19 UI (6 Pages)</b><br>Overview · Cluster · Testing · Traffic · Scaling · LoadAnalysis</div>
  </div>
</div>

---

<div class="tag">09 · SCENARIO E — CI/CD & GITOPS</div>

## 시나리오 E 도해: Jenkins 7단계 CI + ArgoCD GitOps CD

### Track 1 · Jenkins CI (`platform-worker2` · K8s 동적 빌드 에이전트 Pod)
<div class="flow">
  <div class="step dark"><b>1. Validate</b><br>YAML 검증</div>
  <div class="arr">▶</div>
  <div class="step red"><b>2. Security</b><br>시크릿·태그</div>
  <div class="arr">▶</div>
  <div class="step"><b>3. Deploy</b><br>Harbor 배포</div>
  <div class="arr">▶</div>
  <div class="step"><b>4. Rollout</b><br>상태 확인</div>
  <div class="arr">▶</div>
  <div class="step teal"><b>5. Health</b><br>Probe 점검</div>
  <div class="arr">▶</div>
  <div class="step teal"><b>6. Integ</b><br>6앱 연결</div>
  <div class="arr">▶</div>
  <div class="step green"><b>7. Smoke</b><br>L7 정책</div>
</div>

### Track 2 · ArgoCD GitOps CD & 공급망 보안
<div class="flow">
  <div class="step dark"><b>Git Repo (SSoT)</b><br>매니페스트 · Values<br>Sealed Secrets 암호화</div>
  <div class="arr">▶</div>
  <div class="step teal"><b>ArgoCD Controller</b><br>Auto-Sync · Self-Heal<br>Prune 선언적 동기화</div>
  <div class="arr">▶</div>
  <div class="step"><b>Harbor + Trivy</b><br>사설 레지스트리<br>CVE 스캔 · @sha256</div>
  <div class="arr">▶</div>
  <div class="step green"><b>dev → stg → prod</b><br>OPA/Kyverno 정책<br>Falco 런타임 탐지</div>
</div>

---

<div class="tag">10 · TROUBLESHOOTING (1/2)</div>

## 실전 트러블슈팅 ① — 네트워크 · CNI 부트스트랩 · 프로비저닝

| 이슈 | 🔴 증상 | 🔍 근본 원인 | 🟢 해결 & 💡 교훈 |
|---|---|---|---|
| **① DHCP IP Drift 4중 붕괴** | 재부팅 시 TLS 에러, CoreDNS 실패, Worker `NotReady`, Cilium 다운 | `boot.sh`가 `--service-cidr` 누락(SAN에 `10.97.0.1` 빠짐) + Static Pod·kubelet·Cilium이 옛 IP 유지 | `fix-cluster-ip-drift.sh` 4단계 복구 자동화<br>💡 kubeadm 제어평면 결합 지점 완전 체득 |
| **② Cilium 순환의존성** *(BUG-004)* | `kube-proxy` 제거 후 Cilium 설치 시 `10.96.0.1:443` 타임아웃 | ClusterIP를 라우팅할 Cilium이 자기 기동을 위해 ClusterIP로 API 서버 호출(닭과 달걀) | Helm `--set k8sServiceHost=<MASTER_IP>` 명시로 ClusterIP 우회<br>💡 CNI 부트스트랩 계층 의존성 파악 |
| **③ CKS 빌드 DNS & GPG 버그** | `prod-cdn.packages.k8s.io` 해석 실패 + 재실행 시 `NO_PUBKEY` | ① `systemd-resolved`가 CDN CNAME 거부 ② `gpg --dearmor -o` 기존 파일 덮어쓰기 거부(`2>/dev/null` 은폐) | ① `resolved.conf.d` 공개 DNS 고정 ② 키링 `rm -f` 선행 + 에러 표면화<br>💡 에러 은폐 금지 & 설치 멱등성 확보 |

---

<div class="tag">11 · TROUBLESHOOTING (2/2)</div>

## 실전 트러블슈팅 ② — Keycloak 3중 복합 장애 · Grafana · gVisor v3

### 🔥 CASE ④ · Keycloak CrashLoopBackOff (40회+ 재시작 · 9단계 계층 격리 진단)
<div class="flow">
  <div class="step red" style="flex:1.5; text-align:left;">
    <b>3중 복합 원인 동시 규명</b><br>
    • <b>A</b>: Cilium Postgres Ingress만 열고 Keycloak TCP 5432 Egress 누락<br>
    • <b>B</b>: Istio STRICT mTLS + Postgres DISABLE 충돌<br>
    • <b>C</b>: Keycloak 26.x Health 포트 <code>8080 → 9000</code> 변경
  </div>
  <div class="arr">▶</div>
  <div class="step" style="flex:1; text-align:left;">
    <b>해결 패치</b><br>
    • <code>allow-keycloak-egress.yaml</code> 추가<br>
    • sidecar inject <code>false</code><br>
    • Probe <code>9000</code> + <code>26.1</code> 고정
  </div>
  <div class="arr">▶</div>
  <div class="step green" style="flex:0.9;">
    <b>🟢 정상화</b><br>1/1 Running<br>11.3s 기동<br>HTTP 302
  </div>
</div>

<div class="grid2" style="margin-top: 10px;">
  <div class="card amber">
    <b>⑤ Grafana CrashLoopBackOff (BUG-008)</b><br>
    <span class="pill red">원인</span> <code>kube-prometheus-stack</code>과 <code>loki-stack</code> 둘 다 <code>isDefault: true</code> 프로비저닝 → 조직당 1개 제약 위반<br>
    <span class="pill green">해결</span> Loki <code>isDefault: false</code> 패치 + Helm values 명시 → <b>3/3 Running</b> 복구
  </div>
  <div class="card purple">
    <b>⑥ gVisor(runsc) · containerd 2.x (config v3)</b><br>
    <span class="pill red">원인</span> containerd 2.2.1(v3)에서 <code>runsc install</code>이 구버전 v2 경로(<code>grpc.v1.cri</code>)에 등록<br>
    <span class="pill green">해결</span> <code>cri.v1.runtime...runtimes.runsc</code> v3 스탠자 직접 주입 → <b>gVisor Pod 기동 실측</b>
  </div>
</div>

---

<div class="tag">12 · LESSONS & ACQUIRED SKILLS</div>

## 프로젝트를 톺아보며 체득한 4대 아키텍처 원칙 & 습득 역량

<div class="grid2">
  <div class="card"><b>원칙 1 · 관제(Platform) ↔ 비즈니스(Workload) 분리</b><br>모니터링·CI/CD가 장애 대상과 같은 클러스터에 있으면 장애 시 관측·복구 불가 → 물리적 클러스터 분리</div>
  <div class="card teal"><b>원칙 2 · 수집(Write) ↔ 조회(Read) 분리</b><br>실시간 SSH(10~30초) 대신 백그라운드 수집 + 캐시 조회(CQRS/Cache-Aside)로 <b>&lt;10ms</b> & 부분장애 격리</div>
  <div class="card indigo"><b>원칙 3 · 선언형(Declarative) ↔ 명령형(Imperative) 분리</b><br>상태·의존성은 Terraform/ArgoCD로, 디버깅·노드 드레인·IP Drift 복구는 Bash 스크립트로 역할 분담</div>
  <div class="card purple"><b>원칙 4 · Ingress ↔ Egress 양방향 Zero-Trust</b><br>Keycloak 장애에서 체득: 수신(Ingress)만 열면 통신 실패. DNS(:53) 포함 송신(Egress)까지 대칭 설계 필수</div>
</div>

<div class="step dark" style="margin-top: 14px; text-align:left; padding: 12px 16px;">
  <b>🎓 CNCF 5종 실측 랩(110문서 · 791 실측 캡처) & 21개 오픈소스 심화 문서(156문서)</b><br>
  <span class="pill">KCNA · KCSA</span> <span class="pill green">CKA · CKAD</span> <span class="pill amber">CKS (Falco·Kyverno·gVisor·Trivy)</span> <span class="pill">IaC & GitOps</span> <span class="pill green">k6 성능 튜닝</span> <span class="pill">React/Express SRE</span>
</div>

---

<!-- _class: hero -->
<!-- _paginate: false -->

<div class="tag">SUMMARY · STAR IMPACT & CLOSING</div>

# 문제를 코드로 재현하고, 관측으로 증명하는<br>DevOps / SRE 엔지니어입니다.

<div class="grid4" style="margin-top: 24px;">
  <div class="card"><div class="kpi-num">67% 단축</div><b>인프라 자동화</b><br><small>10~14 VM 45~60분 → 15~20분 원클릭(k8s-golden)</small></div>
  <div class="card red"><div class="kpi-num" style="color:#F87171;">3중 해결</div><b>Keycloak 복합 장애</b><br><small>9단계 격리 → Egress+mTLS+v26포트 규명(11.3s)</small></div>
  <div class="card teal"><div class="kpi-num" style="color:#5EEAD4;">무손실 복구</div><b>IP Drift 자동화</b><br><small>재부팅 4중 붕괴 → SAN·정적파드·CNI 자동 복구</small></div>
  <div class="card green"><div class="kpi-num" style="color:#34D399;">&lt; 10ms</div><b>SRE 대시보드</b><br><small>SSH Pool + 4수집기 + Cache-Aside · 16 k6 검증</small></div>
</div>

<div style="margin-top: 32px; font-size: 16px; color: #E2E8F0;">
  <b>Thank You!</b> &nbsp;|&nbsp;
  📄 <a href="https://github.com/iamywl/IaC_apple_sillicon/blob/main/portfolio/README.md">portfolio/README.md</a> &nbsp;|&nbsp;
  🔗 <a href="https://github.com/iamywl/IaC_apple_sillicon">github.com/iamywl/IaC_apple_sillicon</a> &nbsp;|&nbsp;
  ✉ <code>yoonwoodev@kakao.com</code>
</div>
