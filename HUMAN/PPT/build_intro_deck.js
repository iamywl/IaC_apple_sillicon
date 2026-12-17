// [Claude 작성] Tart 멀티클러스터 K8s 플랫폼 — 프로젝트 소개 덱
// 도해 중심 + 개조식 슬라이드 생성기 (pptxgenjs, Google Slides 호환)
//
// 실행: npm install pptxgenjs jszip && node build_intro_deck.js [출력파일.pptx]
// 원칙: 모든 도형은 편집 가능한 기본 도형, 직선(가로·세로) 화살표만, 그라데이션·그림자 없음,
//       색은 회색조 + 강조색 1개(ACC), 그림은 아래 "그림 N." 캡션, 표는 위 "표 N." 캡션.
// 근거 자료: ../README.md, ../EDU/infra-study-tart-k8s.md (코드와 대조한 사실만 사용)
// 도우미 함수는 ../EDU/claude/build_deck.js와 같음

const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "[Claude 작성] Tart 멀티클러스터 K8s 플랫폼 — 프로젝트 소개";
pres.subject = "Apple Silicon Mac 한 대 위의 Kubernetes 멀티클러스터 플랫폼 소개";
pres.author = "Claude (Anthropic)";

const SANS = "Noto Sans KR";
const SERIF = "Noto Sans KR"; // Google Slides에서 Noto Serif KR 캡션이 한글·영문 글꼴이 섞여 보여 본문 글꼴로 통일
pres.theme = { headFontFace: SANS, bodyFontFace: SANS };

// 회색조 + 강조색 1개
const INK = "1A1A1A", G1 = "4D4D4D", G2 = "808080", G3 = "BFBFBF", G4 = "F2F2F2";
const ACC = "B3261E", WHITE = "FFFFFF";
const W = 13.333, H = 7.5, MX = 0.6, CW = W - 2 * MX, BOTTOM = 6.85;
const FOOT = "[Claude 작성] 프로젝트 소개 · Tart 멀티클러스터 K8s";

// ── 글자 넘침 추정 (렌더러 없이 1차 검사) ──
const warnings = [];
function charW(ch) {
  if (/[ᄀ-ᇿ㄰-㆏가-힯　-〿＀-￯①-⓿←-⇿∀-⋿]/.test(ch)) return 1.0;
  if (/[A-Z]/.test(ch)) return 0.66;
  if (/[a-z0-9]/.test(ch)) return 0.56;
  if (ch === " ") return 0.26;
  return 0.42;
}
function linesFor(text, widthIn, pt) {
  const avail = Math.max(0.1, widthIn) * 72;
  let lines = 0;
  for (const para of String(text).split("\n")) {
    let w = 0;
    for (const ch of para) w += charW(ch) * pt;
    lines += Math.max(1, Math.ceil(w / avail));
  }
  return lines;
}
function fit(label, paras, w, h, inset = 0.15) {
  let used = 0;
  for (const p of paras) {
    const ln = linesFor(p.text, w - inset - (p.indent || 0), p.pt);
    used += (ln * p.pt * 1.22 + (p.space || 0)) / 72;
  }
  if (used > h + 0.02) warnings.push(`${label}: 필요 ${used.toFixed(2)}in > 상자 ${h.toFixed(2)}in`);
}

// ── 레이아웃 ──
pres.defineSlideMaster({
  title: "BODY",
  background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.58, w: CW, h: 0.62, fontFace: SANS, fontSize: 26, bold: true, color: INK, align: "left", valign: "top", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: MX, y: 7.02, w: 8, h: 0.28, fontFace: SANS, fontSize: 10, color: G2, margin: 0 } } },
  ],
  slideNumber: { x: W - MX - 0.8, y: 7.02, w: 0.8, h: 0.28, fontFace: SANS, fontSize: 10, color: G2, align: "right", margin: 0 },
});
pres.defineSlideMaster({
  title: "COVER",
  background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 2.05, w: 7.6, h: 1.9, fontFace: SANS, fontSize: 38, bold: true, color: INK, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});

let curSection = null, nSlide = 0;
function section(t) { pres.addSection({ title: t }); curSection = t; }
function slide(kicker, title) {
  const s = pres.addSlide({ masterName: "BODY", sectionTitle: curSection });
  nSlide++;
  s.addText(kicker, { x: MX, y: 0.26, w: CW, h: 0.3, fontFace: SANS, fontSize: 12, bold: true, color: G1, margin: 0, isTextBox: true });
  s.addText(title, { placeholder: "title", align: "left" });
  fit(`S${nSlide} 제목`, [{ text: title, pt: 26 }], CW, 0.62, 0);
  return s;
}

