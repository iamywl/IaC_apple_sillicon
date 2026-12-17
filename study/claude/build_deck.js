// [Claude 작성] INFRA STUDY 4주차 — Tart 멀티클러스터 K8s
// 논문 스타일 도해 + 개조식 슬라이드 생성기 (pptxgenjs, Google Slides 호환)
//
// 실행: npm install pptxgenjs && node build_deck.js [출력파일.pptx]
// 원칙: 모든 도형은 편집 가능한 기본 도형, 직선(가로·세로) 화살표만, 그라데이션·그림자 없음,
//       색은 회색조 + 강조색 1개(ACC), 그림은 아래 "그림 N." 캡션, 표는 위 "표 N." 캡션.
// 근거 자료: ../../docs/infra-study-tart-k8s.md (코드와 대조한 사실만 사용)

const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "[Claude 작성] INFRA STUDY 4주차 — Tart 멀티클러스터 K8s";
pres.subject = "Tart VM 위 Kubernetes 멀티클러스터 IaC 프로젝트 정리";
pres.author = "Claude (Anthropic)";

const SANS = "Noto Sans KR";
const SERIF = "Noto Sans KR"; // Google Slides에서 Noto Serif KR 캡션이 한글·영문 글꼴이 섞여 보여 본문 글꼴로 통일
pres.theme = { headFontFace: SANS, bodyFontFace: SANS };

// 회색조 + 강조색 1개
const INK = "1A1A1A", G1 = "4D4D4D", G2 = "808080", G3 = "BFBFBF", G4 = "F2F2F2";
const ACC = "B3261E", WHITE = "FFFFFF";
const W = 13.333, H = 7.5, MX = 0.6, CW = W - 2 * MX, BOTTOM = 6.85;
const FOOT = "[Claude 작성] INFRA STUDY 4주차 · Tart 멀티클러스터 K8s";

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
  s.addText("INFRA STUDY · 4주차", { x: MX, y: 1.45, w: 7, h: 0.4, fontFace: SANS, fontSize: 16, bold: true, color: G1, margin: 0, isTextBox: true });
  s.addText([
    { text: "[Claude 작성]", options: { color: ACC, fontSize: 24, breakLine: true } },
    { text: "Tart 멀티클러스터 K8s 포트폴리오", options: {} },
  ], { placeholder: "title", align: "left" });
  s.addText("Apple Silicon Mac 한 대에 VM 10대, 클러스터 4개를 코드로 구축함", { x: MX, y: 4.05, w: 7.6, h: 0.4, fontFace: SANS, fontSize: 17, color: G1, margin: 0, isTextBox: true });
  s.addText([
    { text: "작성: Claude (Anthropic AI) — 저장소 코드와 문서를 읽고 정리함", options: { breakLine: true } },
    { text: "수치 기준: config/ · scripts/ · manifests/ · dashboard/ (2026-12)" },
  ], { x: MX, y: 5.75, w: 7.6, h: 0.65, fontFace: SANS, fontSize: 12, color: G2, margin: 0, isTextBox: true, paraSpaceAfter: 2 });
  // 오른쪽: 축약 구성도 (클러스터 4개)
  const gx = 8.75, gy = 1.75, gw = 3.95, gh = 3.6;
  group(s, gx, gy, gw, gh, "Tart VM 10대");
  const cw = (gw - 0.6) / 2, ch = (gh - 0.85) / 2;
  [["platform", "VM 3대"], ["dev", "VM 2대"], ["staging", "VM 2대"], ["prod", "VM 3대"]].forEach(([n, v], i) => {
    node(s, gx + 0.2 + (i % 2) * (cw + 0.2), gy + 0.5 + Math.floor(i / 2) * (ch + 0.15), cw, ch, `${n}\n${v}`, { head: true, pt: 13 });
  });
  label(s, gx, gy + gh + 0.12, gw, 0.3, "호스트: macOS · M4 Max", { pt: 11, color: G2 });
}

// ════════════════════════════════════════════════════════════
// #0
section("#0 이 프로젝트는 뭐 했나?");
{
  const s = slide("#0 이 프로젝트는 뭐 했나?", "Mac 한 대에 회사 인프라를 축소해서 만들어 봄");
  const gap = 0.4, bw = (CW - 3 * gap) / 4, y = 1.5, bh = 1.6;
  const cols = [
    ["인프라 구축", ["VM 10대 → 클러스터 4개", "17단계를 install.sh 한 줄로"]],
    ["운영 자동화", ["재부팅 후 IP가 바뀌어도 boot.sh로 복구", "골든 이미지로 설치 단축"]],
    ["테스트", ["k6 부하 → HPA 확장 관찰", "직접 만든 SRE 대시보드로 확인"]],
    ["평가", ["코드를 다시 읽으며 빈 곳 정리", "지난주 DR 기준으로 점검"]],
  ];
  cols.forEach(([h, items], i) => {
    const x = MX + i * (bw + gap);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: bw, h: bh, fill: { color: WHITE }, line: { color: INK, width: 0.75 } });
    heading(s, x + 0.18, y + 0.15, bw - 0.36, h);
    bullets(s, items, x + 0.18, y + 0.55, bw - 0.36, bh - 0.62, 13, `#0 ${h}`);
    if (i < 3) arrow(s, x + bw, y + bh / 2, x + bw + gap, y + bh / 2);
  });
  figCap(s, 1, "프로젝트 범위 — 구축, 운영 자동화, 테스트, 평가", y + bh + 0.12);
  // 현재 파악한 수준
  const y2 = 3.9;
  heading(s, MX, y2, 6, "현재 파악한 수준");
  bullets(s, [
    "만드는 쪽(구축 자동화, 복구 스크립트)은 꽤 됨",
    "지난주 DR 관점으로 보면 빈 곳이 많음",
    "- 백업은 걸어만 뒀고, 복원 훈련과 RTO/RPO 측정은 없음",
    "코드를 다시 읽으니 설정만 있고 실제로는 안 이어진 곳이 여럿 나옴 → #4",
  ], MX, y2 + 0.42, 7.6, 2.0, 14, "#0 현재 수준");
  tabCap(s, 1, "규모 요약", y2, 8.55, CW - 7.95);
  bt(s, [
    ["항목", "값"],
    ["VM / 클러스터", "10대 / 4개"],
    ["자동화 단계", "17단계"],
    ["설치 시간 (스크립트 예상치)", "45~60분, 골든 이미지 15~20분"],
  ], 8.55, y2 + 0.4, CW - 7.95, [1.95, 2.23], { pt: 12, rowH: 0.36 });
}

