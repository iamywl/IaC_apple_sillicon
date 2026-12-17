// [Claude 작성] Tart 멀티클러스터 K8s 플랫폼 — 프로젝트 소개 덱
// 도해 중심 + 개조식 슬라이드 생성기 (pptxgenjs, Google Slides 호환)
//
// 실행: npm install pptxgenjs jszip && node build_intro_deck.js [출력파일.pptx]
// 원칙: 장표 하나에 도해 1개(버블 인덱스 포함) → 다음 장표에서 같은 번호로 탭 들여쓰기 개조식 설명. 글꼴 Arial.
//       모든 도형은 편집 가능한 기본 도형, 직선(가로·세로) 화살표만, 그라데이션·그림자 없음,
//       색은 회색조 + 강조색 1개(ACC), 그림은 아래 "그림 N." 캡션, 표는 위 "표 N." 캡션.
// 근거 자료: ../README.md, ../EDU/infra-study-tart-k8s.md (코드와 대조한 사실만 사용)
// 도우미 함수는 ../EDU/claude/build_deck.js와 같음

const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "[Claude 작성] Tart 멀티클러스터 K8s 플랫폼 — 프로젝트 소개";
pres.subject = "Apple Silicon Mac 한 대 위의 Kubernetes 멀티클러스터 플랫폼 소개";
pres.author = "Claude (Anthropic)";

const SANS = "Arial";
const SERIF = "Arial"; // 사용자 지정: 전체 Arial (한글은 각 환경의 기본 한글 글꼴로 대체 표시됨)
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
    s.addText(name, { x: x + 0.27, y: y + 0.06, w: w - 0.39, h: 0.3, fontFace: SANS, fontSize: o.pt || 11, bold: true, color: o.color || G1, margin: 0, isTextBox: true, valign: "top" });
    fit(`S${nSlide} 그룹 "${name.slice(0, 12)}"`, [{ text: name, pt: o.pt || 11 }], w - 0.39, 0.32, 0);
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



// ── 버블 인덱스 · 설명 장표 ──
// 버블: 그림 위 요소에 다는 번호 원. (cx, cy)는 원의 중심
function bubble(s, cx, cy, n, o = {}) {
  const d = o.d || 0.36;
  s.addText(String(n), {
    shape: pres.shapes.OVAL, x: cx - d / 2, y: cy - d / 2, w: d, h: d,
    fill: { color: o.fill || INK }, line: { color: o.fill || INK, width: 0.75 },
    fontFace: SANS, fontSize: o.pt || 12, bold: true, color: WHITE, align: "center", valign: "middle", margin: 0,
  });
}
// 설명 장표: 그림 장표 바로 뒤에 둠. items = [{ h: "제목", d: ["설명", "- 한 단계 더 들여쓴 설명"] }]
// 번호는 items 순서 = 그림의 버블 번호. 각 항목은 버블 → 굵은 제목 → 탭(들여쓰기)한 개조식 설명
function explainSlide(kicker, figNo, title, items, o = {}) {
  const s = slide(kicker, title);
  label(s, MX, 1.3, CW, 0.3, `그림 ${figNo}의 번호 순서대로 설명함`, { pt: 12, color: G2, align: "left" });
  const pt = o.pt || 14, hpt = pt + 2;
  const top = 1.8, gapItem = o.gap ?? 0.16;
  const twoCol = o.cols === 2;
  const colW = twoCol ? (CW - 0.5) / 2 : CW;
  const textX = 0.55; // 버블 오른쪽 글 시작 (상대)
  const heights = items.map(it => {
    let h = (linesFor(it.h, colW - textX, hpt) * hpt * 1.25) / 72 + 0.04;
    for (const d of it.d || []) {
      const lvl = d.startsWith("- ") ? 2 : 1;
      h += (linesFor(d.replace(/^- /, ""), colW - textX - 0.3 * lvl - 0.1, pt) * pt * 1.25 + 3) / 72;
    }
    return h;
  });
  const per = twoCol ? Math.ceil(items.length / 2) : items.length;
  let col = 0, y = top;
  items.forEach((it, i) => {
    if (twoCol && i === per) { col = 1; y = top; }
    const x = MX + col * (colW + 0.5);
    bubble(s, x + 0.18, y + 0.17, i + 1);
    s.addText(it.h, { x: x + textX, y, w: colW - textX, h: 0.36, fontFace: SANS, fontSize: hpt, bold: true, color: INK, margin: 0, valign: "top", isTextBox: true });
    const hh = (linesFor(it.h, colW - textX, hpt) * hpt * 1.25) / 72 + 0.04;
    if (it.d && it.d.length) {
      const runs = it.d.map((d, j) => {
        const sub = d.startsWith("- ");
        return {
          text: sub ? d.slice(2) : d,
          options: {
            bullet: sub ? { characterCode: "00B7", indent: 14 } : { characterCode: "2013", indent: 14 },
            indentLevel: sub ? 2 : 1, fontSize: sub ? pt - 1 : pt, color: sub ? G1 : INK,
            paraSpaceAfter: 3, breakLine: j < it.d.length - 1,
          },
        };
      });
      s.addText(runs, { x: x + textX - 0.3, y: y + hh, w: colW - textX + 0.3, h: heights[i] - hh + 0.02, fontFace: SANS, valign: "top", margin: 0, isTextBox: true });
    }
    y += heights[i] + gapItem;
    if (y > BOTTOM + 0.02) warnings.push(`S${nSlide} 설명: 항목 ${i + 1}에서 하단 초과 (${y.toFixed(2)}in)`);
  });
  return s;
}

// ════════════════════════════════════════════════════════════
// 규칙: 그림 장표(도해 1개 + 버블 + 캡션) → 바로 다음 설명 장표(같은 번호로 탭 들여쓰기 개조식)
const FIGY = 6.35; // 그림 캡션 높이