// ── 도해 요소 ──
// 상자: text의 첫 줄을 굵게 하려면 o.head = true
function node(s, x, y, w, h, text, o = {}) {
  const pt = o.pt || 12;
  const lines = String(text).split("\n");
  const runs = lines.map((t, i) => ({
    text: t,
    options: {
      bold: o.bold || (o.head && i === 0),
      fontSize: o.head && i > 0 ? pt - 1 : pt,
      color: o.head && i > 0 ? G1 : (o.color || INK),
      breakLine: i < lines.length - 1,
    },
  }));
  s.addText(runs, {
    shape: o.shape || pres.shapes.RECTANGLE, x, y, w, h,
    fill: { color: o.fill || WHITE },
    line: { color: o.line || INK, width: o.lw || 0.75, dashType: o.dash ? "dash" : "solid" },
    fontFace: SANS, align: o.align || "center", valign: o.valign || "middle", margin: o.margin ?? 3,
  });
  const inset = o.shape === pres.shapes.DIAMOND ? w * 0.45 : 0.12;
  fit(`S${nSlide} 상자 "${lines[0].slice(0, 12)}"`, lines.map((t, i) => ({ text: t, pt: o.head && i > 0 ? pt - 1 : pt })), w, h - 0.06, inset);
}
// 묶음(그룹) 테두리 + 왼쪽 위 이름
function group(s, x, y, w, h, name, o = {}) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: o.fill || WHITE }, line: { color: o.line || G2, width: 0.75, dashType: o.dash ? "dash" : "solid" } });
  if (name) {
    s.addText(name, { x: x + 0.12, y: y + 0.06, w: w - 0.24, h: 0.3, fontFace: SANS, fontSize: o.pt || 11, bold: true, color: o.color || G1, margin: 0, isTextBox: true, valign: "top" });
    fit(`S${nSlide} 그룹 "${name.slice(0, 12)}"`, [{ text: name, pt: o.pt || 11 }], w - 0.24, 0.32, 0);
  }
}
function label(s, x, y, w, h, text, o = {}) {
  const pt = o.pt || 11;
  s.addText(text, { x, y, w, h, fontFace: o.serif ? SERIF : SANS, fontSize: pt, color: o.color || G1, bold: !!o.bold, italic: !!o.italic, align: o.align || "center", valign: o.valign || "middle", margin: 0, isTextBox: true });
  fit(`S${nSlide} 라벨 "${String(text).slice(0, 12)}"`, String(text).split("\n").map(t => ({ text: t, pt })), w, h, 0);
}
// 가로·세로 직선 한 구간. 방향이 반대면 시작점 쪽에 화살촉을 달아 뒤집기(flip) 없이 그림
function seg(s, x1, y1, x2, y2, o, head) {
  const horiz = Math.abs(y2 - y1) < 1e-6;
  const ln = { color: o.color || INK, width: o.lw || 1 };
  if (o.dash) ln.dashType = "dash";
  if (head) {
    const fwd = horiz ? x2 >= x1 : y2 >= y1;
    if (fwd) ln.endArrowType = "triangle"; else ln.beginArrowType = "triangle";
  }
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: horiz ? Math.abs(x2 - x1) : 0, h: horiz ? 0 : Math.abs(y2 - y1), line: ln });
}
function path(s, pts, o = {}) {
  for (let i = 0; i < pts.length - 1; i++) seg(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], o, !o.noHead && i === pts.length - 2);
}
function arrow(s, x1, y1, x2, y2, o = {}) { path(s, [[x1, y1], [x2, y2]], o); }

// 그림 캡션(아래, 가운데) / 표 캡션(위, 왼쪽)
function figCap(s, n, text, y, x = MX, w = CW, align = "center") {
  s.addText([{ text: `그림 ${n}. `, options: { bold: true } }, { text }], { x, y, w, h: 0.32, fontFace: SERIF, fontSize: 12, color: INK, align, valign: "top", margin: 0, isTextBox: true });
  fit(`S${nSlide} 그림${n} 캡션`, [{ text: `그림 ${n}. ${text}`, pt: 12 }], w, 0.34, 0);
}
function tabCap(s, n, text, y, x = MX, w = CW) {
  s.addText([{ text: `표 ${n}. `, options: { bold: true } }, { text }], { x, y, w, h: 0.32, fontFace: SERIF, fontSize: 12, color: INK, align: "left", valign: "top", margin: 0, isTextBox: true });
}
// 범례: items = [{kind:"solid"|"dash"|"fill"|"accentBox", color, text}]
function legend(s, x, y, items, w = 2.6) {
  items.forEach((it, i) => {
    const yy = y + i * 0.32;
    if (it.kind === "fill" || it.kind === "box") {
      s.addShape(pres.shapes.RECTANGLE, { x, y: yy + 0.05, w: 0.42, h: 0.2, fill: { color: it.fill || WHITE }, line: { color: it.color || INK, width: 0.75, dashType: it.dash ? "dash" : "solid" } });
    } else {
      const ln = { color: it.color || INK, width: 1, endArrowType: "triangle" };
      if (it.kind === "dash") ln.dashType = "dash";
      s.addShape(pres.shapes.LINE, { x, y: yy + 0.15, w: 0.42, h: 0, line: ln });
    }
    label(s, x + 0.55, yy, w - 0.55, 0.3, it.text, { pt: 11, align: "left", color: INK });
  });
}

// ── 글 요소 ──
// items: 문자열 배열. "- " 로 시작하면 2단계
function bulletRuns(items, pt) {
  return items.map((it, i) => {
    const sub = it.startsWith("- ");
    return {
      text: sub ? it.slice(2) : it,
      options: {
        bullet: sub ? { characterCode: "2013", indent: 14 } : { indent: 14 },
        indentLevel: sub ? 1 : 0,
        fontSize: sub ? pt - 1 : pt,
        color: sub ? G1 : INK,
        paraSpaceAfter: 4,
        breakLine: i < items.length - 1,
      },
    };
  });
}
function bullets(s, items, x, y, w, h, pt = 14, tag = "글") {
  s.addText(bulletRuns(items, pt), { x, y, w, h, fontFace: SANS, valign: "top", margin: [2, 4, 2, 0], isTextBox: true });
  fit(`S${nSlide} ${tag}`, items.map(t => ({ text: t.replace(/^- /, ""), pt: t.startsWith("- ") ? pt - 1 : pt, indent: t.startsWith("- ") ? 0.5 : 0.25, space: 4 })), w, h, 0.1);
}
function heading(s, x, y, w, text, o = {}) {
  s.addText(text, { x, y, w, h: 0.34, fontFace: SANS, fontSize: o.pt || 15, bold: true, color: o.color || INK, margin: 0, isTextBox: true, valign: "top" });
}