// ════════════════════════════════════════════════════════════
// #1 구축 과정
section("#1 구축 과정");
{
  const s = slide("#1 구축 과정", "전체 구성 — 호스트 위에 VM 10대, 클러스터 4개");
  // 호스트
  const hx = MX, hy = 1.5, hw = 2.8, hh = 3.85;
  group(s, hx, hy, hw, hh, "호스트 macOS (M4 Max)");
  node(s, hx + 0.2, hy + 0.55, hw - 0.4, 1.25, "IaC\nclusters.json\ninstall.sh 17단계\nTerraform 모듈", { head: true, pt: 12 });
  node(s, hx + 0.2, hy + 2.3, hw - 0.4, 1.25, "SRE 대시보드\nReact + Express", { head: true, pt: 12 });
  // Tart
  const tx = 3.9, ty = 1.5, tw = W - MX - tx, th = 3.85;
  group(s, tx, ty, tw, th, "Tart VM 10대 · Ubuntu ARM64");
  arrow(s, hx + hw - 0.2, hy + 1.175, tx, hy + 1.175);
  label(s, hx + hw - 0.2, hy + 0.85, tx - (hx + hw - 0.2), 0.28, "생성", { pt: 11 });
  arrow(s, tx, hy + 2.925, hx + hw - 0.2, hy + 2.925);
  label(s, hx + hw - 0.2, hy + 2.6, tx - (hx + hw - 0.2), 0.28, "수집", { pt: 11 });
  const pad = 0.2, colGap = 0.6, cw = (tw - 2 * pad - colGap) / 2, ch = 1.45;
  const cl = [
    ["platform — 관제", ["master", "worker", "worker"], "관측 · CI/CD · 레지스트리 · 백업"],
    ["dev — 실험장", ["master", "worker"], "데모 앱 6종 · Istio · NetPol · HPA"],
    ["staging", ["master", "worker"], "metrics-server · 쿼터"],
    ["prod", ["master", "worker", "worker"], "쿼터만 있음"],
  ];
  const pos = [];
  cl.forEach(([name, vms, role], i) => {
    const x = tx + pad + (i % 2) * (cw + colGap), y = ty + 0.5 + Math.floor(i / 2) * (ch + 0.25);
    pos.push([x, y]);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: ch, fill: { color: G4 }, line: { color: G2, width: 0.75 } });
    label(s, x + 0.12, y + 0.05, cw - 0.24, 0.3, name, { pt: 12, bold: true, color: INK, align: "left" });
    const vw = (cw - 0.24 - 0.15 * 2) / 3;
    vms.forEach((v, j) => node(s, x + 0.12 + j * (vw + 0.15), y + 0.4, vw, 0.45, v, { pt: 11 }));
    label(s, x + 0.12, y + 0.95, cw - 0.24, 0.4, role, { pt: 11, align: "left" });
  });
  // 계획: platform → dev (미구현)
  const ay = pos[0][1] + 0.62;
  arrow(s, pos[0][0] + cw, ay, pos[1][0], ay, { color: ACC, dash: true });
  label(s, pos[0][0] + cw, ay - 0.36, colGap, 0.28, "계획", { pt: 11, color: ACC, bold: true });
  legend(s, MX, 5.42, [
    { kind: "solid", text: "구현됨" },
    { kind: "dash", color: ACC, text: "계획 · 미구현" },
  ], 2.6);
  figCap(s, 2, "전체 구성 — 점선은 설계 의도만 있고 아직 연결되지 않은 부분", 5.5, 3.9, W - MX - 3.9);
  bullets(s, [
    "점선(platform → dev): 메트릭 수집·GitOps 배포가 목표였으나 미연결",
    "- Prometheus는 platform 자기 자신만 수집, ArgoCD에 dev 클러스터 미등록",
  ], 3.9, 5.95, W - MX - 3.9, 0.9, 13, "#1 구성 주석");
}
{
  const s = slide("#1 구축 과정", "클러스터별 역할과 자원");
  tabCap(s, 2, "클러스터 구성 (config/clusters.json 기준)", 1.45);
  bt(s, [
    ["클러스터", "노드", "vCPU / RAM", "Pod CIDR", "Service CIDR", "하는 일"],
    ["platform", "master + worker 2", "7C / 24GB", "10.10.0.0/16", "10.96.0.0/16", "관제 · CI/CD · 레지스트리 · 백업"],
    ["dev", "master + worker 1", "4C / 12GB", "10.20.0.0/16", "10.97.0.0/16", "데모 앱 · 네트워크 정책 · Istio · HPA"],
    ["staging", "master + worker 1", "4C / 12GB", "10.30.0.0/16", "10.98.0.0/16", "metrics-server · 쿼터만"],
    ["prod", "master + worker 2", "6C / 20GB", "10.40.0.0/16", "10.99.0.0/16", "worker 2대 · 쿼터만"],
    ["합계", "VM 10대", "21C / 68GB", "", "", ""],
  ], MX, 1.85, CW, [1.45, 2.05, 1.6, 1.7, 1.7, 3.63], { pt: 14, rowH: 0.46, boldFirstCol: true });
  bullets(s, [
    "모든 설정의 출발점은 config/clusters.json 하나 (Single Source of Truth)",
    "- 노드 이름·CPU/RAM·CIDR을 여기서만 바꾸면 스크립트가 따라감",
    "Pod CIDR는 파드가, Service CIDR는 Service(가상 IP)가 받는 대역",
    "- 클러스터마다 다르게 준 이유: 나중에 클러스터끼리 연결할 때 IP가 겹치면 라우팅이 안 됨",
  ], MX, 5.0, CW, 1.8, 15, "#1 자원 설명");
}
{
  const s = slide("#1 구축 과정", "명령 한 줄(install.sh)이 하는 17단계");
  const y = 1.95, bh = 1.0, cy = y + bh / 2;
  node(s, MX, y, 1.5, bh, "clusters.json", { pt: 12, bold: true, fill: G4 });
  node(s, 2.5, y, 1.8, bh, "01\nVM 10대 복제\n→ 기동·IP 대기", { head: true, pt: 12 });
  node(s, 4.7, y, 1.5, bh, "골든\n이미지?", { shape: pres.shapes.DIAMOND, pt: 12 });
  const upY = 1.5, loY = 2.75, bbh = 0.7, bx = 6.65, bw = 2.0;
  node(s, bx, upY, bw, bbh, "02~04 노드 준비\ncontainerd · kubeadm", { head: true, pt: 12 });
  node(s, bx, loY, bw, bbh, "02~04 건너뜀", { pt: 12, fill: G4, line: G2, color: G1 });
  node(s, 9.1, y, 1.9, bh, "05\nkubeadm init ×4\nworker 6대 join", { head: true, pt: 12 });
  node(s, 11.4, y, W - MX - 11.4, bh, "06\nCilium\n+ Hubble", { head: true, pt: 12 });
  arrow(s, MX + 1.5, cy, 2.5, cy);
  arrow(s, 4.3, cy, 4.7, cy);
  path(s, [[5.45, y], [5.45, upY + bbh / 2], [bx, upY + bbh / 2]]);
  path(s, [[5.45, y + bh], [5.45, loY + bbh / 2], [bx, loY + bbh / 2]]);
  label(s, 5.55, upY - 0.02, 0.8, 0.26, "아니오", { pt: 11, align: "left" });
  label(s, 5.55, loY + bbh / 2 + 0.05, 0.8, 0.26, "예", { pt: 11, align: "left" });
  path(s, [[bx + bw, upY + bbh / 2], [8.87, upY + bbh / 2], [8.87, cy], [9.1, cy]]);
  path(s, [[bx + bw, loY + bbh / 2], [8.87, loY + bbh / 2], [8.87, cy]], { noHead: true });
  arrow(s, 11.0, cy, 11.4, cy);
  // 아래 줄
  const y2 = 4.35, bw2 = (CW - 2 * 0.5) / 3;
  const row2 = [["07~09", "모니터링 · CI/CD · 알림 규칙", "platform"], ["10~12", "네트워크 정책 · HPA · Istio", "dev"], ["13~17", "시크릿 · 정책 · 백업 · 쿼터 · Harbor", "platform · dev · 전체"]];
  row2.forEach(([n, t, where], i) => {
    const x = MX + i * (bw2 + 0.5);
    node(s, x, y2, bw2, 0.85, `${n}\n${t}`, { head: true, pt: 13 });
    label(s, x, y2 + 0.9, bw2, 0.28, `대상: ${where}`, { pt: 11 });
    if (i < 2) arrow(s, x + bw2, y2 + 0.425, x + bw2 + 0.5, y2 + 0.425);
  });
  const fx = 11.4 + (W - MX - 11.4) / 2;
  path(s, [[fx, y + bh], [fx, 3.85], [MX + bw2 / 2, 3.85], [MX + bw2 / 2, y2]]);
  figCap(s, 3, "install.sh 17단계 흐름 — 골든 이미지가 있으면 02~04를 건너뜀", 5.75);
  bullets(s, [
    "소요 시간(스크립트에 적힌 예상치): 전체 45~60분, 골든 이미지 사용 시 15~20분",
    "단계마다 처음 나오는 용어(Egress, mTLS, PDB 등)는 Background(11~18쪽)에서 설명함",
  ], MX, 6.15, CW, 0.75, 13, "#1 파이프라인 주석");
}
{
  const s = slide("#1 구축 과정", "단계별로 하는 일과 설치 위치");
  tabCap(s, 3, "install.sh 단계별 작업 (scripts/install.sh, scripts/install/*.sh 기준)", 1.45);
  bt(s, [
    ["단계", "하는 일", "대상"],
    ["01", "tart clone으로 10대 복제·자원 설정 → (install.sh) 기동, tart ip를 3초 간격 최대 60번 물어 IP 확보", "호스트"],
    ["02~04", "swap off, 커널 모듈·sysctl, containerd(SystemdCgroup), kubeadm·kubelet·kubectl v1.31", "전체 노드"],
    ["05", "kubeadm init(kube-proxy 생략) → join 명령을 worker에 전달 → kubeconfig를 호스트로 복사", "클러스터별"],
    ["06", "Cilium + Hubble", "전체 클러스터"],
    ["07~09", "Prometheus·Grafana·Loki, Jenkins·ArgoCD, 알림 규칙 8개", "platform"],
    ["10", "기본 전부 차단 + 허용 정책 10개 (Istio용 1개는 12단계에서 추가)", "dev"],
    ["11", "metrics-server, 데모 앱, HPA 5개, PDB 6개", "dev (staging은 metrics-server만)"],
    ["12", "Istio: 사이드카 주입, STRICT mTLS, 카나리 80/20, 서킷 브레이커", "dev"],
    ["13 / 14", "Sealed Secrets 컨트롤러 / RBAC, Gatekeeper 제약 4개(차단 1·경고 3)", "platform / 전체·dev"],
    ["15", "Velero, master마다 etcd 스냅샷 cron", "platform / 전체 master"],
    ["16 / 17", "ResourceQuota·LimitRange / Harbor 레지스트리", "dev·staging·prod / platform"],
  ], MX, 1.8, CW, [1.05, 8.13, 2.95], { pt: 13, rowH: 0.37, boldFirstCol: true });
}
{
  const s = slide("#1 구축 과정", "재부팅 후 복구 — boot.sh");
  const y = 1.85, bh = 0.9, cy = y + bh / 2;
  node(s, MX, y, 1.6, bh, "Mac 재부팅", { pt: 13, bold: true });
  node(s, 2.6, y, 1.8, bh, "01\nVM 10대 기동", { head: true, pt: 13 });
  node(s, 4.8, y, 2.3, bh, "02\nAPI 서버 대기\n인증서·etcd 1차 복구", { head: true, pt: 12 });
  const fx = 7.55, fw = 2.6, fy = 1.45, fh = 3.55;
  group(s, fx, fy, fw, fh, "2.5 fix-cluster-ip-drift.sh");
  const steps = [["① 인증서 SAN 재생성", false], ["② Static Pod 재기동", true], ["③ worker kubelet.conf", true], ["④ Cilium API 주소", false]];
  steps.forEach(([t, always], i) => {
    const by = fy + 0.45 + i * 0.75;
    node(s, fx + 0.2, by, fw - 0.4, 0.5, t, { pt: 12, fill: always ? G4 : WHITE });
    if (i < 3) arrow(s, fx + fw / 2, by + 0.5, fx + fw / 2, by + 0.75);
  });
  node(s, 10.55, y, W - MX - 10.55, bh, "03\nCilium · 모니터링\nCI/CD 상태 확인", { head: true, pt: 12 });
  arrow(s, MX + 1.6, cy, 2.6, cy);
  arrow(s, 4.4, cy, 4.8, cy);
  arrow(s, 7.1, cy, fx, cy);
  arrow(s, fx + fw, cy, 10.55, cy);
  label(s, MX, 3.3, 5.5, 0.3, "2.5단계 안의 상자", { pt: 11, bold: true, align: "left" });
  legend(s, MX, 3.65, [
    { kind: "box", fill: WHITE, text: "이상할 때만 고침 (검사 후 수정)" },
    { kind: "box", fill: G4, text: "부팅마다 무조건 재시작" },
  ], 5.5);
  figCap(s, 4, "boot.sh 복구 순서 — 2.5단계가 바뀐 IP를 네 군데에 다시 반영함", 5.15);
  bullets(s, [
    "몇 번을 돌려도 같은 상태로 수렴함. 덕분에 재부팅마다 클러스터를 새로 까는 일은 없어짐",
    "다만 검사 후 고치는 건 ①④뿐임. ②③과 Cilium·CoreDNS 재시작은 매번 실행",
    "- 그래서 부팅할 때마다 control plane과 CNI가 잠깐 끊김",
  ], MX, 5.6, CW, 1.25, 14, "#1 boot 설명");
}
{
  const s = slide("#1 구축 과정", "dev 클러스터 안의 트래픽 — 정책 파일상 실제로 열린 길");
  const bh = 0.7;
  const X0 = MX, w0 = 1.45, X1 = 2.95, w1 = 1.7, X2 = 5.45, w2 = 2.2, X3 = 8.45, w3 = 1.6;
  const r1 = 2.0, r2 = 3.2, r3 = 4.6; // 행 중심
  node(s, X0, 3.05, w0, bh, "외부", { pt: 13, bold: true, fill: G4, line: G2 });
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
  // 막힌 길
  const dash = { color: ACC, dash: true };
  arrow(s, X2 + w2, r1, X3, r1, dash);
  arrow(s, X2 + w2 / 2 + 0.6, r1 + bh / 2, X2 + w2 / 2 + 0.6, r3 - bh / 2, dash);
  path(s, [[X2, r1 + 0.22], [X2 - 0.35, r1 + 0.22], [X2 - 0.35, r3 - 0.2], [X1 + w1, r3 - 0.2]], dash);
  // 범례 + 설명
  const lx = 10.45;
  legend(s, lx, 1.7, [
    { kind: "solid", text: "열린 길" },
    { kind: "dash", color: ACC, text: "의도했지만 막힌 길" },
  ], W - MX - lx);
  s.addText([
    { text: "점선 3개", options: { bold: true, color: ACC, breakLine: true } },
    { text: "받는 쪽 3개는 httpbin에서 오는 수신(Ingress)을 열어 둠", options: { breakLine: true } },
    { text: "httpbin 쪽 송신(Egress)이 없어 기본 차단에 걸림" },
  ], { x: lx, y: 2.55, w: W - MX - lx, h: 2.4, fontFace: SANS, fontSize: 12, color: INK, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 4 });
  fit("S트래픽 설명", [{ text: "점선 3개", pt: 12 }, { text: "받는 쪽 3개는 httpbin에서 오는 수신(Ingress)을 열어 둠", pt: 12 }, { text: "httpbin 쪽 송신(Egress)이 없어 기본 차단에 걸림", pt: 12 }], W - MX - lx, 2.4, 0);
  figCap(s, 5, "dev 트래픽 경로 (CiliumNetworkPolicy 파일 기준, 기본 차단(default-deny) + 허용 10개)", 5.3);
  bullets(s, [
    "기본 차단 정책은 DNS 조회(53번) Egress만 열어 둠. 나머지는 파일 하나에 길 하나씩 허용",
    "Keycloak 장애(#2-2)와 같은 실수가 httpbin에 그대로 남아 있음",
  ], MX, 5.78, CW, 1.0, 14, "#1 트래픽 설명");
}
{
  const s = slide("#1 구축 과정", "그 위에 겹겹이 얹은 것들");
  tabCap(s, 4, "dev 클러스터의 정책·메시·스케일링 설정", 1.45);
  const end = bt(s, [
    ["겹", "무엇으로", "설정값"],
    ["접근 제어", "CiliumNetworkPolicy", "전부 차단 후 그림 5의 실선 경로만 허용"],
    ["암호화", "Istio PeerAuthentication", "STRICT mTLS. keycloak·postgres는 사이드카 제외 → 메시 밖(평문)"],
    ["카나리", "Istio VirtualService", "httpbin v1 80% / v2 20%, x-canary: true 헤더면 v2로 고정"],
    ["이상치 격리·연결 제한", "Istio DestinationRule", "5xx 3번 연속이면 그 파드를 30초부터 격리(최대 50%), 연결 최대 100개"],
    ["오토스케일링", "HPA (CPU request 대비 50%)", "nginx 3→10, httpbin 2→6, redis·postgres 1→4, rabbitmq 1→3"],
    ["drain 보호", "PDB", "nginx 최소 2개, 나머지 최소 1개"],
  ], MX, 1.85, CW, [1.85, 3.35, 6.93], { pt: 14, rowH: 0.46, boldFirstCol: true });
  const by = 5.2;
  s.addShape(pres.shapes.RECTANGLE, { x: MX, y: by, w: CW, h: 1.6, fill: { color: WHITE }, line: { color: ACC, width: 0.75, dashType: "dash" } });
  label(s, MX + 0.2, by + 0.1, 6, 0.3, "실제 클러스터에서 확인 필요 — 코드만 보면 충돌 가능성이 큼", { pt: 13, bold: true, color: ACC, align: "left" });
  bullets(s, [
    "NodePort 평문 요청 + STRICT mTLS → 거부될 수 있음. 정석은 Istio ingress gateway로 받는 것",
    "Cilium L7(GET만) + mTLS → 암호화돼 HTTP를 못 읽음. 메시 안 L7 제어는 보통 Istio AuthorizationPolicy",
  ], MX + 0.2, by + 0.5, CW - 0.4, 1.05, 14, "#1 확인 필요");
}
{
  const s = slide("#1 구축 과정", "관측 — 직접 만든 SRE 대시보드");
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
  figCap(s, 6, "수집과 조회를 분리한 대시보드 구조 (dashboard/server/collector.ts)", 3.95);
  const cw2 = (CW - 0.5) / 2, by = 4.55;
  heading(s, MX, by, cw2, "왜 이렇게 했나");
  bullets(s, [
    "화면을 열 때마다 VM 10대에 SSH로 물으면 느리고, 하나만 죽어도 화면 전체가 실패함",
    "Promise.allSettled로 돌려 VM 하나가 실패해도 나머지 결과는 살림",
  ], MX, by + 0.42, cw2, 1.85, 14, "#1 대시보드 왜");
  heading(s, MX + cw2 + 0.5, by, cw2, "한계", { color: ACC });
  bullets(s, [
    "트래픽 화면은 Cilium 파드 하나의 hubble observe --last 200 결과 → 노드 1대의 최근 200건 샘플",
    "수집 주기(5초)보다 SSH 타임아웃(8초)이 길어 느린 날에는 수집이 겹칠 수 있음",
  ], MX + cw2 + 0.5, by + 0.42, cw2, 1.85, 14, "#1 대시보드 한계");
}

