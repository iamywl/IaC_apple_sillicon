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
    padding: 32px 44px;
    font-size: 16px;
    line-height: 1.4;
  }
  section.hero {
    background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
    color: #F8FAFC;
  }
  section.hero h1 { color: #FFFFFF; font-size: 38px; margin-bottom: 10px; }
  section.hero h2 { color: #93C5FD; font-size: 19px; font-weight: 500; border: none; }
  section.hero a { color: #60A5FA; }
  h1 { color: #0F172A; font-size: 26px; margin: 0 0 6px 0; }
  h2 { color: #1E3A8A; font-size: 23px; border-bottom: 2px solid #2563EB; padding-bottom: 5px; margin: 0 0 12px 0; }
  h3 { color: #0F172A; font-size: 16px; margin: 5px 0; }
  .tag {
    display: inline-block; background: #DBEAFE; color: #1D4ED8;
    font-size: 11.5px; font-weight: 700; padding: 3px 10px; border-radius: 999px; margin-bottom: 6px;
  }
  .hero .tag { background: #1D4ED8; color: #FFFFFF; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 11px; }
  .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; }
  .grid5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 9px; }
  .card {
    background: #FFFFFF; border: 1px solid #CBD5E1; border-top: 4px solid #2563EB;
    border-radius: 10px; padding: 10px 12px; font-size: 13.5px;
  }
  .card.teal { border-top-color: #0D9488; }
  .card.indigo { border-top-color: #4F46E5; }
  .card.amber { border-top-color: #D97706; }
  .card.red { border-top-color: #DC2626; }
  .card.green { border-top-color: #059669; }
  .card.purple { border-top-color: #7C3AED; }
  .hero .card { background: rgba(30,41,59,0.85); border-color: #334155; color: #E2E8F0; }
  .kpi-num { font-size: 22px; font-weight: 800; color: #60A5FA; line-height: 1.1; }
  .kpi-lbl { font-size: 11.5px; color: #CBD5E1; margin-top: 4px; }
  .flow {
    display: flex; align-items: stretch; justify-content: space-between; gap: 5px; margin: 8px 0;
  }
  .step {
    flex: 1; background: #FFFFFF; border: 1.5px solid #2563EB; border-radius: 8px;
    padding: 8px 7px; text-align: center; font-size: 12.5px;
  }
  .step.dark { background: #0F172A; color: #FFFFFF; border-color: #3B82F6; }
  .step.red { background: #FEF2F2; border-color: #DC2626; }
  .step.green { background: #ECFDF5; border-color: #059669; }
  .step.teal { background: #F0FDFA; border-color: #0D9488; }
  .step.amber { background: #FFFBEB; border-color: #D97706; }
  .step.purple { background: #F5F3FF; border-color: #7C3AED; }
  .arr { display: flex; align-items: center; font-size: 18px; font-weight: 800; color: #2563EB; }
  .pill {
    display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 11.5px; font-weight: 700;
    background: #EFF6FF; color: #1D4ED8; margin: 2px;
  }
  .pill.green { background: #ECFDF5; color: #059669; }
  .pill.red { background: #FEF2F2; color: #DC2626; }
  .pill.amber { background: #FFFBEB; color: #B45309; }
  .pill.purple { background: #F5F3FF; color: #7C3AED; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #0F172A; color: #FFFFFF; padding: 6px 8px; text-align: left; }
  td { background: #FFFFFF; border: 1px solid #CBD5E1; padding: 5px 8px; vertical-align: top; }
  table.compact { font-size: 10.8px; line-height: 1.18; }
  table.compact th, table.compact td { padding: 3px 5px; text-align: center; }
  table.compact td:first-child, table.compact th:first-child { text-align: left; }
  footer { font-size: 11px; color: #64748B; }
---

<!-- _class: hero -->
<!-- _paginate: false -->

<div class="tag">INFRASTRUCTURE · DEVSECOPS · WEB/WAS MIDDLEWARE PORTFOLIO</div>

# Cloud-Native Infra · DevSecOps ·<br>WEB/WAS Middleware 통합 포트폴리오

## Apple Silicon 멀티클러스터 K8s IaC(<code>IaC_apple_sillicon</code>) 위에<br>멀티클러스터 DevSecOps(<code>devsecops</code>)와 WEB/WAS 이중화·Scouter APM(<code>Middleware_Hello</code>)을 통합 검증

<div class="grid5" style="margin-top: 22px;">
  <div class="card"><div class="kpi-num">3 Projects</div><div class="kpi-lbl">IaC · SecOps · M/W 통합</div></div>
  <div class="card teal"><div class="kpi-num">6 Clusters</div><div class="kpi-lbl">14 ARM64 VMs · 17단계</div></div>
  <div class="card indigo"><div class="kpi-num">67% 단축</div><div class="kpi-lbl">골든 이미지 45→15분</div></div>
  <div class="card green"><div class="kpi-num">26/26 PASS</div><div class="kpi-lbl">M/W 이중화 · Scouter APM</div></div>
  <div class="card amber"><div class="kpi-num">791장</div><div class="kpi-lbl">CNCF 5종 실측 캡처</div></div>
</div>

<div style="margin-top: 26px; font-size: 14.5px; color: #CBD5E1;">
🔗 <b>GitHub</b>: <a href="https://github.com/iamywl/IaC_apple_sillicon">IaC_apple_sillicon</a> · <a href="https://github.com/iamywl/devsecops">devsecops</a> · <a href="https://github.com/iamywl/Middleware_Hello">Middleware_Hello</a> &nbsp;|&nbsp;
✉ <code>yoonwoodev@kakao.com</code>
</div>

---

<div class="tag">01 · PROFILE & PHILOSOPHY</div>

## 개발자 철학 · 이력 · 통합 스킬스택

> **"재현 불가능한 인프라는 기술 부채다 — 코드로 검증하고, 관측으로 증명한다."**

<div class="grid3" style="margin-bottom: 10px;">
  <div class="card"><b>1. Everything as Code</b><br>SSoT 하나로 VM 14대·클러스터 6개·SecOps·M/W까지 완전 재현</div>
  <div class="card teal"><b>2. Observability-First</b><br>Hubble L7·PromQL·Scouter XLog/JVM 힙 실측 기반 원인 규명</div>
  <div class="card indigo"><b>3. Separation of Concerns</b><br>관제↔서비스 · 수집↔조회 · 호스트제어↔VM런타임 철저 분리</div>
</div>

<div class="grid2">
  <div class="card">
    <h3>📌 프로젝트 이력 및 연구 활동</h3>
    • <b>① IaC_apple_sillicon</b> (26.02~06): 6 클러스터·14 VM IaC & SRE 대시보드 (144 커밋)<br>
    • <b>② devsecops</b>: Terraform K8s·Ansible·Vault·Trivy Operator·Gatekeeper 통합<br>
    • <b>③ Middleware_Hello</b>: Nginx SSL/RR·Tomcat×2·MySQL·Scouter APM (26/26 PASS)<br>
    • <b>CNCF 5종 실측 랩</b>: KCNA·KCSA·CKA·CKAD·CKS (110문서·791캡처·156 도구문서)<br>
    • <b>Contact</b>: <a href="https://github.com/iamywl">github.com/iamywl</a> · <code>yoonwoodev@kakao.com</code>
  </div>
  <div class="card teal">
    <h3>🛠 통합 기술 스택</h3>
    <span class="pill">Tart VM</span><span class="pill">Terraform</span><span class="pill">Ansible</span><span class="pill">Kustomize</span><span class="pill">Bash IaC</span><br>
    <span class="pill green">kubeadm v1.31</span><span class="pill green">Cilium eBPF</span><span class="pill green">Hubble</span><span class="pill green">Istio mTLS</span><br>
    <span class="pill purple">Vault</span><span class="pill purple">Trivy Operator</span><span class="pill purple">OPA Gatekeeper</span><span class="pill purple">Kyverno·Falco</span><br>
    <span class="pill amber">Nginx 1.24 (SSL/RR)</span><span class="pill amber">Tomcat 10 (×2)</span><span class="pill amber">Scouter APM</span><span class="pill amber">MySQL 8</span><br>
    <span class="pill">Prometheus·Grafana·Loki</span><span class="pill">Keycloak OIDC</span><span class="pill">k6</span><span class="pill green">React 19·Express</span>
  </div>
</div>

---

<div class="tag">02 · PROJECT SUMMARY</div>

## 3대 프로젝트 서머리 & 슬라이드 빠른 탐색

<div class="grid3" style="margin-bottom: 10px;">
  <div class="card"><b>Project ① · IaC_apple_sillicon</b><br>6 클러스터 · 14 VM · 17단계 IaC + SRE 대시보드(&lt;10ms)<br><a href="https://github.com/iamywl/IaC_apple_sillicon">GitHub ↗</a> · <a href="#4">Slide 4~10</a></div>
  <div class="card purple"><b>Project ② · devsecops</b><br>4 클러스터 위 Terraform·Ansible·Vault·Trivy Op·Gatekeeper<br><a href="https://github.com/iamywl/devsecops">GitHub ↗</a> · <a href="#11">Slide 11</a></div>
  <div class="card amber"><b>Project ③ · Middleware_Hello</b><br>Nginx SSL/RR → Tomcat×2 → MySQL + Scouter APM · Keycloak<br><a href="https://github.com/iamywl/Middleware_Hello">GitHub ↗</a> · <a href="#12">Slide 12</a></div>
</div>

<div class="grid3">
  <div class="card teal"><b>① 아키텍처 & 8대 ADR</b><br>6 클러스터 분리 · 왜 Tart/kubeadm/Cilium인가<br><a href="#4">→ Slide 4</a> · <a href="#5">Slide 5</a> · <a href="#6">Slide 6</a></div>
  <div class="card"><b>② IaC & IP Drift · Zero-Trust</b><br>17단계 구축 · DHCP 복구 · Cilium L7 + Istio<br><a href="#7">→ Slide 7</a> · <a href="#8">Slide 8</a></div>
  <div class="card green"><b>③ SRE 대시보드 & CI/CD</b><br>k6 HPA 연쇄 스케일링 · Jenkins 7단계 · ArgoCD<br><a href="#9">→ Slide 9</a> · <a href="#10">Slide 10</a></div>
  <div class="card red"><b>④ 트러블슈팅 ① (인프라/CNI)</b><br>IP Drift 4중 붕괴 · Cilium 순환 · CKS DNS/GPG<br><a href="#13">→ Slide 13</a></div>
  <div class="card red"><b>⑤ 트러블슈팅 ② (복합/런타임)</b><br>Keycloak 3중 장애 · Grafana · gVisor v3<br><a href="#14">→ Slide 14</a></div>
  <div class="card indigo"><b>⑥ 배운 원칙 · 확장 로드맵</b><br>5대 분리 원칙 · 서비스 규모 확장 4단계 로드맵<br><a href="#15">→ Slide 15</a> · <a href="#16">Slide 16</a></div>
</div>

---

<div class="tag">03 · PROJECT ① ARCHITECTURE</div>

## Project ① 전체 멀티클러스터 아키텍처 (6 Clusters · 14 VMs)

<div style="border: 2px solid #0F172A; border-radius: 12px; padding: 11px; background: #FFFFFF;">
  <div style="display:flex; justify-content:space-between; margin-bottom:7px;">
    <span class="pill" style="background:#0F172A; color:#FFF;">Apple Silicon MacBook Pro (M4 Max · 16 Core · 128GB RAM · Hypervisor.framework)</span>
    <span class="pill green">softnet L3 VM↔VM 통신 · ARM64 Native</span>
  </div>
  <div class="grid3">
    <div class="card"><b>platform (관제 · 3 VM · 7C/24G)</b><br><small>10.10/16 · Svc 10.96/16</small><br>• worker1: Prometheus·Grafana·Loki·Alert<br>• worker2: Jenkins·ArgoCD·Harbor·Vault</div>
    <div class="card teal"><b>dev (개발/실험 · 2 VM · 4C/12G)</b><br><small>10.20/16 · Svc 10.97/16</small><br>• Istio mTLS · Cilium L7 · HPA/PDB · Trivy<br>• nginx·httpbin·redis·pg·mq·keycloak</div>
    <div class="card indigo"><b>staging (사전검증 · 2 VM · 4C/12G)</b><br><small>10.30/16 · Svc 10.98/16</small><br>• metrics-server · ResourceQuota<br>• prod 배포 전 최종 검증</div>
    <div class="card green"><b>prod (운영 HA · 3 VM · 6C/20G)</b><br><small>10.40/16 · Svc 10.99/16</small><br>• worker1/2 이중화 고가용성<br>• Gatekeeper · SealedSecrets · Velero · Harbor</div>
    <div class="card purple"><b>cks (보안 실기 · 2 VM · 4C/12G)</b><br><small>10.50/16 · Svc 10.100/16</small><br>• containerd 2.2.1(v3) · gVisor(runsc)<br>• Kyverno · Trivy · etcd 암호화</div>
    <div class="card amber"><b>seclab (런타임 보안 · 2 VM · 4C/12G)</b><br><small>10.60/16 · Svc 10.101/16</small><br>• Falco 커스텀 룰 침입 탐지<br>• Istio 1.24.2 STRICT mTLS 실측</div>
  </div>
  <div class="flow" style="margin-top:8px; margin-bottom:0;">
    <div class="step dark"><b>⚙ Host IaC & SecOps Control</b><br>clusters.json(SSoT) → Bash 17단계 + Terraform + Ansible + IP Drift 복구</div>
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
  <div class="card purple"><b>ADR-4 · IaC 계층화</b><br><span class="pill red">대안: 단일 도구</span><br>Bash(VM/복구)+TF(클러스터/K8s)+Ansible(SecOps)</div>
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
    <h3>📐 Top-Down 7계층 통합 스택</h3>
    <table>
      <tr><th>계층</th><th>기술 스택 & 역할</th></tr>
      <tr><td><b>L7 UI/Test</b></td><td>React 19 · Express · k6(16시나리오) · stress-ng</td></tr>
      <tr><td><b>L6 CI/CD</b></td><td>Jenkins · ArgoCD · Harbor · Helm v3 · <b>Kustomize</b></td></tr>
      <tr><td><b>L5 Observe</b></td><td>Prometheus · Grafana · Loki · Hubble · <b>Scouter APM</b></td></tr>
      <tr><td><b>L4 Sec/Mesh</b></td><td>Istio · Cilium L7 · <b>Vault</b> · <b>Trivy Op</b> · Gatekeeper · <b>OpenSSL CA</b></td></tr>
      <tr><td><b>L3 Orch/MW</b></td><td>K8s v1.31 · HPA/PDB · <b>Nginx 1.24 · Tomcat 10(×2) · MySQL</b></td></tr>
      <tr><td><b>L2 CNI/RT</b></td><td>Cilium eBPF(kube-proxy 대체) · containerd 2.x · gVisor</td></tr>
      <tr><td><b>L1 IaC/VM</b></td><td>Tart VM(14대) · Terraform · <b>Ansible</b> · Bash(36개)</td></tr>
    </table>
  </div>
  <div>
    <h3>⚖️ 엔터프라이즈 대안 vs 현실 트레이드오프</h3>
    <table>
      <tr><th>대안 → 선택</th><th>현실 제약 & 얻은 가치</th></tr>
      <tr><td><b>AWS EKS</b><br>→ Tart + kubeadm</td><td>6클러스터 상시 과금(월 수백만원) 제약 → <b>비용 0원</b> 무제한 파괴/재구축 + Control Plane 내부 체득</td></tr>
      <tr><td><b>Jennifer (상용)</b><br>→ Scouter APM</td><td>상용 라이선스 제약 → 동일 <code>-javaagent</code> 계열 오픈소스로 TPS·XLog·JVM Heap/GC 완전 재현</td></tr>
      <tr><td><b>Datadog</b><br>→ Prom+Loki+자체UI</td><td>SaaS 비용 제약 → 오픈소스 통합 충돌(BUG-008) 해결 & Cache-Aside 대시보드 직접 구현</td></tr>
      <tr><td><b>MetalLB</b><br>→ NodePort+복구</td><td>softnet L2 BGP 제약 → 재부팅 IP 변경 시 인증서·정적파드·CNI 자동 복구 직접 설계</td></tr>
      <tr><td><b>단일 IaC 도구</b><br>→ Bash+TF+Ansible</td><td>VM 부트스트랩은 Bash+TF, K8s 위 보안 도구(<code>devsecops</code>)는 TF+Ansible(<code>--tags</code>)로 역할 확장</td></tr>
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

<div class="flow" style="margin-top: 14px;">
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

<div class="step dark" style="margin-top: 16px; text-align:left; padding: 12px 16px;">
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
    <div class="step amber" style="margin:5px 0;"><b>1. k6 부하 주입</b> (16 시나리오 · 10~200 VU · Cascade)</div>
    <div style="text-align:center; color:#2563EB; font-weight:800;">▼</div>
    <div class="step teal" style="margin:5px 0;"><b>2. metrics-server</b> (15초 주기 CPU/MEM 수집)</div>
    <div style="text-align:center; color:#2563EB; font-weight:800;">▼</div>
    <div class="step" style="margin:5px 0;"><b>3. HPA 자동 확장 (CPU 50%)</b><br>nginx 3→10 · httpbin 2→6 · redis/pg 1→4 · mq 1→3</div>
    <div style="text-align:center; color:#2563EB; font-weight:800;">▼</div>
    <div class="step green" style="margin:5px 0;"><b>4. PDB 보호 & LoadAnalysisPage</b><br>스케일업 지연 · p95/p99 · Pod당 RPS 정량 분석</div>
  </div>
  <div class="card teal">
    <h3>⚡ 시나리오 F: 수집(Write)↔조회(Read) 분리</h3>
    <div class="step dark" style="margin:5px 0;"><b>10~14 Tart VMs ⇄ SSH Connection Pool</b> (상시 연결)</div>
    <div style="text-align:center; color:#0D9488; font-weight:800;">▼</div>
    <div class="step teal" style="margin:5px 0;"><b>4개 비동기 수집기 (Promise.allSettled 부분장애 격리)</b><br>Main(5s) · Scaling(5s/360pt) · Traffic(10s) · Services(30s)</div>
    <div style="text-align:center; color:#0D9488; font-weight:800;">▼</div>
    <div class="step" style="margin:5px 0;"><b>In-Memory Cache → Express REST API (11+)</b><br>실시간 SSH 제거 → <b>&lt; 10ms 즉시 응답</b></div>
    <div style="text-align:center; color:#0D9488; font-weight:800;">▼</div>
    <div class="step green" style="margin:5px 0;"><b>React 19 UI (6 Pages)</b><br>Overview · Cluster · Testing · Traffic · Scaling · LoadAnalysis</div>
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

<div class="tag">10 · PROJECT ② — DEVSECOPS HOMELAB PLATFORM</div>

## Project ② `devsecops`: 실행환경 분리 & 13종 컴포넌트 보안 레이어

<div class="grid2" style="grid-template-columns: 1.08fr 0.92fr; gap: 12px;">
  <div>
    <div class="step dark" style="text-align:left; margin-bottom:8px; padding:9px 11px;">
      <b>🖥 macOS 호스트 (Control CLI) ──▶ kubeconfig API (No SSH) ──▶ Tart VM 10대</b><br>
      • <b>Terraform</b>: <code>dev/stg/prod</code> 프로바이더별 NS · Quota · LimitRange · RBAC · NetPol<br>
      • <b>Ansible</b>: <code>--tags trivy | gatekeeper | vault</code> 원격 Helm/K8s 배포<br>
      • <b>Trivy CLI & Kustomize</b>: <code>--config/--image</code> 스캔 + <code>overlays/dev(1)·stg(2)·prod(3)</code>
    </div>
    <div class="card purple" style="padding:9px 11px; font-size:12.5px;">
      <b>🛡 6대 DevSecOps 보안 레이어 & CI/CD</b><br>
      1. <b>[스캔] Trivy Operator</b>: <code>dev/prod</code> 내 CVE 지속 감시(VulnerabilityReport)<br>
      2. <b>[정책] OPA Gatekeeper (prod)</b>: <code>:latest</code> 금지 · 필수 라벨 · 특권 컨테이너 차단<br>
      3. <b>[시크릿] Vault + Sealed Secrets</b>: 중앙 동적 시크릿 주입 + Git 암호화<br>
      4. <b>[네트워크/권한/복구]</b> Cilium Zero-Trust · RBAC 최소권한 · Velero/etcd DR<br>
      5. <b>[파이프라인]</b> <code>Lint → Test → Trivy Scan → Build → Harbor → ArgoCD Sync</code>
    </div>
  </div>
  <div>
    <table class="compact">
      <tr><th>컴포넌트</th><th>platform</th><th>dev</th><th>stg</th><th>prod</th></tr>
      <tr><td>Cilium eBPF + Hubble</td><td>O</td><td>O</td><td>O</td><td>O</td></tr>
      <tr><td>Prometheus + Grafana + Loki</td><td>O</td><td>-</td><td>-</td><td>-</td></tr>
      <tr><td>AlertManager</td><td>O</td><td>-</td><td>-</td><td>-</td></tr>
      <tr><td>ArgoCD</td><td>O</td><td>-</td><td>-</td><td>-</td></tr>
      <tr><td>Jenkins</td><td>O</td><td>-</td><td>-</td><td>-</td></tr>
      <tr><td>HashiCorp Vault</td><td>O</td><td>-</td><td>-</td><td>-</td></tr>
      <tr><td>Istio (서비스메시)</td><td>-</td><td>O</td><td>-</td><td>-</td></tr>
      <tr><td>metrics-server + HPA</td><td>-</td><td>O</td><td>-</td><td>-</td></tr>
      <tr><td>Trivy Operator</td><td>-</td><td>O</td><td>-</td><td>O</td></tr>
      <tr><td>OPA Gatekeeper</td><td>-</td><td>-</td><td>-</td><td>O</td></tr>
      <tr><td>Sealed Secrets</td><td>-</td><td>-</td><td>-</td><td>O</td></tr>
      <tr><td>Velero (백업)</td><td>-</td><td>-</td><td>-</td><td>O</td></tr>
      <tr><td>Harbor (레지스트리)</td><td>-</td><td>-</td><td>-</td><td>O</td></tr>
    </table>
  </div>
</div>

---

<div class="tag">11 · PROJECT ③ — LINUX WEB/WAS MIDDLEWARE & SCOUTER APM</div>

## Project ③ `Middleware_Hello`: WEB/WAS 이중화 & Scouter APM

<div class="flow" style="margin-bottom:10px;">
  <div class="step dark"><b>Client</b><br>HTTPS :443<br>(OpenSSL 자체 CA)</div>
  <div class="arr">▶</div>
  <div class="step"><b>Nginx 1.24</b><br>SSL Termination<br>Round Robin LB</div>
  <div class="arr">▶</div>
  <div class="step teal" style="flex:1.4;"><b>Apache Tomcat 10 (×2 이중화)</b><br>Spring Boot 3.x + <b>Scouter -javaagent</b><br>무중단 페일오버 &amp; Active Service 수집</div>
  <div class="arr">▶</div>
  <div class="step amber" style="flex:1.2; text-align:left;">
    • <b>MySQL 8.0</b> (Volume 영속)<br>
    • <b>Scouter Server</b> (:6100 XLog)<br>
    • <b>Keycloak 24.0</b> (OIDC SSO)<br>
    • <b>Prom + Grafana</b> (Node/Nginx)
  </div>
</div>

<div class="grid2">
  <div class="card">
    <h3>🔍 Scouter vs Jennifer (상용 APM) 비교</h3>
    <table>
      <tr><th>항목</th><th>Jennifer (상용)</th><th>Scouter (본 프로젝트)</th></tr>
      <tr><td>라이선스 / 배경</td><td>유료 상용 (제니퍼소프트)</td><td>오픈소스 (제니퍼 출신 개발)</td></tr>
      <tr><td>방식 / 지표</td><td><code>-javaagent</code> · TPS · XLog</td><td><b>동일</b> (<code>-javaagent</code> · XLog · JVM/GC)</td></tr>
    </table>
    <div style="margin-top:6px; font-size:12.5px;">
      <b>검증 실적</b>: 10개 컨테이너 <code>docker-compose up -d</code> 원클릭 구동 · <b>26/26 테스트 PASS</b> · 운영 스크립트 9종
    </div>
  </div>
  <div class="card red">
    <h3>🛠 10대 장애 대응 시나리오 중 핵심 3종 실측</h3>
    • <b>① WAS 1대 다운 페일오버</b>: Tomcat1 중단 시 Nginx가 자동 감지해 Tomcat2로 무중단 전환<br>
    • <b>② WAS OOM &amp; G1GC 튜닝</b>: <code>jcmd/jmap</code> 힙덤프 분석 → <code>-Xmx1024m -XX:+UseG1GC</code> &amp; Heap 80% 알림<br>
    • <b>③ HikariCP 커넥션 고갈</b>: <code>Threads_connected</code> vs Actuator 교차 진단 → 장기 쿼리 KILL &amp; 풀 튜닝
  </div>
</div>

---

<div class="tag">12 · TROUBLESHOOTING (1/2)</div>

## 실전 트러블슈팅 ① — 네트워크 · CNI 부트스트랩 · 프로비저닝

| 이슈 | 🔴 증상 | 🔍 근본 원인 | 🟢 해결 & 💡 교훈 |
|---|---|---|---|
| **① DHCP IP Drift 4중 붕괴** | 재부팅 시 TLS 에러, CoreDNS 실패, Worker `NotReady`, Cilium 다운 | `boot.sh`가 `--service-cidr` 누락(SAN에 `10.97.0.1` 빠짐) + Static Pod·kubelet·Cilium이 옛 IP 유지 | `fix-cluster-ip-drift.sh` 4단계 복구 자동화<br>💡 kubeadm 제어평면 결합 지점 완전 체득 |
| **② Cilium 순환의존성** *(BUG-004)* | `kube-proxy` 제거 후 Cilium 설치 시 `10.96.0.1:443` 타임아웃 | ClusterIP를 라우팅할 Cilium이 자기 기동을 위해 ClusterIP로 API 서버 호출(닭과 달걀) | Helm `--set k8sServiceHost=<MASTER_IP>` 명시로 ClusterIP 우회<br>💡 CNI 부트스트랩 계층 의존성 파악 |
| **③ CKS 빌드 DNS & GPG 버그** | `prod-cdn.packages.k8s.io` 해석 실패 + 재실행 시 `NO_PUBKEY` | ① `systemd-resolved`가 CDN CNAME 거부 ② `gpg --dearmor -o` 기존 파일 덮어쓰기 거부(`2>/dev/null` 은폐) | ① `resolved.conf.d` 공개 DNS 고정 ② 키링 `rm -f` 선행 + 에러 표면화<br>💡 에러 은폐 금지 & 설치 멱등성 확보 |

---

<div class="tag">13 · TROUBLESHOOTING (2/2)</div>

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

<div class="grid2" style="margin-top: 8px;">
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

<div class="tag">14 · LESSONS & ACQUIRED SKILLS</div>

## 5대 아키텍처 원칙 & 습득 역량 맵

<div class="grid3" style="margin-bottom:8px;">
  <div class="card"><b>① 관제 ↔ 비즈니스 분리</b><br>모니터링·CI/CD(<code>platform</code>)와 서비스(<code>dev/prod</code>) 물리 격리</div>
  <div class="card teal"><b>② 수집 ↔ 조회 분리</b><br>비동기 수집 + Cache-Aside로 <b>&lt;10ms</b> &amp; 부분장애 격리</div>
  <div class="card indigo"><b>③ 호스트 제어 ↔ VM 런타임 분리</b><br>Terraform/Ansible/Trivy는 호스트에서 원격 API 호출</div>
</div>
<div class="grid2">
  <div class="card purple"><b>④ Ingress ↔ Egress 양방향 Zero-Trust</b><br>Keycloak 장애에서 체득: DNS(:53) 포함 송신(Egress)까지 대칭 화이트리스트 설계 필수</div>
  <div class="card amber"><b>⑤ 다중화 + APM/GC 가시성</b><br>Nginx RR 페일오버, HikariCP/G1GC 튜닝, Scouter <code>-javaagent</code> XLog로 WAS 병목 즉시 특정</div>
</div>

<div class="step dark" style="margin-top: 10px; text-align:left; padding: 10px 14px;">
  <b>🎓 검증된 실무 역량 — CNCF 5종 실측 랩(110문서 · 791 캡처) + DevSecOps + WEB/WAS M/W(26/26 PASS)</b><br>
  <span class="pill">KCNA·KCSA·CKA·CKAD·CKS</span> <span class="pill green">Terraform·Ansible·Kustomize</span> <span class="pill purple">Vault·Trivy·Gatekeeper</span> <span class="pill amber">Nginx·Tomcat·Scouter APM</span>
</div>

---

<!-- _class: hero -->
<!-- _paginate: false -->

<div class="tag">SUMMARY · SCALE-UP ROADMAP & CLOSING</div>

# 4대 STAR 성과 & 실제 서비스 규모 확장 로드맵

<div class="grid4" style="margin-top: 10px; margin-bottom: 14px;">
  <div class="card"><div class="kpi-num">67% 단축</div><b>인프라 자동화</b><br><small>14 VM 45~60분 → 15~20분(k8s-golden)</small></div>
  <div class="card red"><div class="kpi-num" style="color:#F87171;">3중 해결</div><b>Keycloak 복합 장애</b><br><small>Egress+mTLS+v26포트 규명(11.3s)</small></div>
  <div class="card teal"><div class="kpi-num" style="color:#5EEAD4;">&lt; 10ms</div><b>SRE 대시보드</b><br><small>SSH Pool + Cache-Aside · 16 k6</small></div>
  <div class="card green"><div class="kpi-num" style="color:#34D399;">26/26 PASS</div><b>M/W &amp; DevSecOps</b><br><small>Nginx/Tomcat×2·Scouter·Vault·Trivy</small></div>
</div>

<div class="flow" style="margin-bottom: 14px;">
  <div class="step" style="background:rgba(30,41,59,0.9); color:#FFF; border-color:#3B82F6;"><b>Scale-Up Phase 1</b><br><b>실전 MSA &amp; CQRS</b><br>검색(Read/Redis)↔주문(Write)<br>Redisson 분산락 · RabbitMQ/DLQ</div>
  <div class="arr">▶</div>
  <div class="step" style="background:rgba(30,41,59,0.9); color:#FFF; border-color:#0D9488;"><b>Scale-Up Phase 2</b><br><b>데이터 계층 HA</b><br>CloudNativePG(자동 Failover)<br>Redis Sentinel · Quorum MQ</div>
  <div class="arr">▶</div>
  <div class="step" style="background:rgba(30,41,59,0.9); color:#FFF; border-color:#7C3AED;"><b>Scale-Up Phase 3</b><br><b>OTel &amp; Chaos</b><br>OpenTelemetry → Tempo<br>Chaos Mesh MTTR 정량 측정</div>
  <div class="arr">▶</div>
  <div class="step" style="background:rgba(30,41,59,0.9); color:#FFF; border-color:#059669;"><b>Scale-Up Phase 4</b><br><b>자동 롤백 &amp; 라이브</b><br>Argo Rollouts · ClusterMesh<br>Cloudflare Tunnel 데모 URL</div>
</div>

<div style="font-size: 14px; color: #CBD5E1;">
  <b>Thank You!</b> &nbsp;|&nbsp;
  📄 <a href="https://github.com/iamywl/IaC_apple_sillicon/blob/main/portfolio/README.md">portfolio/README.md</a> &nbsp;|&nbsp;
  🔗 <a href="https://github.com/iamywl/IaC_apple_sillicon">IaC_apple_sillicon</a> · <a href="https://github.com/iamywl/devsecops">devsecops</a> · <a href="https://github.com/iamywl/Middleware_Hello">Middleware_Hello</a> &nbsp;|&nbsp;
  ✉ <code>yoonwoodev@kakao.com</code>
</div>