// booktabs 표: 위·아래 굵은 선, 머리 아래 가는 선, 세로선 없음
function bt(s, rows, x, y, w, colW, o = {}) {
  const pt = o.pt || 13, n = rows.length;
  const none = { type: "none" };
  const thick = () => ({ type: "solid", pt: 1.5, color: INK });
  const thin = () => ({ type: "solid", pt: 0.75, color: INK });
  const hair = () => ({ type: "solid", pt: 0.5, color: G3 });
  const bottomOf = ri => (ri === 0 ? thin() : ri === n - 1 ? thick() : hair());
  const body = rows.map((r, ri) => r.map((c, ci) => ({
    text: c,
    options: {
      fontFace: SANS, fontSize: pt,
      bold: ri === 0 || (o.boldFirstCol && ci === 0),
      color: ri > 0 && o.colColor && o.colColor[ci] ? o.colColor[ci] : INK,
      fill: { color: WHITE }, valign: "middle", margin: [3, 6, 3, 6],
      border: [ri === 0 ? thick() : bottomOf(ri - 1), none, bottomOf(ri), none],
    },
  })));
  const rowH = o.rowH || 0.38;
  s.addTable(body, { x, y, w, colW, rowH });
  // 행 높이 추정 → 표가 하단을 넘는지
  let total = 0;
  rows.forEach((r, ri) => {
    let need = rowH;
    r.forEach((c, ci) => {
      const ln = linesFor(c, colW[ci] - 0.2, pt);
      need = Math.max(need, (ln * pt * 1.22) / 72 + 0.1);
    });
    total += need;
  });
  if (y + total > (o.maxY || BOTTOM)) warnings.push(`S${nSlide} 표: 추정 높이 ${total.toFixed(2)}in → 하단 ${(y + total).toFixed(2)}in 초과`);
  return y + total;
}


// ════════════════════════════════════════════════════════════
// 표지
section("표지");
{
  const s = pres.addSlide({ masterName: "COVER", sectionTitle: curSection });
  nSlide++;
  s.addText("PROJECT INTRODUCTION", { x: MX, y: 1.45, w: 7, h: 0.4, fontFace: SANS, fontSize: 16, bold: true, color: G1, margin: 0, isTextBox: true });
  s.addText([
    { text: "[Claude 작성]", options: { color: ACC, fontSize: 24, breakLine: true } },
    { text: "Tart 멀티클러스터 K8s 플랫폼 소개", options: {} },
  ], { placeholder: "title", align: "left" });
  s.addText("Mac 한 대에 운영급 플랫폼을 세우고, 부하를 걸고, 깨뜨리고, 복구함", { x: MX, y: 4.05, w: 7.6, h: 0.4, fontFace: SANS, fontSize: 17, color: G1, margin: 0, isTextBox: true });
  s.addText([
    { text: "작성: Claude (Anthropic AI) — 저장소 코드와 문서를 읽고 정리함", options: { breakLine: true } },
    { text: "수치 기준: config/ · scripts/ · manifests/ · dashboard/ (2026-12)" },
  ], { x: MX, y: 5.75, w: 7.6, h: 0.65, fontFace: SANS, fontSize: 12, color: G2, margin: 0, isTextBox: true, paraSpaceAfter: 2 });
  const gx = 8.75, gy = 1.75, gw = 3.95, gh = 3.6;
  group(s, gx, gy, gw, gh, "Tart VM 10대");
  const cw = (gw - 0.6) / 2, ch = (gh - 0.85) / 2;
  [["platform", "VM 3대"], ["dev", "VM 2대"], ["staging", "VM 2대"], ["prod", "VM 3대"]].forEach(([n, v], i) => {
    node(s, gx + 0.2 + (i % 2) * (cw + 0.2), gy + 0.5 + Math.floor(i / 2) * (ch + 0.15), cw, ch, `${n}\n${v}`, { head: true, pt: 13 });
  });
  label(s, gx, gy + gh + 0.12, gw, 0.3, "호스트: macOS · M4 Max", { pt: 11, color: G2 });
}

// ════════════════════════════════════════════════════════════
section("01 왜 만들었나");
{
  const s = slide("01 왜 만들었나", "작은 레포 여러 개 대신, 플랫폼 하나로 증명함");
  node(s, MX, 1.5, CW, 0.7, "무대 — 트래픽이 흐르는 서비스 (웹 · API · 캐시 · DB · MQ)", { pt: 14, bold: true, fill: G4, line: G2, dash: true });
  const gap = 0.25, bw = (CW - 4 * gap) / 5, ry = 2.65, rh = 1.05;
  const heroes = [
    ["인프라", "IaC · K8s"], ["미들웨어", "Redis · Postgres · MQ"], ["보안", "제로 트러스트 · mTLS"],
    ["관측", "메트릭 · 로그 · 플로우"], ["SRE", "부하 · 장애 · 복구"],
  ];
  heroes.forEach(([h, d], i) => {
    const x = MX + i * (bw + gap);
    arrow(s, x + bw / 2, 2.2, x + bw / 2, ry);
    node(s, x, ry, bw, rh, `${h}\n${d}`, { head: true, pt: 14 });
    arrow(s, x + bw / 2, ry + rh, x + bw / 2, 4.1);
  });
  node(s, MX, 4.1, CW, 0.6, "포트폴리오 — README · 발표 덱 · 교육자료로 수치와 도해를 남김", { pt: 14, bold: true });
  figCap(s, 1, "서비스는 무대이고, 증명할 주인공은 그 아래 다섯 역량임", 4.85);
  bullets(s, [
    "지원 직무: 관측 · DevOps · DevSecOps · SRE · 미들웨어",
    "직무마다 따로 만든 소형 레포는 서로 연결되지 않아 운영 경험을 보여 주기 어려움",
    "- 그래서 한 플랫폼 위에서 구축 → 운영 → 장애 복구까지 이어지는 흐름을 실측하기로 함",
  ], MX, 5.3, CW, 1.5, 14, "01 목표");
}
{
  const s = slide("01 왜 만들었나", "한눈에 보기");
  const stats = [["4", "클러스터"], ["10", "VM (vCPU 21 · RAM 68GB)"], ["17", "설치 단계, 명령 하나"], ["16", "부하·스트레스 시나리오"]];
  const gap = 0.3, bw = (CW - 3 * gap) / 4, y = 1.5, bh = 1.35;
  stats.forEach(([n, t], i) => {
    const x = MX + i * (bw + gap);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: bw, h: bh, fill: { color: G4 }, line: { color: G4, width: 0.75 } });
    s.addText(n, { x, y: y + 0.12, w: bw, h: 0.75, fontFace: SANS, fontSize: 40, bold: true, color: INK, align: "center", valign: "middle", margin: 0, isTextBox: true });
    label(s, x, y + 0.9, bw, 0.32, t, { pt: 13, color: G1 });
  });
  tabCap(s, 1, "구성 요약과 근거 파일", 3.15);
  bt(s, [
    ["항목", "내용", "근거"],
    ["호스트", "Apple Silicon Mac 1대 (M4 Max · 16코어 · 128GB), Tart VM", "README.md"],
    ["쿠버네티스", "kubeadm v1.31, kube-proxy 없이 Cilium eBPF", "scripts/install/"],
    ["보안 · 메시", "Cilium 기본 차단 + 허용 10개, Istio STRICT mTLS, Gatekeeper", "manifests/"],
    ["관측", "Prometheus · Grafana · Loki · Hubble, 알림 규칙 8개, 자체 대시보드", "manifests/, dashboard/"],
    ["배포", "Jenkins 7단계 → ArgoCD 동기화, Harbor 레지스트리", "manifests/jenkins, argocd"],
  ], MX, 3.55, CW, [1.9, 7.2, 3.033], { pt: 13, rowH: 0.42, boldFirstCol: true });
}