// ════════════════════════════════════════════════════════════
// Background
section("Background");
{
  const s = slide("Background", "Tart, 그리고 클러스터를 왜 나누나");
  const lw = 5.3;
  heading(s, MX, 1.5, lw, "Tart");
  bullets(s, [
    "macOS 가상화 기능(Virtualization.framework)을 CLI로 다루는 도구",
    "- tart clone · run · ip 명령 하나로 VM을 다룸",
    "ARM64 리눅스를 하드웨어 가상화로 그대로 돌림",
    "- x86을 QEMU로 에뮬레이션하는 방식보다 훨씬 빠름",
    "단점: DHCP로 IP를 받아 재부팅하면 바뀔 수 있음 → #2-1",
    "kind(컨테이너로 노드를 흉내 내는 도구) 대신 VM을 씀",
    "- swap·커널 모듈·노드 장애 같은 실제 서버 문제를 겪어 보기 위함",
  ], MX, 1.92, lw, 4.9, 14, "BG Tart");
  // 그림: Namespace vs 클러스터
  const fx = 6.4, fw = W - MX - fx;
  const half = (fw - 0.35) / 2, gy = 1.55, gh = 3.6;
  // 왼쪽: Namespace 분리
  group(s, fx, gy, half, gh, "네임스페이스로 분리");
  ["ns: monitoring", "ns: dev", "ns: test"].forEach((t, i) => node(s, fx + 0.2, gy + 0.5 + i * 0.62, half - 0.4, 0.48, t, { pt: 11 }));
  node(s, fx + 0.2, gy + 2.5, half - 0.4, 0.85, "API 서버 · etcd\n하나를 같이 씀", { pt: 11, fill: G4, line: ACC, head: true });
  // 오른쪽: 클러스터 분리
  const rx = fx + half + 0.35;
  group(s, rx, gy, half, gh, "클러스터로 분리");
  [["platform", 0.5], ["dev", 2.05]].forEach(([n, oy]) => {
    node(s, rx + 0.2, gy + oy, half - 0.4, 0.45, n, { pt: 11, bold: true });
    node(s, rx + 0.2, gy + oy + 0.5, half - 0.4, 0.75, "API 서버 · etcd\n각자 따로", { pt: 11, fill: G4, head: true });
  });
  figCap(s, 7, "분리 단위 비교 — 제어부를 같이 쓰는지가 차이", 5.3, fx, fw);
  bullets(s, [
    "dev에서 API 서버를 과부하시키면 같은 클러스터의 다른 네임스페이스도 느려짐",
    "모니터링이 감시 대상과 같이 있으면 같이 죽음 → platform을 따로 둠",
  ], fx, 5.75, fw, 1.1, 13, "BG 분리 설명");
}
{
  const s = slide("Background", "노드 준비와 kubeadm init이 하는 일");
  // 그림: master / worker 양방향 확인
  const fx = MX, fw = 6.6, gy = 1.55;
  group(s, fx, gy, 3.6, 3.55, "master");
  node(s, fx + 0.2, gy + 0.5, 3.2, 1.25, "PKI 인증서\nCA (10년)\nAPI 서버 인증서 (1년)\nSAN = 접속 허용 주소 목록", { head: true, pt: 12 });
  node(s, fx + 0.2, gy + 1.95, 3.2, 1.4, "Static Pod\nkubelet이 파일을 읽어 직접 띄움\nAPI 서버 · etcd\n스케줄러 · 컨트롤러 매니저", { head: true, pt: 12 });
  const wx = fx + 5.0;
  node(s, wx, gy + 0.9, 1.6, 2.0, "worker", { pt: 13, bold: true });
  arrow(s, wx, gy + 1.35, fx + 3.6, gy + 1.35);
  label(s, fx + 3.62, gy + 0.98, wx - fx - 3.64, 0.32, "① bootstrap 토큰", { pt: 11 });
  arrow(s, fx + 3.6, gy + 2.45, wx, gy + 2.45);
  label(s, fx + 3.62, gy + 2.5, wx - fx - 3.64, 0.32, "② CA 해시 확인", { pt: 11 });
  figCap(s, 8, "kubeadm init 결과물과 join의 양방향 확인", 5.25, fx, fw);
  bullets(s, [
    "① worker → 클러스터: 토큰(기본 24시간)으로 멤버임을 증명",
    "② worker가 CA 해시로 진짜 master인지 확인",
    "SAN에 없는 주소로 접속하면 인증서 검증 실패 → #2-1",
  ], fx, 5.7, fw, 1.15, 13, "BG kubeadm 설명");
  // 오른쪽: 노드 준비
  const rx = 7.65, rw = W - MX - rx;
  heading(s, rx, 1.5, rw, "노드 준비 (02~04)");
  bullets(s, [
    "swap off",
    "- swap이 켜져 있으면 kubelet이 기본값(failSwapOn)에서 실행을 거부함",
    "- 메모리 limit·eviction 판단이 swap 때문에 틀어짐",
    "ip_forward: 노드가 파드 패킷을 중계하려면 필수",
    "br_netfilter: kube-proxy(iptables) 방식용",
    "- Cilium이 대신해서 엄밀히는 불필요. 표준 설치 절차대로 켜 둠",
    "SystemdCgroup: kubelet과 containerd가 cgroup을 같은 방식으로 관리해야 안정적",
  ], rx, 1.92, rw, 4.9, 14, "BG 노드 준비");
}
{
  const s = slide("Background", "kube-proxy와 Cilium — iptables vs eBPF");
  const lx = MX, ly = 1.5, lw = 5.4;
  label(s, lx, ly, lw, 0.32, "(a) iptables: 규칙을 위에서부터 차례로 비교", { pt: 13, bold: true, color: INK, align: "left" });
  ["규칙 1   svc-a → 파드?", "규칙 2   svc-b → 파드?", "규칙 3   svc-c → 파드?", "…   Service 수천 개"].forEach((t, i) => {
    node(s, lx, ly + 0.5 + i * 0.68, 4.2, 0.48, t, { pt: 12, align: "left", margin: 8, dash: i === 3, line: i === 3 ? G2 : INK });
    if (i < 3) arrow(s, lx + 2.1, ly + 0.98 + i * 0.68, lx + 2.1, ly + 1.18 + i * 0.68);
  });
  const rx = 6.9;
  label(s, rx, ly, W - MX - rx, 0.32, "(b) eBPF: 해시 맵에서 바로 찾음", { pt: 13, bold: true, color: INK, align: "left" });
  node(s, rx, ly + 0.75, 1.9, 0.9, "패킷\n10.97.x.x:80", { head: true, pt: 12 });
  arrow(s, rx + 1.9, ly + 1.2, rx + 2.6, ly + 1.2);
  node(s, rx + 2.6, ly + 0.75, 2.0, 0.9, "해시 맵 조회\n(커널 안)", { head: true, pt: 12, fill: G4 });
  arrow(s, rx + 4.6, ly + 1.2, rx + 5.2, ly + 1.2);
  node(s, rx + 5.2, ly + 0.75, W - MX - rx - 5.2, 0.9, "파드", { pt: 12, bold: true });
  figCap(s, 9, "Service 주소를 파드로 바꾸는 두 방식", 4.4);
  bullets(s, [
    "Service(ClusterIP)는 실제 서버가 아니라 \"이 IP로 오면 뒤 파드 중 하나로\"라는 규칙임",
    "kube-proxy 모드: iptables / IPVS(해시) / nftables(1.31 기준 베타)",
    "- iptables는 대규모에서 패킷 처리보다 규칙 갱신 시간이 더 큰 병목",
    "Cilium은 eBPF로 같은 일을 함 → kubeadm init 때 kube-proxy를 빼고(--skip-phases) Cilium이 대신",
    "덤: L7(HTTP 메서드·경로) 정책 + Hubble로 허용·차단 흐름 기록",
  ], MX, 4.85, CW, 2.0, 14, "BG eBPF");
}
{
  const s = slide("Background", "막았는데 응답은 어떻게 오나 (지난주 인바운드 질문)");
  // 시퀀스 그림
  const ax = 1.5, bx = 5.9, top = 1.5, bot = 4.85;
  node(s, ax - 0.7, top, 1.4, 0.45, "파드 A", { pt: 12, bold: true });
  node(s, bx - 0.7, top, 1.4, 0.45, "파드 B", { pt: 12, bold: true });
  const fwx = (ax + bx) / 2;
  node(s, fwx - 0.95, top, 1.9, 0.45, "Cilium (stateful)", { pt: 11, fill: G4, line: G2 });
  [ax, bx].forEach(x => s.addShape(pres.shapes.LINE, { x, y: top + 0.45, w: 0, h: bot - top - 0.45, line: { color: G2, width: 0.75, dashType: "dash" } }));
  s.addShape(pres.shapes.LINE, { x: fwx, y: top + 0.45, w: 0, h: bot - top - 0.45, line: { color: G3, width: 3 } });
  const y1 = 2.4, y2 = 3.35, y3 = 4.35;
  arrow(s, ax, y1, bx, y1);
  label(s, ax + 0.05, y1 - 0.32, fwx - ax - 0.1, 0.28, "① 새 연결(요청)", { pt: 11, color: INK, bold: true });
  label(s, fwx + 0.08, y1 - 0.32, bx - fwx - 0.1, 0.28, "A Egress·B Ingress 검사", { pt: 10 });
  node(s, fwx + 0.1, y1 + 0.1, 1.9, 0.38, "conntrack에 기록", { pt: 10, fill: G4, line: G2 });
  arrow(s, bx, y2, ax, y2, { color: G2 });
  label(s, ax + 0.05, y2 - 0.32, fwx - ax - 0.1, 0.28, "② 응답", { pt: 11, color: INK, bold: true });
  label(s, fwx + 0.08, y2 - 0.32, bx - fwx - 0.1, 0.28, "기록된 연결 → 그냥 통과", { pt: 10 });
  arrow(s, bx, y3, ax, y3, { color: ACC });
  label(s, ax + 0.05, y3 - 0.32, fwx - ax - 0.1, 0.28, "③ B가 먼저 거는 연결", { pt: 11, color: ACC, bold: true });
  label(s, fwx + 0.08, y3 - 0.32, bx - fwx - 0.1, 0.28, "새 연결 → 다시 검사", { pt: 10, color: ACC });
  figCap(s, 10, "상태 기반 방화벽에서 요청·응답·새 연결의 처리", 5.0, MX, 6.3);
  // 오른쪽 설명
  const rx = 7.2, rw = W - MX - rx;
  bullets(s, [
    "기본 차단(default-deny): 명시적으로 허용한 것 외에는 다 막음 (Zero Trust 기본)",
    "Cilium·클라우드 보안그룹은 상태 기반(stateful)이라 연결을 기억함 (conntrack)",
    "- 내가 보낸 요청의 응답은 이미 열린 연결이라 자동 통과",
    "- 막히는 건 새로 시작하는 연결뿐",
    "AWS NACL처럼 stateless면 응답 포트도 따로 열어야 함",
    "헷갈리는 점: 내가 먼저 거는 연결은 내 쪽에서 보면 새 연결",
    "- 그래서 Egress가 필요하고, 상대 Ingress만 열면 안 됨 → 그림 5의 점선",
  ], rx, 1.5, rw, 5.3, 14, "BG 인바운드");
}
{
  const s = slide("Background", "서비스 메시(Istio) — mTLS, 카나리, 서킷 브레이커");
  const y = 1.75, bh = 1.0;
  group(s, MX, y - 0.35, 2.6, 1.7, "nginx 파드");
  node(s, MX + 0.2, y + 0.05, 1.0, 1.1, "앱", { pt: 12 });
  node(s, MX + 1.4, y + 0.05, 1.0, 1.1, "Envoy\n사이드카", { pt: 11, fill: G4 });
  const vx = 4.3;
  node(s, vx, y, 2.4, bh, "httpbin Service\nVirtualService 규칙", { head: true, pt: 12 });
  arrow(s, MX + 2.6, y + 0.5, vx, y + 0.5);
  label(s, MX + 2.6, y + 0.12, vx - MX - 2.6, 0.3, "mTLS", { pt: 11, bold: true });
  const tx = 8.5;
  node(s, tx, y - 0.4, 2.0, 0.75, "httpbin v1", { pt: 12, bold: true });
  node(s, tx, y + 0.95, 2.0, 0.75, "httpbin v2", { pt: 12, bold: true });
  path(s, [[vx + 2.4, y + 0.3], [7.4, y + 0.3], [7.4, y - 0.025], [tx, y - 0.025]]);
  path(s, [[vx + 2.4, y + 0.7], [7.4, y + 0.7], [7.4, y + 1.325], [tx, y + 1.325]]);
  label(s, 7.5, y - 0.35, 1.0, 0.28, "80%", { pt: 11, bold: true });
  label(s, 7.5, y + 1.37, 1.0, 0.28, "20%", { pt: 11, bold: true });
  node(s, 11.0, y + 0.05, W - MX - 11.0, 1.2, "DestinationRule\n5xx 3번 연속 →\n30초부터 격리", { head: true, pt: 12, line: ACC });
  seg(s, tx + 2.0, y - 0.025, 10.75, y - 0.025, { color: G2 }, false);
  seg(s, tx + 2.0, y + 1.325, 10.75, y + 1.325, { color: G2 }, false);
  seg(s, 10.75, y - 0.025, 10.75, y + 1.325, { color: G2 }, false);
  seg(s, 10.75, y + 0.65, 11.0, y + 0.65, { color: G2 }, false);
  label(s, vx, y + bh + 0.08, 2.4, 0.3, "x-canary: true → v2 고정", { pt: 11 });
  figCap(s, 11, "dev의 Istio 설정 — 요청 단위로 나누고, 에러 내는 파드는 잠시 뺌", 4.05);
  bullets(s, [
    "파드 옆에 Envoy 프록시(사이드카)를 붙여 앱 코드 수정 없이 통신 기능을 더함",
    "mTLS: 양쪽이 서로 인증서를 확인함. \"같은 클러스터니 믿는다\"를 버리는 것",
    "카나리: 지난주 Canary와 같은 개념. 다만 파드 개수와 상관없이 요청 단위 비율(80/20)로 나눔",
    "서킷 브레이커: 이상치 격리(outlierDetection) + 연결 제한(connectionPool). 격리는 될 때마다 30초 → 60초 → 90초로 늘어남",
  ], MX, 4.55, CW, 2.3, 14, "BG Istio");
}
{
  const s = slide("Background", "HPA와 PDB — 자동으로 늘리고 줄이기, 한꺼번에 내려가지 않게");
  // 제어 루프
  const x1 = MX, x2 = 3.85, y1 = 1.6, y2 = 3.55, bw = 2.6, bh = 0.85;
  node(s, x1, y1, bw, bh, "metrics-server\nCPU 사용량", { head: true, pt: 12 });
  node(s, x2, y1, bw, bh, "HPA 컨트롤러\n15초마다 계산", { head: true, pt: 12, fill: G4 });
  node(s, x2, y2, bw, bh, "Deployment\nreplicas 변경", { head: true, pt: 12 });
  node(s, x1, y2, bw, bh, "파드 N개\n부하 처리", { head: true, pt: 12 });
  arrow(s, x1 + bw, y1 + bh / 2, x2, y1 + bh / 2);
  arrow(s, x2 + bw / 2, y1 + bh, x2 + bw / 2, y2);
  arrow(s, x2, y2 + bh / 2, x1 + bw, y2 + bh / 2);
  arrow(s, x1 + bw / 2, y2, x1 + bw / 2, y1 + bh);
  label(s, x1, y2 + bh + 0.15, x2 + bw - x1, 0.35, "필요 개수 = 올림(현재 개수 × 현재 사용률 ÷ 목표 사용률)", { pt: 12, color: INK, serif: true });
  label(s, x1, y2 + bh + 0.5, x2 + bw - x1, 0.3, "예: 3개 × 80% ÷ 50% = 4.8 → 5개", { pt: 11, serif: true });
  figCap(s, 12, "HPA 제어 루프", 5.45, x1, x2 + bw - x1);
  const rx = 7.1, rw = W - MX - rx;
  heading(s, rx, 1.5, rw, "HPA");
  bullets(s, [
    "사용률은 limit이 아니라 CPU request 대비",
    "목표와 차이가 ±10% 안이면 무시",
    "줄이기 전 관찰 시간은 기본 5분. 이 프로젝트는 축소 120초·확장 30초로 줄여 둠",
    "늘리기·줄이기 모두 HPA, 바닥선은 minReplicas",
  ], rx, 1.9, rw, 1.9, 14, "BG HPA");
  heading(s, rx, 3.95, rw, "PDB");
  bullets(s, [
    "drain 같은 자발적 중단 때만 동시에 내려갈 개수를 제한함",
    "- HPA 축소·롤링 업데이트에는 적용 안 됨",
    "함정: 파드 1개에 \"최소 1개 유지\"면 drain이 영원히 못 끝남 → #4",
  ], rx, 4.35, rw, 2.5, 14, "BG PDB");
}
{
  const s = slide("Background", "골든 이미지와 Terraform — 빠르게, 순서대로");
  // (a) 설치 경로 비교
  label(s, MX, 1.5, 6, 0.3, "(a) 노드 준비 경로", { pt: 13, bold: true, color: INK, align: "left" });
  const r1 = 2.05, r2 = 3.05, bh = 0.6;
  node(s, MX, r1, 1.8, bh, "ubuntu:latest", { pt: 11 });
  node(s, MX + 2.3, r1, 2.6, bh, "VM마다 apt 설치 ×10", { pt: 11 });
  node(s, MX, r2, 1.8, bh, "k8s-golden", { pt: 11, fill: G4, bold: true });
  node(s, MX + 2.3, r2, 2.6, bh, "복제만 (02~04 생략)", { pt: 11, fill: G4 });
  arrow(s, MX + 1.8, r1 + bh / 2, MX + 2.3, r1 + bh / 2);
  arrow(s, MX + 1.8, r2 + bh / 2, MX + 2.3, r2 + bh / 2);
  // (b) Terraform 모듈
  const tx = 6.9;
  label(s, tx, 1.5, 6, 0.3, "(b) Terraform 모듈", { pt: 13, bold: true, color: INK, align: "left" });
  const mw = 1.65, mg = 0.45;
  ["tart-vm", "k8s-cluster", "helm-releases"].forEach((m, i) => {
    const x = tx + i * (mw + mg);
    node(s, x, r1, mw, bh, m, { pt: 11, bold: true });
    if (i < 2) arrow(s, x + mw, r1 + bh / 2, x + mw + mg, r1 + bh / 2);
    arrow(s, x + mw / 2, r1 + bh, x + mw / 2, r2);
  });
  node(s, tx, r2, 2 * mw + mg, bh, "null_resource + local-exec → Bash", { pt: 11, fill: G4 });
  node(s, tx + 2 * (mw + mg), r2, mw, bh, "helm_release\n(Helm Provider)", { pt: 11, fill: G4 });
  figCap(s, 13, "(a) 골든 이미지로 설치 단계 생략, (b) VM·클러스터는 Bash 호출, Helm 차트는 Provider로 설치", 3.95);
  const cw2 = (CW - 0.5) / 2;
  heading(s, MX, 4.45, cw2, "골든 이미지");
  bullets(s, [
    "다 깔아 둔 VM 이미지를 한 번 만들고 복제. Cilium·K8s 컨테이너 이미지도 미리 받아 둠",
    "트레이드오프: 버전이 고정됨 → 보안 패치 때 다시 구워야 함",
    "- Helm 설치는 버전 미지정이라 실제 Cilium이 미리 받은 1.16.5와 다를 수 있음",
  ], MX, 4.85, cw2, 2.0, 13, "BG 골든");
  heading(s, MX + cw2 + 0.5, 4.45, cw2, "Terraform + Bash");
  bullets(s, [
    "Tart용 Terraform Provider가 없어 VM·클러스터 단계는 local-exec로 Bash를 부름",
    "- Helm 차트 설치만 공식 Helm Provider(helm_release) 사용",
    "지난주 DR(Terraform + Ansible)과 비교하면 Ansible 자리를 scripts/lib/*.sh가 대신함",
  ], MX + cw2 + 0.5, 4.85, cw2, 2.0, 13, "BG TF");
}
{
  const s = slide("Background", "etcd 스냅샷 vs Velero — 무엇이 백업되나");
  const colW = 5.6, lx = MX, rx = MX + colW + 0.93, y = 1.5;
  group(s, lx, y, colW, 3.3, "etcd 스냅샷 (전체 백업)");
  node(s, lx + 0.25, y + 0.5, colW - 0.5, 0.8, "K8s 오브젝트 전체\n복원하면 클러스터 전체가 그 시점으로", { head: true, pt: 12 });
  node(s, lx + 0.25, y + 1.5, (colW - 0.7) / 2, 0.7, "PV 안의 데이터", { pt: 12, dash: true, line: ACC, color: ACC });
  node(s, lx + 0.45 + (colW - 0.7) / 2, y + 1.5, (colW - 0.7) / 2, 0.7, "인증서 (pki)", { pt: 12, dash: true, line: ACC, color: ACC });
  label(s, lx + 0.25, y + 2.3, colW - 0.5, 0.3, "→ 따로 백업해야 함", { pt: 11, color: ACC });
  label(s, lx + 0.25, y + 2.7, colW - 0.5, 0.45, "일부만 골라 복원하기 어려움", { pt: 11 });
  group(s, rx, y, colW, 3.3, "Velero (필요한 것만 덤프)");
  node(s, rx + 0.25, y + 0.5, colW - 0.5, 0.8, "리소스 YAML\n네임스페이스 단위 · 다른 클러스터로 이전 가능", { head: true, pt: 12 });
  node(s, rx + 0.25, y + 1.5, (colW - 0.7) / 2, 0.7, "볼륨 (따로 켜야 함)\nCSI 스냅샷 등", { pt: 11, dash: true, line: ACC, color: ACC });
  node(s, rx + 0.45 + (colW - 0.7) / 2, y + 1.5, (colW - 0.7) / 2, 0.7, "S3 호환 저장소", { pt: 12, fill: G4 });
  label(s, rx + 0.25, y + 2.3, colW - 0.5, 0.3, "자기가 설치된 클러스터만 백업함", { pt: 11 });
  figCap(s, 14, "두 백업의 범위 — 실선은 포함, 점선은 빠지거나 따로 켜야 함", 4.95);
  bullets(s, [
    "지난주 비유로 하면 etcd 스냅샷은 전체 백업, Velero는 필요한 테이블만 덤프에 가까움",
    "이 프로젝트에서는 둘 다 걸어만 두고 복원은 안 해 봄 → #4",
  ], MX, 5.45, CW, 1.3, 14, "BG 백업");
}