section("표지");
{
  const s = pres.addSlide({ masterName: "COVER", sectionTitle: curSection });
  nSlide++;
  s.addText("PROJECT INTRODUCTION", { x: MX, y: 1.45, w: 7, h: 0.4, fontFace: SANS, fontSize: 16, bold: true, color: G1, margin: 0, isTextBox: true });
  s.addText([
    { text: "[Claude 작성]", options: { color: ACC, fontSize: 24, breakLine: true } },
    { text: "Tart 멀티클러스터 K8s 플랫폼 소개", options: {} },
  ], { placeholder: "title", align: "left" });
  s.addText("Mac 한 대에 멀티클러스터를 코드로 세우고 부하를 걸어 관찰함", { x: MX, y: 4.05, w: 7.6, h: 0.4, fontFace: SANS, fontSize: 17, color: G1, margin: 0, isTextBox: true });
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
const K1 = "01 왜 만들었나";
{
  const s = slide(K1, "작은 레포 여러 개 대신, 플랫폼 하나로 증명함");
  const sy = 1.75, sh = 0.85;
  node(s, MX, sy, CW, sh, "무대 — 트래픽이 흐르는 서비스\n웹 · API · 캐시 · DB · MQ", { head: true, pt: 15, fill: G4, line: G2, dash: true });
  const gap = 0.3, bw = (CW - 4 * gap) / 5, ry = 3.25, rh = 1.25;
  [["인프라", "IaC · K8s"], ["미들웨어", "Redis · Postgres · MQ"], ["보안", "제로 트러스트 · mTLS"], ["관측", "메트릭 · 로그 · 플로우"], ["SRE", "부하 · 장애 · 복구"]].forEach(([h, d], i) => {
    const x = MX + i * (bw + gap);
    arrow(s, x + bw / 2, sy + sh, x + bw / 2, ry);
    node(s, x, ry, bw, rh, `${h}\n${d}`, { head: true, pt: 14 });
    arrow(s, x + bw / 2, ry + rh, x + bw / 2, 5.15);
  });
  node(s, MX, 5.15, CW, 0.75, "포트폴리오 — README · 발표 덱 · 교육자료", { pt: 15, bold: true });
  bubble(s, MX, sy, 1); bubble(s, MX, ry, 2); bubble(s, MX, 5.15, 3);
  legend(s, W - MX - 3.0, 1.3, [{ kind: "box", fill: G4, dash: true, text: "아직 없음" }], 3.0);
  figCap(s, 1, "서비스는 무대이고, 증명할 주인공은 그 아래 다섯 역량임", FIGY);
}
explainSlide(K1, 1, "그림 1 설명 — 무대와 주인공", [
  { h: "무대 — 트래픽이 흐르는 서비스", d: ["웹 · API · 캐시 · DB · MQ가 한 요청 흐름으로 이어지는 서비스", "- 지금은 데모 앱만 따로 떠 있어 흐름으로 묶이지 않음 (점선)"] },
  { h: "주인공 — 증명할 다섯 역량", d: ["인프라 · 미들웨어 · 보안 · 관측 · SRE", "- 지원 직무: 관측 · DevOps · DevSecOps · SRE · 미들웨어", "직무마다 작은 레포를 따로 만들면 서로 이어지지 않아 운영 경험을 보여 주기 어려움"] },
  { h: "포트폴리오 — 수치와 도해로 남김", d: ["구축 → 운영 → 장애 복구를 한 플랫폼에서 실측해 담는 것이 목표임", "- 지금은 구축 · 부하 관찰까지, 장애 · 복구 실측은 다음 단계 (그림 11)", "- README · 발표 덱 · 교육자료"] },
]);

// ════════════════════════════════════════════════════════════
section("02 무엇을 만들었나");
const K2 = "02 무엇을 만들었나";
{
  const s = slide(K2, "관제와 워크로드를 클러스터 단위로 나눔");
  const hy = 1.5, hh = 4.55;
  group(s, MX, hy, CW, hh, "macOS 호스트 — Tart (Virtualization.framework)");
  const gy = 2.05, gh = 2.85, gap = 0.25;
  const cols = [
    ["platform · VM 3대", 3.55, [["관측", "Prometheus · Grafana · Loki"], ["CI/CD", "Jenkins · ArgoCD · Harbor"], ["보관", "Sealed Secrets · Velero"]]],
    ["dev · VM 2대", 3.55, [["데모 앱 · 미들웨어", "nginx · httpbin · redis 등"], ["보안 · 메시", "Istio · Cilium 정책"], ["가용성", "HPA · PDB · Gatekeeper"]]],
    ["staging · VM 2대", 2.0, [["metrics-server", "쿼터 · 앱 없음"]]],
    ["prod · VM 3대", 2.0, [["워커 2대", "쿼터 · 앱 없음"]]],
  ];
  let x = MX + 0.25;
  const gxs = [];
  cols.forEach(([name, w, items]) => {
    group(s, x, gy, w, gh, name, { pt: 12 });
    items.forEach(([h, d], j) => node(s, x + 0.15, gy + 0.5 + j * 0.78, w - 0.3, 0.66, `${h}\n${d}`, { head: true, pt: 12 }));
    gxs.push(x); x += w + gap;
  });
  node(s, MX + 0.25, 5.2, 5.2, 0.55, "SRE 대시보드 (호스트) — SSH · kubectl로 4개 클러스터 수집", { pt: 12 });
  bubble(s, MX, hy, 1); bubble(s, gxs[0], gy, 2); bubble(s, gxs[1], gy, 3); bubble(s, gxs[2], gy, 4); bubble(s, MX + 0.25, 5.2, 5);
  figCap(s, 2, "전체 구성 — 관제(platform)와 워크로드(dev · staging · prod)를 클러스터로 분리", FIGY);
}
explainSlide(K2, 2, "그림 2 설명 — 클러스터 4개의 역할", [
  { h: "호스트", d: ["Apple Silicon Mac 1대 (M4 Max · 16코어 · 128GB)", "VM 10대 · vCPU 21 · RAM 약 68GB", "- vCPU를 물리 코어보다 많이 배정함(오버커밋)", "Pod · Service 대역은 클러스터마다 겹치지 않게 나눔"] },
  { h: "platform — 관제", d: ["관측 · CI/CD · 보관 도구를 모아 둠", "- 워크로드가 죽어도 관측 · 배포는 살아 있게 하려는 설계", "아직 미연결: Prometheus는 platform만 수집, ArgoCD엔 dev 미등록"] },
  { h: "dev — 실험", d: ["데모 앱 · 미들웨어 위에 정책 · 메시 · 스케일링을 모두 얹음"] },
  { h: "staging · prod", d: ["staging은 metrics-server + 쿼터, prod는 쿼터만 있고 둘 다 앱이 없음", "- dev → staging → prod 승격 흐름은 아직 없음"] },
  { h: "SRE 대시보드", d: ["호스트에서 돌며 4개 클러스터를 직접 수집 (그림 7)"] },
], { cols: 2 });

{
  const s = slide(K2, "명령 하나로 세우는 17단계");
  const steps = [
    ["01", "VM 복제·기동\nIP 확보", "호스트"], ["02~04", "swap · 커널\ncontainerd", "모든 노드"],
    ["05", "kubeadm\ninit · join", "클러스터별"], ["06", "Cilium\n+ Hubble", "전체"],
    ["07~09", "관측 · CI/CD\n알림", "platform"], ["10~12", "정책 · HPA\nIstio", "dev"],
    ["13~17", "시크릿 · 정책\n백업 · 쿼터", "전체"],
  ];
  const gap = 0.3, bw = (CW - 6 * gap) / 7, y = 2.6, bh = 1.5;
  const bx = [];
  steps.forEach(([n, t, where], i) => {
    const x = MX + i * (bw + gap);
    bx.push(x);
    node(s, x, y, bw, bh, `${n}\n${t}`, { head: true, pt: 13, fill: i === 0 ? G4 : WHITE });
    label(s, x, y + bh + 0.1, bw, 0.28, where, { pt: 11, color: G2 });
    if (i < 6) arrow(s, x + bw, y + bh / 2, x + bw + gap, y + bh / 2);
  });
  [0, 1, 2, 4, 5, 6].forEach((k, i) => bubble(s, bx[k], y, i + 1));
  legend(s, MX, 4.9, [
    { kind: "box", fill: G4, text: "Mac 호스트에서 실행" },
    { kind: "box", fill: WHITE, text: "VM 안에서 SSH로 실행" },
  ], 4.0);
  figCap(s, 3, "install.sh 설치 순서 (상자 아래는 적용 대상)", FIGY);
}
explainSlide(K2, 3, "그림 3 설명 — 단계별로 하는 일", [
  { h: "01 VM 준비", d: ["tart clone으로 10대 복제 · 자원 설정 → 기동", "- tart ip를 3초 간격 최대 60번 물어 IP 확보"] },
  { h: "02~04 노드 준비", d: ["swap off, 커널 모듈 · sysctl, containerd", "kubeadm · kubelet · kubectl v1.31", "- 골든 이미지로 미리 구워 설치 시간 단축"] },
  { h: "05~06 클러스터", d: ["kubeadm init(kube-proxy 생략) → join", "모든 클러스터에 Cilium + Hubble"] },
  { h: "07~09 platform", d: ["Prometheus · Grafana · Loki", "Jenkins · ArgoCD, 알림 규칙 8개"] },
  { h: "10~12 dev", d: ["기본 차단 + 허용 정책 10개", "HPA 5개 · PDB 6개, Istio"] },
  { h: "13~17 마무리", d: ["시크릿 · RBAC · Gatekeeper, 백업, 쿼터, Harbor", "- Terraform은 01~08 · 11 · 12만 다룸 (09 · 10 · 13~17은 install.sh에만)"] },
], { cols: 2 });

{
  const s = slide(K2, "재부팅해도 다시 붙는 클러스터");
  const y = 3.2, bh = 0.85;
  node(s, MX, y, 1.9, bh, "Mac 재부팅", { pt: 13, fill: G4, line: G2 });
  node(s, 3.0, y, 2.1, bh, "DHCP가\n새 IP 할당", { pt: 13, head: true });
  node(s, 5.6, y, 1.9, bh, "boot.sh\n2.5단계", { pt: 13, head: true });
  arrow(s, MX + 1.9, y + bh / 2, 3.0, y + bh / 2);
  arrow(s, 5.1, y + bh / 2, 5.6, y + bh / 2);
  const fx = 8.1, fw = 2.75, fh = 0.55, fg = 0.16, NF = 5, fy0 = y + bh / 2 - (NF * fh + (NF - 1) * fg) / 2;
  const bus = 7.8;
  seg(s, 7.5, y + bh / 2, bus, y + bh / 2, {}, false);
  seg(s, bus, fy0 + fh / 2, bus, fy0 + (NF - 1) * (fh + fg) + fh / 2, {}, false);
  ["인증서 SAN 재발급", "정적 Pod 재기동", "worker kubelet.conf", "Cilium API 주소", "Cilium · CoreDNS 재시작"].forEach((t, i) => {
    const yy = fy0 + i * (fh + fg);
    arrow(s, bus, yy + fh / 2, fx, yy + fh / 2);
    node(s, fx, yy, fw, fh, t, { pt: 12, fill: i === 1 || i === 2 || i === 4 ? G4 : WHITE });
    seg(s, fx + fw, yy + fh / 2, fx + fw + 0.3, yy + fh / 2, {}, false);
  });
  const ox = fx + fw + 0.3;
  seg(s, ox, fy0 + fh / 2, ox, fy0 + (NF - 1) * (fh + fg) + fh / 2, {}, false);
  node(s, ox + 0.3, y, W - MX - ox - 0.3, bh, "클러스터\n정상", { pt: 13, head: true });
  arrow(s, ox, y + bh / 2, ox + 0.3, y + bh / 2);
  bubble(s, 3.0, y, 1); bubble(s, 5.6, y, 2); bubble(s, fx, fy0, 3); bubble(s, ox + 0.3, y, 4);
  legend(s, MX, 5.55, [
    { kind: "box", fill: WHITE, text: "이상할 때만 고침" },
    { kind: "box", fill: G4, text: "부팅마다 무조건 재시작" },
  ], 4.0);
  figCap(s, 4, "IP drift 복구 — 바뀐 IP를 네 군데에 반영하고 CNI · DNS를 재시작함 (scripts/fix-cluster-ip-drift.sh)", FIGY);
}
explainSlide(K2, 4, "그림 4 설명 — IP drift 복구", [
  { h: "원인 — 재부팅하면 IP가 바뀜", d: ["Mac을 재부팅하면 DHCP가 VM에 새 IP를 줌", "- 인증서 · 정적 Pod · kubelet · CNI가 옛 IP를 들고 있어 동시에 깨짐"] },
  { h: "boot.sh 2.5단계", d: ["fix-cluster-ip-drift.sh가 바뀐 IP를 찾아 네 곳에 반영", "- 처음엔 apiserver 주소만 고쳐서 나머지가 깨졌음 → 결합 지점 네 곳을 찾아 자동화"] },
  { h: "네 곳 반영 + 재시작", d: ["인증서 SAN · Cilium 주소: 검사해서 이상할 때만 고침", "정적 Pod · kubelet · Cilium/CoreDNS: 부팅마다 재시작", "- 그래서 부팅마다 control plane과 CNI가 잠깐 끊김"] },
  { h: "결과", d: ["여러 번 돌려도 같은 상태로 수렴함", "- 재부팅마다 클러스터를 새로 까는 일이 없어짐"] },
]);

// ════════════════════════════════════════════════════════════
section("03 어떻게 지키나");
const K3 = "03 어떻게 지키나";
{
  const s = slide(K3, "dev 클러스터 안의 요청 흐름");
  const bh = 0.75;
  const X0 = MX + 0.3, w0 = 1.6, X1 = 3.4, w1 = 1.8, X2 = 6.2, w2 = 2.4, X3 = 9.6, w3 = 1.8;
  const r1 = 2.35, r2 = 3.75, r3 = 5.25;
  const ey = (r1 + r3) / 2 - bh / 2;
  node(s, X0, ey, w0, bh, "사용자 · k6", { pt: 13, bold: true, fill: G4, line: G2 });
  node(s, X1, r1 - bh / 2, w1, bh, "nginx", { pt: 13, bold: true });
  node(s, X1, r2 - bh / 2, w1, bh, "redis", { pt: 13, bold: true });
  node(s, X1, r3 - bh / 2, w1, bh, "keycloak", { pt: 13, bold: true });
  node(s, X2, r1 - bh / 2, w2, bh, "httpbin\nv1 80% · v2 20%", { pt: 12, head: true });
  node(s, X2, r3 - bh / 2, w2, bh, "postgres", { pt: 13, bold: true });
  node(s, X3, r1 - bh / 2, w3, bh, "rabbitmq", { pt: 13, bold: true });
  const ex = X0 + w0 / 2;
  path(s, [[ex, ey], [ex, r1], [X1, r1]]);
  label(s, ex + 0.1, r1 - 0.34, X1 - ex - 0.15, 0.28, "NodePort 30080", { pt: 10, align: "left" });
  path(s, [[ex, ey + bh], [ex, r3], [X1, r3]]);
  label(s, ex + 0.1, r3 + 0.06, X1 - ex - 0.15, 0.28, "NodePort 30880", { pt: 10, align: "left" });
  arrow(s, X1 + w1, r1, X2, r1);
  label(s, X1 + w1, r1 - 0.34, X2 - X1 - w1, 0.28, "GET만 (L7)", { pt: 10 });
  arrow(s, X1 + w1 / 2, r1 + bh / 2, X1 + w1 / 2, r2 - bh / 2);
  label(s, X1 + w1 / 2 + 0.1, r1 + bh / 2 + 0.05, 0.8, 0.26, "6379", { pt: 10, align: "left" });
  arrow(s, X1 + w1, r3, X2, r3);
  label(s, X1 + w1, r3 + 0.06, X2 - X1 - w1, 0.28, "5432", { pt: 10 });
  const dash = { color: ACC, dash: true };
  arrow(s, X2 + w2, r1, X3, r1, dash);
  arrow(s, X2 + w2 / 2 + 0.6, r1 + bh / 2, X2 + w2 / 2 + 0.6, r3 - bh / 2, dash);
  path(s, [[X2, r1 + 0.22], [X2 - 0.4, r1 + 0.22], [X2 - 0.4, r3 - 0.2], [X1 + w1, r3 - 0.2]], dash);
  bubble(s, X0, ey, 1); bubble(s, X2, r1 - bh / 2, 2); bubble(s, X1, r2 - bh / 2, 3); bubble(s, X1, r3 - bh / 2, 4); bubble(s, X3, r1 - bh / 2, 5);
  legend(s, W - MX - 2.6, 3.3, [
    { kind: "solid", text: "열린 길" },
    { kind: "dash", color: ACC, text: "의도했지만 막힌 길" },
  ], 2.6);
  figCap(s, 5, "dev 요청 경로 (CiliumNetworkPolicy 기준, 기본 차단 + 허용 10개 · Istio용 1개 별도)", FIGY);
}
explainSlide(K3, 5, "그림 5 설명 — 열린 길과 막힌 길", [
  { h: "진입 — NodePort", d: ["nginx는 30080, keycloak은 30880으로 들어옴", "- istio-ingressgateway는 설치돼 있으나 데모 진입은 이를 우회함"] },
  { h: "nginx → httpbin", d: ["L7 정책으로 GET만 허용", "httpbin은 v1 80% · v2 20% 카나리"] },
  { h: "nginx → redis", d: ["6379 포트만 허용"] },
  { h: "keycloak → postgres", d: ["5432 포트 허용", "- Keycloak 장애 때 빠져 있던 Egress를 추가한 길"] },
  { h: "막힌 길 (빨간 점선)", d: ["httpbin → rabbitmq(5672) · postgres(5432) · keycloak(8080)", "- 받는 쪽은 Ingress를 열었지만 httpbin 쪽 Egress가 없어 기본 차단에 걸림", "기본 차단 정책은 DNS(53번) Egress만 열어 둠"] },
], { cols: 2 });

{
  const s = slide(K3, "요청 하나가 통과하는 보안 · 메시 · 스케일링");
  const gap = 0.3, n = 6, bw = (CW - (n - 1) * gap) / n, ay = 2.35, ah = 1.15;
  label(s, MX, 1.85, 3, 0.3, "요청 시점", { pt: 12, bold: true, align: "left" });
  const A = [["요청", "NodePort"], ["Cilium 정책", "허용 목록 · L7"], ["Istio 사이드카", "STRICT mTLS"], ["VirtualService", "80/20 · x-canary"], ["DestinationRule", "이상치 격리"], ["파드", "HPA · PDB"]];
  const ax = i => MX + i * (bw + gap);
  A.forEach(([h, d], i) => {
    node(s, ax(i), ay, bw, ah, `${h}\n${d}`, { head: true, pt: 13, fill: i === 0 ? G4 : WHITE, line: i === 0 ? G2 : INK });
    if (i < n - 1) arrow(s, ax(i) + bw, ay + ah / 2, ax(i + 1), ay + ah / 2);
  });
  // 확인 필요 영역: Cilium L7 + mTLS
  s.addShape(pres.shapes.RECTANGLE, { x: ax(1) - 0.12, y: ay - 0.15, w: 2 * bw + gap + 0.24, h: ah + 0.3, fill: { color: WHITE, transparency: 100 }, line: { color: ACC, width: 1, dashType: "dash" } });
  label(s, ax(1) - 0.12, ay + ah + 0.2, 2 * bw + gap + 0.24, 0.28, "실제 클러스터에서 확인 필요", { pt: 11, color: ACC });
  const by = 4.55, bh = 0.95;
  label(s, MX, by - 0.5, 3, 0.3, "배포 시점", { pt: 12, bold: true, align: "left" });
  const B = [["kubectl apply", "매니페스트"], ["Gatekeeper", "제약 4개"], ["허용 · 경고 · 차단", "차단 1 · 경고 3"]];
  B.forEach(([h, d], i) => {
    node(s, ax(i), by, bw, bh, `${h}\n${d}`, { head: true, pt: 13, fill: i === 0 ? G4 : WHITE, line: i === 0 ? G2 : INK });
    if (i < 2) arrow(s, ax(i) + bw, by + bh / 2, ax(i + 1), by + bh / 2);
  });
  bubble(s, ax(1), ay, 1); bubble(s, ax(2), ay, 2); bubble(s, ax(3), ay, 3); bubble(s, ax(4), ay, 4); bubble(s, ax(5), ay, 5);
  bubble(s, ax(1), by, 6); bubble(s, ax(1) - 0.12, ay + ah + 0.15, 7, { fill: ACC });
  figCap(s, 6, "dev 클러스터의 보안 · 메시 · 스케일링 겹 (manifests/network-policies · istio · hpa · gatekeeper)", FIGY);
}
explainSlide(K3, 6, "그림 6 설명 — 겹마다 설정값", [
  { h: "Cilium 정책", d: ["전부 차단 후 경로마다 파일 하나씩 허용 (10개, Istio용 1개 별도)", "- nginx → httpbin은 GET만 허용"] },
  { h: "Istio 사이드카", d: ["사이드카끼리 STRICT mTLS", "- keycloak · postgres는 사이드카 제외"] },
  { h: "VirtualService — 카나리", d: ["httpbin v1 80% / v2 20%", "x-canary: true 헤더면 v2 고정"] },
  { h: "DestinationRule — 격리", d: ["5xx 3번 연속이면 30초부터 격리 (최대 50%)", "연결 최대 100개"] },
  { h: "파드 — HPA · PDB", d: ["CPU 50%, 확장 30초 · 축소 120초 안정화", "PDB: nginx 최소 2개, 나머지 1개", "- 파드 1개에 최소 1개면 drain이 안 끝남"] },
  { h: "Gatekeeper — 배포 시점", d: ["제약 4개 중 차단 1개, 경고 3개", "- NodePort 금지도 경고라 데모 앱이 통과함"] },
  { h: "확인 필요 (빨간 점선)", d: ["NodePort 평문 + STRICT mTLS → 거부될 수 있음", "Cilium L7 + mTLS → HTTP를 못 읽을 수 있음"] },
], { cols: 2, pt: 14, gap: 0.12 });

// ════════════════════════════════════════════════════════════
section("04 어떻게 보고 배포하나");
const K4 = "04 어떻게 보고 배포하나";
{
  const s = slide(K4, "관측 — 수집과 조회를 나눈 SRE 대시보드");
  const y1 = 2.3, y2 = 3.85, bh = 0.95;
  node(s, MX, y1, 1.9, bh, "VM 10대", { pt: 13, fill: G4, line: G2 });
  node(s, MX, y2, 1.9, bh, "클러스터 4개", { pt: 13, fill: G4, line: G2 });
  node(s, 3.45, y1, 2.3, bh, "노드 루프\n5초", { head: true, pt: 13 });
  node(s, 3.45, y2, 2.3, bh, "스케일링 5초\n트래픽 10초 · 서비스 30초", { pt: 12 });
  arrow(s, MX + 1.9, y1 + bh / 2, 3.45, y1 + bh / 2);
  label(s, MX + 1.9, y1 + 0.1, 0.95, 0.26, "SSH", { pt: 11 });
  arrow(s, MX + 1.9, y2 + bh / 2, 3.45, y2 + bh / 2);
  label(s, MX + 1.9, y2 + 0.1, 0.95, 0.26, "kubectl", { pt: 11 });
  const cx = 6.55, cyy = (y1 + y2 + bh) / 2 - bh / 2;
  node(s, cx, cyy, 1.9, bh, "메모리 캐시", { pt: 13, bold: true, fill: G4 });
  const mx = 6.15;
  path(s, [[5.75, y1 + bh / 2], [mx, y1 + bh / 2], [mx, cyy + bh / 2], [cx, cyy + bh / 2]]);
  path(s, [[5.75, y2 + bh / 2], [mx, y2 + bh / 2], [mx, cyy + bh / 2]], { noHead: true });
  node(s, 8.95, cyy, 1.7, bh, "REST API\n11개", { head: true, pt: 13 });
  node(s, 11.1, cyy, W - MX - 11.1, bh, "React\n6페이지", { head: true, pt: 13 });
  arrow(s, cx + 1.9, cyy + bh / 2, 8.95, cyy + bh / 2);
  arrow(s, 10.65, cyy + bh / 2, 11.1, cyy + bh / 2);
  bubble(s, 3.45, y1, 1); bubble(s, 3.45, y2, 2); bubble(s, cx, cyy, 3); bubble(s, 8.95, cyy, 4); bubble(s, 11.1, cyy, 5);
  figCap(s, 7, "대시보드 구조 — 수집 루프는 캐시에 쓰고, 요청은 캐시만 읽음 (dashboard/server/collector.ts)", FIGY);
}
explainSlide(K4, 7, "그림 7 설명 — 대시보드가 빠르고 덜 깨지는 이유", [
  { h: "노드 루프 (SSH)", d: ["VM 10대를 5초마다 SSH로 수집", "Promise.allSettled로 VM 하나가 실패해도 나머지 결과는 살림", "- SSH 타임아웃(8초)이 주기(5초)보다 길어 느릴 땐 수집이 겹칠 수 있음"] },
  { h: "클러스터 루프 (kubectl)", d: ["스케일링 5초 · 트래픽 10초 · 서비스 30초", "- 트래픽은 Cilium 파드 1개의 최근 200건 샘플"] },
  { h: "메모리 캐시", d: ["수집과 조회를 분리함", "- 예전엔 화면을 열 때마다 VM 10대에 SSH로 물어 느리고, 하나만 죽어도 전체가 실패함"] },
  { h: "REST API 11개", d: ["캐시를 읽어 바로 응답"] },
  { h: "React 6페이지", d: ["Overview · Cluster · Testing · Traffic · Scaling · Analysis", "Testing에서 k6 · stress-ng 프리셋 16개 실행 → p95/p99 · RPS · 에러율"] },
], { cols: 2 });

{
  const s = slide(K4, "배포 — Jenkins가 검사하고 ArgoCD가 반영하는 설계");
  const gy = 1.75, jx = 2.2, jw = W - MX - jx, jh = 1.35;
  node(s, MX, gy + 0.35, 1.2, 0.9, "Git", { pt: 14, bold: true, fill: G4, line: G2 });
  group(s, jx, gy, jw, jh, "Jenkins 7단계 파이프라인 (manifests/jenkins/demo-pipeline.yaml)");
  const st = ["Validate", "Security", "Deploy", "Rollout", "Health", "Integration", "Smoke"];
  const sg = 0.1, sw = (jw - 0.3 - 6 * sg) / 7, sy = gy + 0.5, sh = 0.6;
  const sx = i => jx + 0.15 + i * (sw + sg);
  st.forEach((t, i) => node(s, sx(i), sy, sw, sh, t, { pt: 11, fill: i === 2 ? G4 : WHITE }));
  arrow(s, MX + 1.2, gy + 0.8, jx, gy + 0.8);
  const ay = 3.75, ah = 0.85, aw = 2.6, ax = sx(2) + sw / 2 - aw / 2;
  arrow(s, sx(2) + sw / 2, sy + sh, sx(2) + sw / 2, ay);
  label(s, sx(2) + sw / 2 + 0.08, ay - 0.45, 2.0, 0.28, "argocd app sync", { pt: 10, align: "left" });
  node(s, ax, ay, aw, ah, "ArgoCD\nGit 기준으로 동기화", { head: true, pt: 12 });
  const dx = sx(4), dw = sx(6) + sw - dx;
  node(s, dx, ay, dw, ah, "dev 클러스터\n데모 앱 6개", { head: true, pt: 12 });
  arrow(s, ax + aw, ay + ah / 2, dx, ay + ah / 2, { color: ACC, dash: true });
  label(s, ax + aw, ay + ah + 0.06, dx - ax - aw + 1.6, 0.28, "dev 미등록 → 실제 반영 안 됨", { pt: 10, color: ACC, align: "left" });
  arrow(s, sx(4) + sw / 2, sy + sh, sx(4) + sw / 2, ay, { dash: true });
  label(s, sx(4) + sw / 2 + 0.08, ay - 0.45, 3.6, 0.28, "롤아웃 · 헬스 · 통합 · 스모크 확인", { pt: 10, align: "left" });
  node(s, MX, ay, 3.0, ah, "Harbor\n레지스트리 + Trivy", { head: true, pt: 12, dash: true });
  legend(s, MX, 5.15, [{ kind: "dash", text: "확인 요청" }, { kind: "dash", color: ACC, text: "설계만 있고 막힘" }, { kind: "box", dash: true, text: "파이프라인과 미연결" }], 3.6);
  bubble(s, sx(0), sy, 1); bubble(s, sx(2), sy, 2); bubble(s, ax, ay, 3); bubble(s, sx(3), sy, 4); bubble(s, MX, ay, 5);
  figCap(s, 8, "배포 흐름 — 검사 · 확인은 Jenkins, 반영은 ArgoCD가 맡는 설계", FIGY);
}
explainSlide(K4, 8, "그림 8 설명 — 파이프라인의 실제 동작", [
  { h: "Validate · Security", d: ["매니페스트 dry-run 검사 — 실패하면 중단(exit 1)", "하드코딩 시크릿 · limits 누락 · :latest 태그를 grep으로 점검", "- 이 보안 점검은 경고만 하고 막지 않음"] },
  { h: "Deploy", d: ["argocd app sync로 ArgoCD에 동기화를 요청함"] },
  { h: "ArgoCD → dev (막힘)", d: ["Application 목적지는 dev-cluster", "- 이 클러스터를 ArgoCD에 등록하는 단계가 없어 실제 반영이 안 됨", "- Application · 파이프라인을 적용하는 설치 단계도 없고, sync 실패는 || echo로 넘어감"] },
  { h: "확인 4단계", d: ["Rollout 대기 → Health → Integration → Smoke", "- 데모 앱 6개의 연결을 차례로 검증"] },
  { h: "Harbor", d: ["프라이빗 레지스트리 + Trivy 취약점 스캔", "- 이미지 빌드 · 푸시 단계가 없어 파이프라인과 연결되지 않음"] },
], { cols: 2 });

// ════════════════════════════════════════════════════════════
section("05 무엇을 겪었나");
const K5 = "05 무엇을 겪었나";
{
  const s = slide(K5, "대표 트러블슈팅 4건 — 증상 → 원인 → 해결");
  const cw = [2.0, 3.0, 3.25, 3.0], gap = (CW - cw.reduce((a, b) => a + b, 0)) / 3;
  const cx = [MX]; for (let i = 1; i < 4; i++) cx.push(cx[i - 1] + cw[i - 1] + gap);
  ["", "증상", "원인", "해결"].forEach((t, i) => t && label(s, cx[i], 1.55, cw[i], 0.3, t, { pt: 12, bold: true }));
  const R = [
    ["IP drift", "재부팅 후 인증서 · DNS · 노드 · CNI가 동시에 깨짐", "새 IP가 네 곳에 반영 안 됨", "네 곳 자동 복구 스크립트"],
    ["Cilium 부트스트랩", "cilium-agent가 API 서버 접속 시간 초과", "kube-proxy 없이 ClusterIP에 붙으려는 순환", "API 주소를 master IP:6443으로 직접 지정"],
    ["Keycloak", "40회 넘게 재시작, JDBC 연결 끊김", "Egress 누락 + mTLS 충돌 + 헬스 포트 변경", "Egress 추가 · 사이드카 제외 · 프로브 9000"],
    ["Grafana", "9시간 동안 반복 크래시", "두 Helm 차트가 기본 데이터소스를 중복 지정", "Loki 쪽 isDefault=false 고정"],
  ];
  const rh = 0.85, rg = 0.2;
  R.forEach((r, ri) => {
    const y = 1.95 + ri * (rh + rg);
    r.forEach((t, ci) => {
      node(s, cx[ci], y, cw[ci], rh, t, ci === 0 ? { pt: 13, bold: true, fill: G4, line: G2 } : { pt: 12, fill: ci === 3 ? WHITE : WHITE });
      if (ci < 3) arrow(s, cx[ci] + cw[ci], y + rh / 2, cx[ci + 1], y + rh / 2);
    });
    bubble(s, cx[0], y, ri + 1);
  });
  figCap(s, 9, "트러블슈팅 4건 (상세: portfolio/README.md 6장, HUMAN/EDU)", FIGY);
}
explainSlide(K5, 9, "그림 9 설명 — 무엇을 배웠나", [
  { h: "IP drift", d: ["처음엔 apiserver 주소만 고쳐서 나머지 세 곳이 옛 IP를 유지함", "- 결합 지점(인증서 SAN · 정적 Pod · kubelet · CNI)을 찾아 자동화"] },
  { h: "Cilium 부트스트랩", d: ["kube-proxy가 없으면 ClusterIP 라우팅을 Cilium이 맡음", "- 그런데 Cilium 자신이 ClusterIP로 API 서버에 붙으려 해서 순환 → k8sServiceHost로 우회"] },
  { h: "Keycloak", d: ["DNS → TCP → 사이드카 → 정책 → 프로브 순으로 계층을 나눠 원인 세 개를 분리", "- STRICT와 postgres DestinationRule(DISABLE)이 부딪힘, 새 버전은 헬스 체크가 관리 포트 9000"] },
  { h: "Grafana", d: ["여러 Helm 차트를 한 네임스페이스에 넣을 땐 기본값 충돌부터 확인", "- 고친 값은 values에 고정해 재발 방지"] },
]);

// ════════════════════════════════════════════════════════════
section("06 어디까지 왔나");
const K6 = "06 어디까지 왔나";
{
  const s = slide(K6, "직무별 증명 수준");
  const jobs = [["DevOps", 2], ["SRE (부하)", 2], ["DevSecOps", 2], ["관측", 2], ["미들웨어", 2], ["SRE (복구)", 1]];
  const lw = 2.4, cwid = 1.55, cg = 0.08, rh = 0.58, rg = 0.14;
  const total = lw + 0.3 + 3 * cwid + 2 * cg;
  const x0 = (W - total) / 2, cx0 = x0 + lw + 0.3;
  ["낮음", "부분", "충분"].forEach((t, i) => label(s, cx0 + i * (cwid + cg), 1.6, cwid, 0.3, t, { pt: 12, bold: true }));
  jobs.forEach(([j, lv], ri) => {
    const y = 2.0 + ri * (rh + rg);
    node(s, x0, y, lw, rh, j, { pt: 13, bold: true, fill: G4, line: G2 });
    for (let c = 0; c < 3; c++) {
      const on = c < lv;
      s.addShape(pres.shapes.RECTANGLE, { x: cx0 + c * (cwid + cg), y, w: cwid, h: rh, fill: { color: on ? (lv === 1 ? ACC : G2) : WHITE }, line: { color: on ? (lv === 1 ? ACC : G2) : G3, width: 0.75, dashType: on ? "solid" : "dash" } });
    }
    bubble(s, x0, y, ri + 1);
  });
  const lgx = cx0 + 3 * (cwid + cg) + 0.3;
  legend(s, lgx, 2.0, [{ kind: "box", fill: G2, color: G2, text: "도달한 수준" }, { kind: "box", fill: ACC, color: ACC, text: "가장 큰 빈칸" }, { kind: "box", fill: WHITE, color: G3, dash: true, text: "아직 못 미침" }], W - MX - lgx);
  figCap(s, 10, "직무별 증명 수준 — 저장소 기준 자체 평가", FIGY);
}
explainSlide(K6, 10, "그림 10 설명 — 근거와 빈칸", [
  { h: "DevOps — 부분", d: ["17단계 IaC · Terraform · Jenkins 7단계", "- ArgoCD dev 미등록, Helm 버전 고정 없음"] },
  { h: "SRE (부하) — 부분", d: ["k6 16개 시나리오, HPA 연쇄 확장, p95/p99 분석 도구", "- 도구는 갖췄으나 저장소에 실측 수치 기록이 없음"] },
  { h: "DevSecOps — 부분", d: ["기본 차단 · STRICT mTLS · Gatekeeper · Trivy", "- 예제 시크릿 평문, 제약 3개는 경고만"] },
  { h: "관측 — 부분", d: ["메트릭 · 로그 · 네트워크 플로우 · 알림", "- 트레이스 없음, 타 클러스터 미수집"] },
  { h: "미들웨어 — 부분", d: ["Redis · Postgres · RabbitMQ · Keycloak", "- 한 트랜잭션 흐름으로 안 묶임"] },
  { h: "SRE (복구) — 낮음", d: ["재부팅 IP drift 자동 복구", "- MTTR · RTO · RPO 실측 없음, 백업 저장소 없음"] },
], { cols: 2 });

{
  const s = slide(K6, "다음 단계 — 무대를 세우고 장애 복구를 수치로 남김");
  const steps = [
    ["무대 서비스", "트랜잭션 1개\n캐시 → DB → MQ"], ["관측 보강", "OpenTelemetry\n+ Tempo 트레이스"],
    ["장애 주입", "Pod · DB · 노드\nMTTD · MTTR 표"], ["백업 복구", "S3 저장소 + Velero\nRTO · RPO 실측"],
    ["포트폴리오", "수치 · 도해\n갱신"],
  ];
  const gap = 0.35, bw = (CW - 4 * gap) / 5, y = 2.9, bh = 1.6;
  steps.forEach(([h, d], i) => {
    const x = MX + i * (bw + gap);
    node(s, x, y, bw, bh, `${h}\n${d}`, { head: true, pt: 14, dash: true });
    if (i < 4) arrow(s, x + bw, y + bh / 2, x + bw + gap, y + bh / 2);
    bubble(s, x, y, i + 1);
  });
  legend(s, MX, 5.0, [{ kind: "box", dash: true, text: "아직 구현하지 않음" }], 4);
  figCap(s, 11, "로드맵 — 서비스를 무대로 세운 뒤 관측 · 장애 · 복구를 차례로 실측함", FIGY);
}
explainSlide(K6, 11, "그림 11 설명 — 단계별로 할 일", [
  { h: "무대 서비스", d: ["주문 · 결제 같은 트랜잭션 1개", "- API → Redis → Postgres → RabbitMQ → 워커로 미들웨어를 한 흐름으로 묶음", "- 착수 전에 ArgoCD dev 등록 · httpbin Egress부터 바로잡음"] },
  { h: "관측 보강", d: ["OpenTelemetry + Tempo로 트레이스 추가", "Prometheus를 클러스터 사이로 연결 (federation · remote_write)"] },
  { h: "장애 주입", d: ["k6 부하 중에 Pod · DB · 노드 · 네트워크 장애 주입", "- 시나리오마다 MTTD · MTTR 표로 남김"] },
  { h: "백업 복구", d: ["S3 호환 저장소 배포 → Velero 백업 성공 확인 → 복원", "- RTO · RPO 실측, 시크릿 평문도 함께 정리"] },
  { h: "포트폴리오", d: ["실측 수치와 도해를 README · 덱에 반영"] },
], { cols: 2 });

// ════════════════════════════════════════════════════════════
section("부록");
const K7 = "부록";
{
  const s = slide(K7, "자료 지도");
  const rx = MX, ry = 3.46, rw = 1.8, rh = 0.8;
  node(s, rx, ry, rw, rh, "저장소", { pt: 14, bold: true, fill: G4, line: G2 });
  const lx = 3.1, lw = 3.1, lh = 0.72;
  const L = [["HUMAN/", "사람이 읽는 자료"], ["README.md", "설치 · 운영 매뉴얼"], ["portfolio/", "ADR · 시나리오 · 트러블슈팅"], ["docs/ · evaluation/", "버그 기록 · 테스트 보고서"], ["LEARN/ · k8scert/", "개념 정리 · CKA · CKS 실습"]];
  const ly = i => 1.7 + i * 0.9;
  const bus = rx + rw + 0.3;
  seg(s, rx + rw, ry + rh / 2, bus, ry + rh / 2, {}, false);
  seg(s, bus, ly(0) + lh / 2, bus, ly(4) + lh / 2, {}, false);
  L.forEach(([h, d], i) => {
    node(s, lx, ly(i), lw, lh, `${h}\n${d}`, { head: true, pt: 12 });
    arrow(s, bus, ly(i) + lh / 2, lx, ly(i) + lh / 2);
    bubble(s, lx, ly(i), i + 1);
  });
  const gx = 6.75, gw = W - MX - gx;
  group(s, gx, 1.45, gw, 1.25, "HUMAN/ 안");
  const C = [["README", "소개(도해)"], ["PPT", "이 덱"], ["EDU", "스터디 자료"], ["DISCUSSION", "논의 문서"]];
  const cg = 0.12, cwid = (gw - 0.3 - 3 * cg) / 4;
  C.forEach(([h, d], i) => node(s, gx + 0.15 + i * (cwid + cg), 1.85, cwid, 0.7, `${h}\n${d}`, { head: true, pt: 12 }));
  arrow(s, lx + lw, ly(0) + lh / 2, gx, ly(0) + lh / 2);
  figCap(s, 12, "자료 지도 — 이 덱과 함께 볼 자료", FIGY);
}
explainSlide(K7, 12, "그림 12 설명 — 무엇을 어디서 보나", [
  { h: "HUMAN/", d: ["README: 이 덱과 같은 흐름의 문서판", "PPT: 이 덱 · EDU: 스터디 원본 문서와 4주차 덱", "DISCUSSION: 한계 · 개선점, MLOps 방향 논의"] },
  { h: "README.md", d: ["설치 · 일상 운영 · 검증 명령"] },
  { h: "portfolio/", d: ["ADR 8선 · 시나리오 6개 · 트러블슈팅 7선", "- 일부 수치(6 클러스터 / 14 VM)가 실제(4 / 10)와 달라 정정 필요"] },
  { h: "docs/ · evaluation/", d: ["장애 원본 기록과 테스트 보고서"] },
  { h: "LEARN/ · k8scert/", d: ["개념 정리, CKA · CKS 실습 (cks · seclab 클러스터 구성 파일은 이 저장소 밖)"] },
], { cols: 2 });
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