// ════════════════════════════════════════════════════════════
section("02 무엇을 만들었나");
{
  const s = slide("02 무엇을 만들었나", "관제와 워크로드를 클러스터 단위로 나눔");
  group(s, MX, 1.45, CW, 4.1, "macOS 호스트 — Tart (Virtualization.framework)");
  const gy = 1.95, gh = 2.75, gap = 0.25;
  const cols = [
    ["platform · VM 3대", 3.55, [["관측", "Prometheus · Grafana · Loki"], ["CI/CD", "Jenkins · ArgoCD · Harbor"], ["보관", "Sealed Secrets · Velero"]]],
    ["dev · VM 2대", 3.55, [["데모 앱 · 미들웨어", "nginx · httpbin · redis 등"], ["보안 · 메시", "Istio · Cilium 정책"], ["가용성", "HPA · PDB · Gatekeeper"]]],
    ["staging · VM 2대", 2.0, [["metrics-server", "승격 대기"]]],
    ["prod · VM 3대", 2.0, [["워커 2대", "기본 구성"]]],
  ];
  let x = MX + 0.2;
  cols.forEach(([name, w, items]) => {
    group(s, x, gy, w, gh, name, { pt: 12 });
    items.forEach(([h, d], j) => node(s, x + 0.15, gy + 0.45 + j * 0.75, w - 0.3, 0.65, `${h}\n${d}`, { head: true, pt: 12 }));
    x += w + gap;
  });
  node(s, MX + 0.2, 4.85, 5.0, 0.5, "SRE 대시보드 (호스트) — SSH · kubectl로 4개 클러스터 수집", { pt: 12 });
  figCap(s, 2, "전체 구성 — 관제(platform)와 워크로드(dev · staging · prod) 분리", 5.65);
  bullets(s, [
    "워크로드 클러스터가 죽어도 관측과 배포는 platform에서 살아 있게 함",
    "클러스터마다 Pod · Service 대역을 겹치지 않게 나눔 (10.10~10.40/16, 10.96~10.99/16)",
  ], MX, 6.05, CW, 0.8, 14, "02 구성");
}
{
  const s = slide("02 무엇을 만들었나", "명령 하나로 세우는 17단계");
  const steps = [
    ["01", "VM 복제·기동\nIP 확보", "호스트"], ["02~04", "swap · 커널\ncontainerd", "모든 노드"],
    ["05", "kubeadm\ninit · join", "클러스터별"], ["06", "Cilium\n+ Hubble", "전체"],
    ["07~09", "관측 · CI/CD\n알림", "platform"], ["10~12", "정책 · HPA\nIstio", "dev"],
    ["13~17", "시크릿 · 정책\n백업 · 쿼터", "전체"],
  ];
  const gap = 0.3, bw = (CW - 6 * gap) / 7, y = 1.7, bh = 1.35;
  steps.forEach(([n, t, where], i) => {
    const x = MX + i * (bw + gap);
    node(s, x, y, bw, bh, `${n}\n${t}`, { head: true, pt: 13, fill: i === 0 ? G4 : WHITE });
    label(s, x, y + bh + 0.08, bw, 0.28, where, { pt: 11, color: G2 });
    if (i < 6) arrow(s, x + bw, y + bh / 2, x + bw + gap, y + bh / 2);
  });
  legend(s, MX, 3.6, [
    { kind: "box", fill: G4, text: "Mac 호스트에서 실행" },
    { kind: "box", fill: WHITE, text: "VM 안에서 SSH로 실행" },
  ], 4.0);
  figCap(s, 3, "install.sh 설치 순서 (상자 아래는 적용 대상)", 4.35);
  const cw2 = (CW - 0.5) / 2, by = 4.85;
  heading(s, MX, by, cw2, "Terraform으로도 같은 체인");
  bullets(s, [
    "VM · 클러스터 모듈은 스크립트를 부르는 래퍼(null_resource)",
    "Helm 모듈만 실제 helm_release 리소스",
  ], MX, by + 0.42, cw2, 1.5, 14, "02 terraform");
  heading(s, MX + cw2 + 0.5, by, cw2, "골든 이미지");
  bullets(s, [
    "02~04단계를 미리 구운 이미지로 설치 시간을 줄임",
    "build-golden-image.sh",
  ], MX + cw2 + 0.5, by + 0.42, cw2, 1.5, 14, "02 golden");
}
{
  const s = slide("02 무엇을 만들었나", "재부팅해도 다시 붙는 클러스터");
  const y = 2.6, bh = 0.8;
  node(s, MX, y, 1.9, bh, "Mac 재부팅", { pt: 13, fill: G4, line: G2 });
  node(s, 3.0, y, 2.1, bh, "DHCP가\n새 IP 할당", { pt: 13, head: true });
  node(s, 5.6, y, 1.9, bh, "boot.sh\n2.5단계", { pt: 13, head: true });
  arrow(s, MX + 1.9, y + bh / 2, 3.0, y + bh / 2);
  arrow(s, 5.1, y + bh / 2, 5.6, y + bh / 2);
  const fx = 8.1, fw = 2.75, fh = 0.55, fy0 = 1.55, fg = 0.15;
  const fixes = ["① 인증서 SAN 재발급", "② 정적 Pod 재기동", "③ worker kubelet.conf", "④ Cilium API 주소"];
  const bus = 7.8;
  seg(s, 7.5, y + bh / 2, bus, y + bh / 2, {}, false);
  seg(s, bus, fy0 + fh / 2, bus, fy0 + 3 * (fh + fg) + fh / 2, {}, false);
  fixes.forEach((t, i) => {
    const yy = fy0 + i * (fh + fg);
    arrow(s, bus, yy + fh / 2, fx, yy + fh / 2);
    node(s, fx, yy, fw, fh, t, { pt: 12, align: "left", margin: 8 });
    seg(s, fx + fw, yy + fh / 2, fx + fw + 0.3, yy + fh / 2, {}, false);
  });
  const ox = fx + fw + 0.3;
  seg(s, ox, fy0 + fh / 2, ox, fy0 + 3 * (fh + fg) + fh / 2, {}, false);
  node(s, ox + 0.3, y, W - MX - ox - 0.3, bh, "클러스터\n정상", { pt: 13, head: true });
  arrow(s, ox, y + bh / 2, ox + 0.3, y + bh / 2);
  figCap(s, 4, "IP drift 복구 — 바뀐 IP를 네 군데에 다시 반영함 (scripts/boot.sh)", 4.5);
  bullets(s, [
    "여러 번 돌려도 같은 상태로 수렴함. 재부팅할 때마다 클러스터를 새로 까는 일이 없어짐",
    "처음엔 apiserver 주소만 고쳐서 인증서 · kubelet · CNI가 동시에 깨졌음 → 결합 지점 네 곳을 찾아 자동화",
  ], MX, 5.0, CW, 1.8, 14, "02 drift");
}