// ════════════════════════════════════════════════════════════
// #2 Trouble Shooting
section("#2 Trouble Shooting");
{
  const s = slide("#2 Trouble Shooting 1", "재부팅하면 클러스터가 네 군데서 동시에 깨짐");
  const sx = MX, sw = 2.3, y0 = 1.55, rowH = 0.72;
  node(s, sx, y0 + 1.05, sw, 0.9, "VM IP 변경\n(DHCP · Mac 재부팅)", { head: true, pt: 12, fill: G4 });
  const cx = 3.75, cw = 3.9, ex = 8.65, ew = W - MX - ex;
  const rows = [
    ["① API 서버 인증서 SAN", "kubectl 인증서 에러"],
    ["② Static Pod (API 서버 등)", "고쳐도 옛 값 유지"],
    ["③ worker kubelet.conf", "worker NotReady"],
    ["④ Cilium KUBERNETES_SERVICE_HOST", "파드 네트워크·CoreDNS 실패"],
  ];
  const jx = 3.3;
  seg(s, sx + sw, y0 + 1.5, jx, y0 + 1.5, {}, false);
  seg(s, jx, y0 + 0.3, jx, y0 + 3 * rowH + 0.3, {}, false);
  rows.forEach(([c, e], i) => {
    const y = y0 + i * rowH;
    arrow(s, jx, y + 0.3, cx, y + 0.3);
    node(s, cx, y, cw, 0.6, c, { pt: 12, align: "left", margin: 8 });
    arrow(s, cx + cw, y + 0.3, ex, y + 0.3, { color: ACC });
    node(s, ex, y, ew, 0.6, e, { pt: 12, line: ACC, color: ACC });
  });
  label(s, cx, y0 + 4 * rowH - 0.02, cw, 0.28, "옛 IP가 남은 곳", { pt: 11 });
  label(s, ex, y0 + 4 * rowH - 0.02, ew, 0.28, "증상", { pt: 11, color: ACC });
  figCap(s, 15, "IP 하나가 바뀌면 인증서·프로세스·노드 설정·CNI 네 층이 깨짐", 4.75);
  const cw2 = (CW - 0.5) / 2, by = 5.2;
  heading(s, MX, by, cw2, "해결");
  bullets(s, [
    "fix-cluster-ip-drift.sh가 네 곳을 차례로 검사·수정",
    "추가 원인: boot/02가 인증서를 다시 만들 때 --service-cidr를 안 넘김 → dev·staging·prod 인증서에 10.96.0.1이 들어감 (지금도 IP가 바뀔 때마다 생기고 2.5단계가 보정)",
  ], MX, by + 0.38, cw2, 1.45, 13, "TS1 해결");
  heading(s, MX + cw2 + 0.5, by, cw2, "남은 숙제", { color: ACC });
  bullets(s, [
    "증상을 고친 것이지 원인은 그대로 → VM 고정 IP, control-plane-endpoint에 DNS 이름",
    "옛 IP가 더 남는 곳: cluster-info(새 join 깨짐), Harbor 설정, Cilium Helm 값",
  ], MX + cw2 + 0.5, by + 0.38, cw2, 1.3, 13, "TS1 숙제");
}
{
  const s = slide("#2 Trouble Shooting 2", "Keycloak이 40번 넘게 재시작함 — 원인 세 개가 겹침");
  label(s, MX, 1.45, CW, 0.3, "증상: dev의 Keycloak 파드가 CrashLoopBackOff, 로그에 DB Connection reset", { pt: 14, color: INK, align: "left" });
  const steps = [["DNS", null], ["TCP", null], ["사이드카", "① mTLS 불일치\nSTRICT인데 postgres행\nDR은 DISABLE"], ["네트워크 정책", "② Egress 누락\nKeycloak → postgres\n5432를 안 열었음"], ["Probe", "③ 헬스체크 포트\n8080 → 9000\n(Keycloak 25부터)"]];
  const n = steps.length, gap = 0.4, bw = (CW - gap * (n - 1)) / n, y = 2.05;
  steps.forEach(([t, cause], i) => {
    const x = MX + i * (bw + gap);
    node(s, x, y, bw, 0.65, t, { pt: 13, bold: true, line: cause ? ACC : INK, lw: cause ? 1.25 : 0.75 });
    if (i < n - 1) arrow(s, x + bw, y + 0.325, x + bw + gap, y + 0.325);
    if (cause) {
      arrow(s, x + bw / 2, y + 0.65, x + bw / 2, y + 1.0, { color: ACC });
      node(s, x, y + 1.0, bw, 1.15, cause, { pt: 11, head: true, line: ACC });
    }
  });
  label(s, MX, y + 0.75, 2 * bw + gap, 0.3, "→ 확인 순서대로 하나씩 지워 감", { pt: 11, align: "left" });
  figCap(s, 16, "확인 순서와 그 과정에서 찾은 원인 세 개", 4.4);
  const cw2 = (CW - 0.5) / 2, by = 4.95;
  heading(s, MX, by, cw2, "해결");
  bullets(s, [
    "Egress 정책 추가, Keycloak·postgres는 사이드카 주입 제외",
    "Probe 포트 9000, 이미지 태그 26.1로 고정",
  ], MX, by + 0.38, cw2, 1.45, 14, "TS2 해결");
  heading(s, MX + cw2 + 0.5, by, cw2, "배운 점");
  bullets(s, [
    "원인을 하나씩 지우지 않으면 하나만 고치고 \"왜 아직도 안 되지\"에서 헤맴",
    "같은 Egress 실수가 httpbin에 그대로 남음 → 고친 내용을 다른 앱에도 맞춰 봐야 했음",
  ], MX + cw2 + 0.5, by + 0.38, cw2, 1.45, 14, "TS2 배운 점");
}
{
  const s = slide("#2 Trouble Shooting 3", "Cilium이 API 서버에 못 붙음 — 닭과 달걀");
  // 순환 그림
  const x1 = MX + 0.2, x2 = 4.1, y1 = 1.65, y2 = 3.45, bw = 2.7, bh = 0.85;
  node(s, x1, y1, bw, bh, "Cilium 기동", { pt: 13, bold: true });
  node(s, x2, y1, bw, bh, "API 서버 접속 필요\n10.96.0.1:443", { head: true, pt: 12 });
  node(s, x2, y2, bw, bh, "Service IP 라우팅\n필요", { head: true, pt: 12 });
  node(s, x1, y2, bw, bh, "그 라우팅은\nCilium이 만듦", { head: true, pt: 12 });
  const dash = { color: ACC };
  arrow(s, x1 + bw, y1 + bh / 2, x2, y1 + bh / 2, dash);
  arrow(s, x2 + bw / 2, y1 + bh, x2 + bw / 2, y2, dash);
  arrow(s, x2, y2 + bh / 2, x1 + bw, y2 + bh / 2, dash);
  arrow(s, x1 + bw / 2, y2, x1 + bw / 2, y1 + bh, dash);
  label(s, x1 + bw, y1 + bh + 0.25, x2 - x1 - bw, 0.6, "순환", { pt: 13, bold: true, color: ACC });
  // 우회
  node(s, x1, y2 + bh + 0.55, x2 + bw - x1, 0.6, "해결: k8sServiceHost = master IP, k8sServicePort = 6443 (Service IP 우회)", { pt: 12, fill: G4 });
  figCap(s, 17, "kube-proxy 없이 init했을 때의 순환 의존과 우회", 5.6, MX, x2 + bw - MX + 0.2);
  const rx = 7.65, rw = W - MX - rx;
  heading(s, rx, 1.5, rw, "증상");
  bullets(s, ["kube-proxy 없이 init 후 Cilium 설치 → 10.96.0.1:443 타임아웃으로 무한 재시작"], rx, 1.9, rw, 0.95, 14, "TS3 증상");
  heading(s, rx, 2.95, rw, "원인");
  bullets(s, [
    "Service IP로 가는 길은 원래 kube-proxy가 만듦",
    "kube-proxy를 뺐으니 Cilium이 만들어야 하는데, Cilium은 그 길로 API 서버에 붙어야 뜰 수 있음",
  ], rx, 3.35, rw, 1.55, 14, "TS3 원인");
  heading(s, rx, 5.0, rw, "배운 점");
  bullets(s, ["이 설정 때문에 IP가 바뀌면 Cilium도 같이 깨짐 → #2-1의 ④"], rx, 5.4, rw, 1.0, 14, "TS3 배운 점");
}

// ════════════════════════════════════════════════════════════
// #3 고려한 점
section("#3 고려한 점");
{
  const s = slide("#3 고려한 점", "예측한 문제점과 Solution, 그리고 지금 수준");
  tabCap(s, 5, "설계 때 고려한 점", 1.45);
  bt(s, [
    ["고려한 점", "예측한 문제점", "Solution", "지금 수준"],
    ["재현성", "손으로 만든 클러스터는 한 번 깨지면 똑같이 못 만듦", "설정은 clusters.json 한 곳, 단계별 스크립트로 실패한 단계부터 재실행", "재실행은 됨. 버전 고정이 없어 같은 결과는 보장 못 함"],
    ["관제 분리", "서비스 장애 때 모니터링도 같이 먹통", "모니터링·CI/CD·레지스트리·백업은 platform에만", "분리는 됨. 다른 클러스터 수집은 아직 안 이어짐"],
    ["기본 차단", "파드 하나가 털리면 DB까지 바로 닿음", "기본 차단(default-deny) 후 필요한 길만 파일 하나씩 허용", "원칙은 지킴. httpbin Egress 누락"],
    ["재부팅 복구", "Mac을 껐다 켤 때마다 클러스터가 깨짐", "boot.sh + IP drift 복구 스크립트", "복구는 됨. 부팅마다 잠깐 끊김"],
    ["관측 부하", "관측 도구가 너무 자주 물으면 그 자체가 부하", "자주 바뀌는 건 5초, 덜 바뀌는 건 30초", "동작함"],
  ], MX, 1.85, CW, [1.6, 3.35, 3.85, 3.33], { pt: 14, rowH: 0.8, boldFirstCol: true, colColor: [null, null, null, G1] });
}