// ════════════════════════════════════════════════════════════
section("03 어떻게 지키나");
{
  const s = slide("03 어떻게 지키나", "dev 클러스터 안의 요청 흐름 — 정책 파일상 열린 길");
  const bh = 0.7;
  const X0 = MX, w0 = 1.45, X1 = 2.95, w1 = 1.7, X2 = 5.45, w2 = 2.2, X3 = 8.45, w3 = 1.6;
  const r1 = 2.0, r2 = 3.2, r3 = 4.6;
  node(s, X0, 3.05, w0, bh, "사용자 · k6", { pt: 13, bold: true, fill: G4, line: G2 });
  node(s, X1, r1 - bh / 2, w1, bh, "nginx", { pt: 13, bold: true });
  node(s, X1, r2 - bh / 2, w1, bh, "redis", { pt: 13, bold: true });
  node(s, X1, r3 - bh / 2, w1, bh, "keycloak", { pt: 13, bold: true });
  node(s, X2, r1 - bh / 2, w2, bh, "httpbin\nv1 80% · v2 20%", { pt: 12, head: true });
  node(s, X2, r3 - bh / 2, w2, bh, "postgres", { pt: 13, bold: true });
  node(s, X3, r1 - bh / 2, w3, bh, "rabbitmq", { pt: 13, bold: true });
  const ex = X0 + w0 / 2;
  path(s, [[ex, 3.05], [ex, r1], [X1, r1]]);
  label(s, ex + 0.08, r1 - 0.33, X1 - ex - 0.1, 0.28, "NodePort 30080", { pt: 10, align: "left" });
  path(s, [[ex, 3.05 + bh], [ex, r3], [X1, r3]]);
  label(s, ex + 0.08, r3 + 0.05, X1 - ex - 0.1, 0.28, "NodePort 30880", { pt: 10, align: "left" });
  arrow(s, X1 + w1, r1, X2, r1);
  label(s, X1 + w1, r1 - 0.33, X2 - X1 - w1, 0.28, "GET만 (L7)", { pt: 10 });
  arrow(s, X1 + w1 / 2, r1 + bh / 2, X1 + w1 / 2, r2 - bh / 2);
  label(s, X1 + w1 / 2 + 0.08, r1 + bh / 2 + 0.02, 0.8, 0.26, "6379", { pt: 10, align: "left" });
  arrow(s, X1 + w1, r3, X2, r3);
  label(s, X1 + w1, r3 + 0.05, X2 - X1 - w1, 0.28, "5432", { pt: 10 });
  const dash = { color: ACC, dash: true };
  arrow(s, X2 + w2, r1, X3, r1, dash);
  arrow(s, X2 + w2 / 2 + 0.6, r1 + bh / 2, X2 + w2 / 2 + 0.6, r3 - bh / 2, dash);
  path(s, [[X2, r1 + 0.22], [X2 - 0.35, r1 + 0.22], [X2 - 0.35, r3 - 0.2], [X1 + w1, r3 - 0.2]], dash);
  const lx = 10.45;
  legend(s, lx, 1.7, [
    { kind: "solid", text: "열린 길" },
    { kind: "dash", color: ACC, text: "의도했지만 막힌 길" },
  ], W - MX - lx);
  s.addText([
    { text: "점선 3개", options: { bold: true, color: ACC, breakLine: true } },
    { text: "받는 쪽은 httpbin에서 오는 수신(Ingress)을 열어 둠", options: { breakLine: true } },
    { text: "httpbin 쪽 송신(Egress)이 없어 기본 차단에 걸림" },
  ], { x: lx, y: 2.55, w: W - MX - lx, h: 2.4, fontFace: SANS, fontSize: 12, color: INK, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 4 });
  fit("S흐름 설명", [{ text: "점선 3개", pt: 12 }, { text: "받는 쪽은 httpbin에서 오는 수신(Ingress)을 열어 둠", pt: 12 }, { text: "httpbin 쪽 송신(Egress)이 없어 기본 차단에 걸림", pt: 12 }], W - MX - lx, 2.4, 0);
  figCap(s, 5, "dev 요청 경로 (CiliumNetworkPolicy 기준, 기본 차단 + 허용 10개)", 5.3);
  bullets(s, [
    "기본 차단 정책은 DNS(53번) Egress만 열어 둠. 나머지는 파일 하나에 길 하나씩 허용",
    "미들웨어가 하나의 트랜잭션 흐름으로 이어지지 않음 → 로드맵 ①에서 무대 서비스로 묶을 예정",
  ], MX, 5.78, CW, 1.0, 14, "03 흐름");
}
{
  const s = slide("03 어떻게 지키나", "그 위에 겹겹이 얹은 보안 · 메시 · 스케일링");
  tabCap(s, 2, "dev 클러스터의 정책 · 메시 · 스케일링 설정", 1.45);
  bt(s, [
    ["겹", "도구", "설정값"],
    ["접근 제어", "CiliumNetworkPolicy", "전부 차단 후 그림 5의 실선 경로만 허용"],
    ["암호화", "Istio PeerAuthentication", "STRICT mTLS. keycloak · postgres는 사이드카 제외"],
    ["카나리", "Istio VirtualService", "httpbin v1 80% / v2 20%, x-canary: true 헤더면 v2"],
    ["장애 격리", "Istio DestinationRule", "5xx 3번 연속이면 30초부터 격리(최대 50%), 연결 최대 100개"],
    ["오토스케일링", "HPA", "CPU 50%, 확장 30초 · 축소 120초 안정화"],
    ["가용성", "PDB", "nginx 최소 2개, 나머지 최소 1개"],
    ["배포 규칙", "Gatekeeper", "제약 4개 (차단 1 · 경고 3)"],
  ], MX, 1.85, CW, [1.85, 3.35, 6.933], { pt: 14, rowH: 0.44, boldFirstCol: true });
  const by = 5.6;
  s.addShape(pres.shapes.RECTANGLE, { x: MX, y: by, w: CW, h: 1.2, fill: { color: WHITE }, line: { color: ACC, width: 0.75, dashType: "dash" } });
  label(s, MX + 0.2, by + 0.08, 8, 0.3, "실제 클러스터에서 확인 필요", { pt: 13, bold: true, color: ACC, align: "left" });
  bullets(s, [
    "NodePort 평문 요청 + STRICT mTLS, Cilium L7(GET만) + mTLS 조합은 충돌 가능성이 있음",
  ], MX + 0.2, by + 0.45, CW - 0.4, 0.7, 14, "03 확인");
}