// ════════════════════════════════════════════════════════════
// #4 부족한 점
section("#4 아직 부족한 점");
{
  const s = slide("#4 아직 부족한 점 (1)", "백업·DR — 걸어는 뒀지만 복구는 증명 못 함");
  // RPO 타임라인
  const tx = MX + 0.3, tw = CW - 0.6, ty = 2.15;
  const x = h => tx + (h / 48) * tw;
  s.addShape(pres.shapes.LINE, { x: tx, y: ty, w: tw, h: 0, line: { color: INK, width: 1, endArrowType: "triangle" } });
  [0, 6, 12, 18, 24, 30, 36, 42].forEach(h => {
    s.addShape(pres.shapes.LINE, { x: x(h), y: ty - 0.06, w: 0, h: 0.12, line: { color: INK, width: 0.75 } });
    label(s, x(h) - 0.4, ty + 0.1, 0.8, 0.26, `${String(h % 24).padStart(2, "0")}시`, { pt: 10 });
  });
  [2, 26].forEach(h => {
    s.addShape(pres.shapes.OVAL, { x: x(h) - 0.08, y: ty - 0.08, w: 0.16, h: 0.16, fill: { color: INK }, line: { color: INK } });
    label(s, x(h) - 0.8, ty - 0.45, 1.6, 0.28, "etcd 스냅샷", { pt: 10, color: INK });
  });
  const fh = 23;
  s.addShape(pres.shapes.LINE, { x: x(fh), y: ty - 0.25, w: 0, h: 0.5, line: { color: ACC, width: 1.5 } });
  label(s, x(fh) - 1.0, ty - 0.55, 1.0, 0.26, "장애 (23시)", { pt: 10, color: ACC, align: "right" });
  path(s, [[x(2), ty + 0.55], [x(fh), ty + 0.55]], { color: ACC });
  seg(s, x(2), ty + 0.43, x(2), ty + 0.67, { color: ACC }, false);
  label(s, x(2), ty + 0.6, x(fh) - x(2), 0.28, "잃는 데이터 21시간 — 다음 스냅샷 직전이면 약 24시간", { pt: 11, color: ACC, bold: true });
  figCap(s, 18, "하루 1회(02시) etcd 스냅샷일 때의 RPO — 최악은 약 24시간", 3.1);
  tabCap(s, 6, "백업·DR 현황과 다음 할 일", 3.5);
  bt(s, [
    ["항목", "지금", "다음"],
    ["복원 훈련", "복원 명령은 설치 끝에 안내 문구로만 출력", "etcd 스냅샷으로 dev를 실제 복원하고 RTO 측정"],
    ["etcd 백업", "etcdctl 설치 단계 없음, 실패해도 경고만. master 자기 디스크에 저장", "etcdctl 설치, pki까지 백업, 호스트로 복사"],
    ["Velero", "저장소 MinIO가 없어 백업 불가. 매시간 대상 demo는 dev에 있음. 스케줄 적용이 실패해도 성공 처리(|| true)", "MinIO 배포, dev에도 Velero, 성공 여부 확인"],
    ["RTO / RPO", "목표 없음", "목표부터 정하고 지난주처럼 실측"],
  ], MX, 3.9, CW, [1.45, 6.0, 4.68], { pt: 13, rowH: 0.46, boldFirstCol: true });
}
{
  const s = slide("#4 아직 부족한 점 (2)", "네트워크·보안, 관제·배포 — 설정은 있는데 안 이어진 곳");
  tabCap(s, 7, "코드를 다시 읽으며 찾은 빈 곳", 1.45);
  bt(s, [
    ["분야", "지금", "다음"],
    ["네트워크", "httpbin Egress 누락 → DB·MQ·Keycloak 막힘", "Egress 정책 추가, 실제 호출로 확인"],
    ["네트워크", "L7 정책·NodePort가 STRICT mTLS와 충돌 가능", "실클러스터 실측, ingress gateway 검토"],
    ["시크릿", "예제가 평문 Secret → Git에 비밀번호. 컨트롤러는 platform, 시크릿은 dev", "dev에 컨트롤러, kubeseal로 암호화"],
    ["정책", "Gatekeeper 4개 중 3개는 경고만 (NodePort 금지도 경고)", "운영 규칙은 deny로 승격"],
    ["접속 정보", "clusters.json에 SSH 비밀번호 평문", "SSH 키 인증으로 교체"],
    ["관제", "platform Prometheus가 다른 클러스터를 수집 안 함", "federation 또는 remote_write 연결"],
    ["배포", "ArgoCD에 dev 클러스터 미등록 → GitOps 안 돎", "클러스터 등록 단계 추가"],
    ["알림", "Alertmanager 수신처가 webhook-logger뿐", "Slack 등 사람에게 가는 수신처"],
  ], MX, 1.85, CW, [1.45, 6.0, 4.68], { pt: 13, rowH: 0.5, boldFirstCol: true });
}
{
  const s = slide("#4 아직 부족한 점 (3)", "가용성·재현성, 그리고 문서");
  tabCap(s, 8, "가용성·재현성·문서", 1.45);
  bt(s, [
    ["분야", "지금", "다음"],
    ["가용성", "모든 클러스터가 master 1대 → prod도 control plane 단일 장애점", "prod부터 master 3대"],
    ["가용성", "파드 1개인 redis·postgres·rabbitmq·keycloak에 최소 1개 PDB → drain이 안 끝남", "replicas 2 이상 또는 maxUnavailable 1"],
    ["데이터", "postgres에 PVC 없음 → 재시작하면 데이터 소실, HPA로 늘리면 빈 DB가 여러 개", "HPA 제외, PVC 연결"],
    ["재현성", "Helm --version 없음, base 이미지 ubuntu:latest → 날짜마다 결과가 다름", "차트·이미지 버전 고정"],
    ["승격 흐름", "staging·prod는 쿼터만 있고 앱이 없음", "dev → staging → prod 승격부터"],
    ["문서", "포트폴리오 문서는 6클러스터·14VM, 실제 clusters.json은 4클러스터·10VM", "실제 구성 기준으로 통일"],
  ], MX, 1.85, CW, [1.45, 6.6, 4.08], { pt: 13, rowH: 0.62, boldFirstCol: true });
}

// ════════════════════════════════════════════════════════════
// #5 남은 질문
section("#5 남은 질문");
{
  const s = slide("#5 남은 질문", "다음 주까지 같이 고민해 볼 것");
  const qs = [
    ["멀티클러스터 관측", "platform 한 곳에 모으려면 federation과 remote_write 중 무엇이 맞나?"],
    ["prod 가용성", "Mac 한 대(16코어·128GB)에 이미 21C·68GB를 씀. prod master 3대는 현실적인가?"],
    ["L7 제어 위치", "Cilium L7 정책과 Istio mTLS를 같이 쓰면 L7 제어는 어느 쪽에서 해야 하나?"],
    ["복원 훈련", "RTO 목표는 얼마로 잡나? 지난주 DR 측정 방식을 그대로 쓸 수 있나?"],
  ];
  const gw = (CW - 0.5) / 2, gh = 1.75;
  qs.forEach(([h, q], i) => {
    const x = MX + (i % 2) * (gw + 0.5), y = 1.55 + Math.floor(i / 2) * (gh + 0.4);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: gw, h: gh, fill: { color: WHITE }, line: { color: INK, width: 0.75 } });
    s.addText(`Q${i + 1}`, { x: x + 0.25, y: y + 0.22, w: 0.8, h: 0.5, fontFace: SANS, fontSize: 24, bold: true, color: ACC, margin: 0, isTextBox: true, valign: "top" });
    heading(s, x + 1.1, y + 0.28, gw - 1.35, h, { pt: 16 });
    s.addText(q, { x: x + 1.1, y: y + 0.8, w: gw - 1.35, h: gh - 1.0, fontFace: SANS, fontSize: 15, color: INK, margin: 0, isTextBox: true, valign: "top" });
    fit(`S${nSlide} Q${i + 1}`, [{ text: q, pt: 15 }], gw - 1.35, gh - 1.0, 0);
  });
}