// ════════════════════════════════════════════════════════════
section("04 어떻게 보고 배포하나");
{
  const s = slide("04 어떻게 보고 배포하나", "관측 — 수집과 조회를 나눈 SRE 대시보드");
  const y1 = 1.6, y2 = 2.85, bh = 0.85;
  node(s, MX, y1, 1.8, bh, "VM 10대", { pt: 13, fill: G4, line: G2 });
  node(s, MX, y2, 1.8, bh, "클러스터 4개", { pt: 13, fill: G4, line: G2 });
  node(s, 3.4, y1, 2.2, bh, "노드 루프\n5초", { head: true, pt: 13 });
  node(s, 3.4, y2, 2.2, bh, "스케일링 5초\n트래픽 10초 · 서비스 30초", { pt: 12 });
  arrow(s, MX + 1.8, y1 + bh / 2, 3.4, y1 + bh / 2);
  label(s, MX + 1.8, y1 + 0.1, 1.0, 0.26, "SSH", { pt: 11 });
  arrow(s, MX + 1.8, y2 + bh / 2, 3.4, y2 + bh / 2);
  label(s, MX + 1.8, y2 + 0.1, 1.0, 0.26, "kubectl", { pt: 11 });
  const cx = 6.45, cyy = (y1 + y2 + bh) / 2 - bh / 2;
  node(s, cx, cyy, 1.9, bh, "메모리 캐시", { pt: 13, bold: true, fill: G4 });
  const mx = 6.05;
  path(s, [[5.6, y1 + bh / 2], [mx, y1 + bh / 2], [mx, cyy + bh / 2], [cx, cyy + bh / 2]]);
  path(s, [[5.6, y2 + bh / 2], [mx, y2 + bh / 2], [mx, cyy + bh / 2]], { noHead: true });
  node(s, 8.85, cyy, 1.7, bh, "REST API\n11개", { head: true, pt: 13 });
  node(s, 11.0, cyy, W - MX - 11.0, bh, "React\n6페이지", { head: true, pt: 13 });
  arrow(s, cx + 1.9, cyy + bh / 2, 8.85, cyy + bh / 2);
  arrow(s, 10.55, cyy + bh / 2, 11.0, cyy + bh / 2);
  label(s, cx - 0.4, cyy + bh + 0.05, 2.7, 0.28, "수집 루프는 캐시에 쓰기만 함", { pt: 11 });
  label(s, 8.85, cyy + bh + 0.05, 3.9, 0.28, "요청은 캐시만 읽고 바로 응답", { pt: 11 });
  figCap(s, 6, "대시보드 구조 (dashboard/server/collector.ts)", 3.95);
  const cw2 = (CW - 0.5) / 2, by = 4.5;
  heading(s, MX, by, cw2, "대시보드 6페이지");
  bullets(s, [
    "Overview · Cluster Detail: 노드 · Pod 상태, CPU · 메모리",
    "Testing: k6 · stress-ng 프리셋 16개, p95/p99 · RPS · 에러율",
    "Traffic · Scaling · Analysis: Hubble 플로우, HPA 변화, 부하 분석",
  ], MX, by + 0.42, cw2, 1.9, 14, "04 페이지");
  heading(s, MX + cw2 + 0.5, by, cw2, "플랫폼 관측 스택");
  bullets(s, [
    "메트릭 Prometheus · 로그 Loki · 네트워크 플로우 Hubble",
    "Alertmanager 알림 규칙 8개",
    "분산 트레이스 · 프로파일링은 아직 없음 → 로드맵 ②",
  ], MX + cw2 + 0.5, by + 0.42, cw2, 1.9, 14, "04 스택");
}
{
  const s = slide("04 어떻게 보고 배포하나", "배포 — Jenkins가 검사하고 ArgoCD가 반영함");
  const gy = 1.6, jx = 2.2, jw = W - MX - jx, jh = 1.35;
  node(s, MX, gy + 0.35, 1.2, 0.9, "Git", { pt: 14, bold: true, fill: G4, line: G2 });
  group(s, jx, gy, jw, jh, "Jenkins 7단계 파이프라인 (manifests/jenkins/demo-pipeline.yaml)");
  const st = ["Validate", "Security", "Deploy", "Rollout", "Health", "Integration", "Smoke"];
  const sg = 0.1, sw = (jw - 0.3 - 6 * sg) / 7, sy = gy + 0.5, sh = 0.6;
  const sx = i => jx + 0.15 + i * (sw + sg);
  st.forEach((t, i) => node(s, sx(i), sy, sw, sh, t, { pt: 11, fill: i === 2 ? G4 : WHITE }));
  arrow(s, MX + 1.2, gy + 0.8, jx, gy + 0.8);
  const ay = 3.55, ah = 0.8, aw = 2.6, ax = sx(2) + sw / 2 - aw / 2;
  arrow(s, sx(2) + sw / 2, sy + sh, sx(2) + sw / 2, ay);
  label(s, sx(2) + sw / 2 + 0.08, ay - 0.42, 2.0, 0.28, "argocd app sync", { pt: 10, align: "left" });
  node(s, ax, ay, aw, ah, "ArgoCD\nGit 기준으로 동기화", { head: true, pt: 12 });
  const dx = sx(4), dw = sx(6) + sw - dx;
  node(s, dx, ay, dw, ah, "dev 클러스터\n데모 앱 6개", { head: true, pt: 12 });
  arrow(s, ax + aw, ay + ah / 2, dx, ay + ah / 2);
  arrow(s, sx(4) + sw / 2, sy + sh, sx(4) + sw / 2, ay, { dash: true });
  label(s, sx(4) + sw / 2 + 0.08, ay - 0.42, 3.6, 0.28, "롤아웃 · 헬스 · 통합 · 스모크 확인", { pt: 10, align: "left" });
  legend(s, MX, 3.6, [{ kind: "dash", text: "확인 요청" }], 1.6);
  figCap(s, 7, "배포 흐름 — 검사·확인은 Jenkins, 실제 반영은 ArgoCD가 맡음", 4.65);
  bullets(s, [
    "Jenkins와 ArgoCD는 platform 클러스터에 둠. 워크로드 장애 중에도 배포·롤백이 가능함",
    "Security 단계는 하드코딩 시크릿 · limits 누락 · :latest 태그를 grep으로 찾는 수준 (경고만 하고 막지 않음)",
    "Harbor(프라이빗 레지스트리 + Trivy 스캔)는 platform에 있지만 아직 이 파이프라인과 연결되지 않음",
  ], MX, 5.1, CW, 1.75, 14, "04 배포");
}
// ════════════════════════════════════════════════════════════
section("05 무엇을 겪었나");
{
  const s = slide("05 무엇을 겪었나", "대표 트러블슈팅 4건");
  tabCap(s, 3, "증상 → 원인 → 해결 (상세는 portfolio/README.md 6장)", 1.45);
  bt(s, [
    ["건", "증상", "원인", "해결"],
    ["IP drift", "재부팅 후 인증서·DNS·노드·CNI가 동시에 깨짐", "DHCP 새 IP가 네 곳에 반영 안 됨", "4곳 자동 복구 스크립트"],
    ["Cilium 부트스트랩", "cilium-agent가 API 서버 접속 시간 초과", "kube-proxy 없이 ClusterIP에 붙으려는 순환", "k8sServiceHost를 master IP:6443으로"],
    ["Keycloak", "40회 넘게 재시작, JDBC 연결 끊김", "Egress 누락 + mTLS 충돌 + 헬스 포트 변경", "Egress 추가 · 사이드카 제외 · 프로브 9000"],
    ["Grafana", "9시간 동안 반복 크래시", "두 Helm 차트가 기본 데이터소스를 중복 지정", "Loki 쪽 isDefault=false 고정"],
  ], MX, 1.85, CW, [2.0, 3.45, 3.45, 3.233], { pt: 13, rowH: 0.62, boldFirstCol: true });
  heading(s, MX, 5.15, CW, "공통으로 배운 점");
  bullets(s, [
    "증상이 한꺼번에 터져도 DNS → TCP → 사이드카 → 정책 → 프로브 순으로 계층을 나눠 하나씩 지움",
    "고친 뒤에는 스크립트나 values에 고정해 같은 장애가 다시 안 나게 함",
  ], MX, 5.57, CW, 1.25, 14, "05 배운 점");
}