// ════════════════════════════════════════════════════════════
// 부록
section("부록");
{
  const s = slide("부록", "용어 한 줄 정리");
  const L = [
    ["용어", "한 줄 설명"],
    ["SSoT", "설정 원본은 한 곳에만 (clusters.json)"],
    ["멱등성", "여러 번 실행해도 결과가 같음"],
    ["CIDR", "IP 대역 표기. /16이면 약 6만 5천 개"],
    ["kubeadm", "K8s를 손으로 조립하는 공식 도구"],
    ["Static Pod", "kubelet이 파일만 보고 띄우는 파드"],
    ["SAN", "인증서의 접속 허용 주소 목록"],
    ["CNI", "파드 IP 부여·파드 간 통신 플러그인"],
    ["kube-proxy", "Service 주소를 파드로 바꾸는 규칙 관리자"],
    ["eBPF", "커널 안에서 작은 프로그램을 돌리는 기술"],
    ["conntrack", "이미 열린 연결을 기억하는 표"],
    ["Ingress / Egress", "들어오는 연결 / 나가는 연결 (정책 방향)"],
  ];
  const R = [
    ["용어", "한 줄 설명"],
    ["NodePort", "모든 노드의 30000번대 포트로 외부 노출"],
    ["Envoy", "Istio가 사이드카로 붙이는 프록시"],
    ["mTLS", "클라이언트도 인증서로 자기를 증명"],
    ["outlierDetection", "에러 내는 파드를 잠시 빼는 Istio 설정"],
    ["HPA / PDB", "파드 수 자동 조절 / drain 때 동시 중단 제한"],
    ["PVC", "파드가 쓰는 영구 볼륨 요청. 없으면 재시작 시 데이터 소실"],
    ["Gatekeeper", "배포 시점에 규칙 검사 (예: 라벨 필수)"],
    ["Sealed Secrets", "암호화한 Secret만 Git에 올리는 도구"],
    ["CrashLoopBackOff", "파드가 죽고 재시작하기를 반복하는 상태"],
    ["RPO / RTO", "잃어도 되는 데이터 시간 / 복구까지 걸리는 시간"],
  ];
  const tw = (CW - 0.5) / 2;
  tabCap(s, 9, "용어", 1.45);
  bt(s, L, MX, 1.85, tw, [1.9, tw - 1.9], { pt: 13, rowH: 0.39, boldFirstCol: true });
  bt(s, R, MX + tw + 0.5, 1.85, tw, [2.0, tw - 2.0], { pt: 13, rowH: 0.39, boldFirstCol: true });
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