// ════════════════════════════════════════════════════════════
section("06 어디까지 왔나");
{
  const s = slide("06 어디까지 왔나", "직무별로 보여 줄 수 있는 것과 빈칸");
  tabCap(s, 4, "직무별 증거와 현재 수준", 1.45);
  bt(s, [
    ["직무", "보여 줄 수 있는 것", "수준"],
    ["DevOps", "17단계 IaC, Terraform, Jenkins → ArgoCD GitOps", "충분"],
    ["SRE (부하)", "k6 16개 시나리오, HPA 연쇄 확장, p95/p99 분석", "충분"],
    ["DevSecOps", "Cilium 제로 트러스트, STRICT mTLS, Gatekeeper, Trivy", "부분 — 시크릿이 평문 예제"],
    ["관측", "메트릭 · 로그 · 네트워크 플로우 · 알림", "부분 — 트레이스 없음"],
    ["미들웨어", "Redis · Postgres · RabbitMQ · Keycloak 운영", "부분 — 흐름으로 안 묶임"],
    ["SRE (복구)", "재부팅 IP drift 자동 복구", "빈칸 — MTTR · RTO 수치 없음"],
  ], MX, 1.85, CW, [2.0, 6.4, 3.733], { pt: 14, rowH: 0.5, boldFirstCol: true, colColor: [null, null, G1] });
  bullets(s, [
    "인프라를 세우는 쪽은 충분히 보여 줌. 부족한 건 '운영 중 깨졌을 때 얼마나 빨리 돌아오는가'의 수치임",
  ], MX, 5.75, CW, 1.0, 14, "06 요약");
}
{
  const s = slide("06 어디까지 왔나", "다음 단계 — 무대를 세우고 장애 복구를 수치로 남김");
  const steps = [
    ["① 무대 서비스", "트랜잭션 1개\n캐시 → DB → MQ"], ["② 관측 보강", "OpenTelemetry\n+ Tempo 트레이스"],
    ["③ 장애 주입", "Pod · DB · 노드\nMTTD · MTTR 표"], ["④ 백업 복구", "MinIO + Velero\nRTO · RPO 실측"],
    ["⑤ 포트폴리오", "수치 · 도해\n갱신"],
  ];
  const gap = 0.35, bw = (CW - 4 * gap) / 5, y = 1.7, bh = 1.4;
  steps.forEach(([h, d], i) => {
    const x = MX + i * (bw + gap);
    node(s, x, y, bw, bh, `${h}\n${d}`, { head: true, pt: 14, dash: i < 4 });
    if (i < 4) arrow(s, x + bw, y + bh / 2, x + bw + gap, y + bh / 2);
  });
  legend(s, MX, 3.25, [{ kind: "box", dash: true, text: "아직 구현하지 않음" }], 4);
  figCap(s, 8, "로드맵 — 서비스를 무대로 세운 뒤 관측 · 장애 · 복구를 차례로 실측함", 3.7);
  heading(s, MX, 4.2, CW, "지금 알려진 빈틈", { color: ACC });
  bullets(s, [
    "Velero 백업 저장소(MinIO)가 없어 복구 리허설을 못 함",
    "httpbin의 Egress 정책이 없어 MQ · DB · 캐시로 가는 길이 막혀 있음",
    "Sealed Secrets 컨트롤러는 있지만 예제 시크릿은 아직 평문임",
  ], MX, 4.62, CW, 2.2, 14, "06 빈틈");
}

// ════════════════════════════════════════════════════════════
section("부록");
{
  const s = slide("부록", "자료 안내");
  tabCap(s, 5, "더 읽을 자료", 1.45);
  bt(s, [
    ["자료", "경로", "내용"],
    ["프로젝트 소개 (도해)", "HUMAN/README.md", "이 덱과 같은 흐름의 문서판"],
    ["스터디 교육자료", "HUMAN/EDU/", "원본 문서, 4주차 덱 27장, Gemini 덱"],
    ["설치 · 운영 매뉴얼", "README.md", "설치, 일상 운영, 검증 명령"],
    ["상세 포트폴리오", "portfolio/README.md", "ADR 8선, 시나리오 6개, 트러블슈팅 7선"],
    ["버그 기록 · 평가", "docs/bug-reports/, evaluation/", "장애 원본 기록과 테스트 보고서"],
    ["학습 문서", "LEARN/, k8scert/", "개념 정리, CKA · CKS 실습"],
  ], MX, 1.85, CW, [3.0, 3.9, 5.233], { pt: 14, rowH: 0.48, boldFirstCol: true });
  bullets(s, [
    "이 덱은 Claude가 저장소 코드와 문서를 읽고 만든 자료임. 수치는 2026-12 기준 설정 파일에서 가져옴",
  ], MX, 5.75, CW, 0.9, 14, "부록 안내");
}
const out = process.argv[2] || "deck.pptx";
(async () => {
  // ZIP 안의 폴더 항목은 클라우드(드라이브 등)에서 열기 실패 원인이 될 수 있어 빼고 다시 묶음
  const JSZip = require("jszip");
  const buf = await pres.write({ outputType: "nodebuffer" });
  const src = await JSZip.loadAsync(buf);
  const dst = new JSZip();
  for (const [name, f] of Object.entries(src.files)) if (!f.dir) dst.file(name, await f.async("nodebuffer"), { createFolders: false });
  require("fs").writeFileSync(out, await dst.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("wrote", out, "slides:", nSlide);
  if (warnings.length) { console.log("FIT WARNINGS:"); warnings.forEach(w => console.log("  " + w)); }
  else console.log("fit check: OK");
})();
