// [Claude 작성] INFRA STUDY 4주차 — Tart 멀티클러스터 K8s
// 논문 스타일 도해 + 개조식 슬라이드 생성기 (pptxgenjs, Google Slides 호환, Arial)
// 규칙: 장표 하나에 그림 하나, 그림 장표 바로 뒤에 버블 번호 순서대로 설명하는 장표
//
// 실행: npm install pptxgenjs && node build_deck.js [출력파일.pptx]
// 원칙: 모든 도형은 편집 가능한 기본 도형, 직선(가로·세로) 화살표만, 그라데이션·그림자 없음,
//       색은 회색조 + 강조색 1개(ACC), 그림은 아래 "그림 N." 캡션, 표는 위 "표 N." 캡션.
// 근거 자료: ../infra-study-tart-k8s.md (코드와 대조한 사실만 사용)

const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "[Claude 작성] INFRA STUDY 4주차 — Tart 멀티클러스터 K8s";
pres.subject = "Tart VM 위 Kubernetes 멀티클러스터 IaC 프로젝트 정리";
pres.author = "Claude (Anthropic)";

const SANS = "Arial";
const SERIF = "Arial"; // 사용자 지정: 전체 Arial (한글은 각 환경의 기본 한글 글꼴로 대체 표시됨)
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
    s.addText(name, { x: x + 0.27, y: y + 0.06, w: w - 0.39, h: 0.3, fontFace: SANS, fontSize: o.pt || 11, bold: true, color: o.color || G1, margin: 0, isTextBox: true, valign: "top" });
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
// 규칙: 장표 하나에 그림 하나 → 바로 다음 장표에서 버블 번호 순서대로 설명
let FIG = 0;
const nextFig = () => ++FIG;

// ════════════════════════════════════════════════════════════
// #0
section("#0 프로젝트 개요");
{
  const k = "#0 프로젝트 개요";
  const s = slide(k, "Mac 한 대에 회사 인프라를 축소해서 만들어 봄");
  const n = nextFig();
  const gap = 0.45, bw = (CW - 3 * gap) / 4, y = 1.9, bh = 2.6;
  const cols = [
    ["인프라 구축", "VM 10대 → 클러스터 4개\n17단계를 install.sh 한 줄로"],
    ["운영 자동화", "재부팅 후 IP가 바뀌어도\nboot.sh로 복구\n골든 이미지로 설치 단축"],
    ["테스트", "k6 부하 → HPA 확장 관찰\n직접 만든 SRE 대시보드"],
    ["평가", "코드를 다시 읽으며\n빈 곳 정리\n지난주 DR 기준으로 점검"],
  ];
  cols.forEach(([h, t], i) => {
    const x = MX + i * (bw + gap);
    node(s, x, y, bw, bh, `${h}\n${t}`, { head: true, pt: 14, fill: i === 3 ? G4 : WHITE });
    if (i < 3) arrow(s, x + bw, y + bh / 2, x + bw + gap, y + bh / 2);
    bubble(s, x, y, i + 1);
  });
  legend(s, MX, y + bh + 0.35, [{ kind: "box", fill: G4, text: "이번 정리에서 새로 한 일" }], 4);
  figCap(s, n, "프로젝트 범위 — 구축, 운영 자동화, 테스트, 평가", y + bh + 0.9);
  explainSlide(k, n, "그림 " + n + " 설명 — 만드는 쪽은 꽤 됐고, DR 관점으로는 빈 곳이 많음", [
    { h: "인프라 구축", d: ["VM 10대 · 클러스터 4개 · 자동화 17단계", "- 설치 시간(스크립트 예상치) 45~60분"] },
    { h: "운영 자동화", d: ["재부팅으로 IP가 바뀌어도 boot.sh가 복구 → #1, #2-1", "- 골든 이미지를 쓰면 설치 15~20분"] },
    { h: "테스트", d: ["k6 부하를 걸고 HPA가 파드를 늘리는 과정을 대시보드로 확인"] },
    { h: "평가 (현재 파악한 수준)", d: ["백업은 걸어만 뒀고, 복원 훈련과 RTO/RPO 측정은 없음", "설정만 있고 실제로는 안 이어진 곳이 여럿 나옴 → #4"] },
  ]);
}

// ════════════════════════════════════════════════════════════
// #1 구축 과정
section("#1 구축 과정");
{
  const k = "#1 구축 과정";
  const s = slide(k, "전체 구성 — 호스트 위에 VM 10대, 클러스터 4개");
  const n = nextFig();
  const hx = MX, hy = 1.6, hw = 2.8, hh = 4.2;
  group(s, hx, hy, hw, hh, "호스트 macOS (M4 Max)");
  node(s, hx + 0.2, hy + 0.6, hw - 0.4, 1.35, "IaC\nclusters.json\ninstall.sh 17단계\nTerraform 모듈", { head: true, pt: 12 });
  node(s, hx + 0.2, hy + 2.5, hw - 0.4, 1.35, "SRE 대시보드\nReact + Express", { head: true, pt: 12 });
  bubble(s, hx + 0.2, hy + 0.6, 1);
  bubble(s, hx + 0.2, hy + 2.5, 2);
  const tx = 3.9, ty = 1.6, tw = W - MX - tx, th = 4.2;
  group(s, tx, ty, tw, th, "Tart VM 10대 · Ubuntu ARM64");
  arrow(s, hx + hw - 0.2, hy + 1.275, tx, hy + 1.275);
  label(s, hx + hw - 0.2, hy + 0.95, tx - (hx + hw - 0.2), 0.28, "생성", { pt: 11 });
  arrow(s, tx, hy + 3.175, hx + hw - 0.2, hy + 3.175);
  label(s, hx + hw - 0.2, hy + 2.85, tx - (hx + hw - 0.2), 0.28, "수집", { pt: 11 });
  const pad = 0.25, colGap = 0.7, cw = (tw - 2 * pad - colGap) / 2, ch = 1.6;
  const cl = [
    ["platform — 관제", ["master", "worker", "worker"], "관측 · CI/CD · 레지스트리 · 백업"],
    ["dev — 실험장", ["master", "worker"], "데모 앱 6종 · Istio · NetPol · HPA"],
    ["staging", ["master", "worker"], "metrics-server · 쿼터"],
    ["prod", ["master", "worker", "worker"], "쿼터만 있음"],
  ];
  const pos = [];
  cl.forEach(([name, vms, role], i) => {
    const x = tx + pad + (i % 2) * (cw + colGap), y = ty + 0.6 + Math.floor(i / 2) * (ch + 0.3);
    pos.push([x, y]);
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: ch, fill: { color: G4 }, line: { color: G2, width: 0.75 } });
    label(s, x + 0.3, y + 0.07, cw - 0.4, 0.3, name, { pt: 12, bold: true, color: INK, align: "left" });
    const vw = (cw - 0.24 - 0.15 * 2) / 3;
    vms.forEach((v, j) => node(s, x + 0.12 + j * (vw + 0.15), y + 0.45, vw, 0.45, v, { pt: 11 }));
    label(s, x + 0.12, y + 1.0, cw - 0.24, 0.45, role, { pt: 11, align: "left" });
  });
  bubble(s, pos[0][0], pos[0][1], 3);
  bubble(s, pos[1][0], pos[1][1], 4);
  bubble(s, pos[2][0], pos[2][1], 5);
  bubble(s, pos[3][0], pos[3][1], 5);
  const ay = pos[0][1] + 0.67;
  arrow(s, pos[0][0] + cw, ay, pos[1][0], ay, { color: ACC, dash: true });
  label(s, pos[0][0] + cw, ay - 0.36, colGap, 0.28, "계획", { pt: 11, color: ACC, bold: true });
  bubble(s, pos[0][0] + cw + colGap / 2, ay + 0.3, 6, { fill: ACC });
  legend(s, MX, 6.0, [{ kind: "solid", text: "구현됨" }], 2.4);
  legend(s, 3.1, 6.0, [{ kind: "dash", color: ACC, text: "계획 · 미구현" }], 3);
  figCap(s, n, "전체 구성 — 점선은 설계 의도만 있고 아직 연결되지 않은 부분", 6.45);
  explainSlide(k, n, "그림 " + n + " 설명 — 관제와 실험장을 클러스터 단위로 나눔", [
    { h: "호스트의 IaC", d: ["clusters.json 하나를 읽어 install.sh 17단계 · Terraform이 VM과 클러스터를 만듦"] },
    { h: "SRE 대시보드", d: ["호스트에서 실행. SSH · kubectl로 VM 10대와 클러스터 4개를 주기적으로 수집"] },
    { h: "platform — 관제", d: ["Prometheus · Grafana · Loki, Jenkins · ArgoCD, Harbor, Velero를 모아 둠"] },
    { h: "dev — 실험장", d: ["데모 앱 6종(nginx · httpbin · redis · postgres · rabbitmq · keycloak)", "- 네트워크 정책 · Istio · HPA를 모두 여기서 실험"] },
    { h: "staging · prod", d: ["staging은 metrics-server와 쿼터, prod는 쿼터만 있음 → 승격 흐름 없음"] },
    { h: "점선: platform → dev", d: ["메트릭 수집 · GitOps 배포가 목표였으나 미연결", "- Prometheus는 platform 자기 자신만 수집, ArgoCD에 dev 클러스터 미등록"] },
  ], { cols: 2 });
}
{
  const k = "#1 구축 과정";
  const s = slide(k, "클러스터별 역할과 자원 — 설정 원본은 한 파일");
  const n = nextFig();
  node(s, MX, 3.0, 2.0, 1.1, "clusters.json\n설정 원본(SSoT)", { head: true, pt: 13, fill: G4 });
  bubble(s, MX, 3.0, 1);
  const cx = 3.2, gap = 0.25, cw = (W - MX - cx - 3 * gap) / 4, cy = 1.7, chh = 3.7;
  const C = [
    ["platform", "master + worker 2", "7C / 24GB", "10.10.0.0/16", "10.96.0.0/16", "관제 · CI/CD\n레지스트리 · 백업"],
    ["dev", "master + worker 1", "4C / 12GB", "10.20.0.0/16", "10.97.0.0/16", "데모 앱 · 정책\nIstio · HPA"],
    ["staging", "master + worker 1", "4C / 12GB", "10.30.0.0/16", "10.98.0.0/16", "metrics-server\n쿼터"],
    ["prod", "master + worker 2", "6C / 20GB", "10.40.0.0/16", "10.99.0.0/16", "worker 2대\n쿼터"],
  ];
  C.forEach(([nm, nodes, res, pod, svc, role], i) => {
    const x = cx + i * (cw + gap);
    group(s, x, cy, cw, chh, nm, { pt: 13 });
    node(s, x + 0.15, cy + 0.5, cw - 0.3, 0.55, `${nodes}\n${res}`, { pt: 11 });
    node(s, x + 0.15, cy + 1.2, cw - 0.3, 0.45, `Pod ${pod}`, { pt: 11, fill: G4 });
    node(s, x + 0.15, cy + 1.75, cw - 0.3, 0.45, `Svc ${svc}`, { pt: 11, fill: G4 });
    node(s, x + 0.15, cy + 2.4, cw - 0.3, 0.85, role, { pt: 11, line: G2 });
    if (i === 0) { bubble(s, x + 0.15, cy + 0.5, 2); bubble(s, x + 0.15, cy + 1.2, 3); }
  });
  arrow(s, MX + 2.0, 3.55, cx, 3.55);
  label(s, MX + 2.0, 3.2, cx - MX - 2.0, 0.3, "읽음", { pt: 11 });
  label(s, cx + 0.35, cy + chh + 0.12, W - MX - cx - 0.35, 0.3, "합계 VM 10대 · 21C / 68GB — 호스트 16코어 · 128GB", { pt: 12, color: INK, bold: true, align: "left" });
  bubble(s, cx + 0.1, cy + chh + 0.27, 4);
  figCap(s, n, "클러스터 구성 (config/clusters.json 기준) — 회색 칸은 겹치지 않게 나눈 IP 대역", 6.2);
  explainSlide(k, n, "그림 " + n + " 설명 — 숫자 하나를 바꾸면 스크립트가 따라감", [
    { h: "clusters.json = 설정 원본(SSoT)", d: ["노드 이름 · CPU/RAM · CIDR을 이 파일에서만 바꿈", "- install.sh, boot.sh, 대시보드가 모두 이 파일을 읽음"] },
    { h: "노드와 자원", d: ["platform 7C/24GB, dev 4C/12GB, staging 4C/12GB, prod 6C/20GB"] },
    { h: "Pod · Service 대역", d: ["Pod CIDR는 파드가, Service CIDR는 Service(가상 IP)가 받는 대역", "클러스터마다 다르게 줌", "- 나중에 클러스터끼리 연결할 때 IP가 겹치면 라우팅이 안 됨"] },
    { h: "합계와 호스트 여유", d: ["VM 10대가 21C · 68GB를 씀 → 호스트 16코어 기준 CPU는 이미 초과 할당"] },
  ]);
}
{
  const k = "#1 구축 과정";
  const s = slide(k, "명령 한 줄(install.sh)이 하는 17단계");
  const n = nextFig();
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
  const y2 = 4.35, bw2 = (CW - 2 * 0.5) / 3;
  const row2 = [["07~09", "모니터링 · CI/CD · 알림 규칙", "platform"], ["10~12", "네트워크 정책 · HPA · Istio", "dev"], ["13~17", "시크릿 · 정책 · 백업 · 쿼터 · Harbor", "platform · dev · 전체"]];
  row2.forEach(([nn, t, where], i) => {
    const x = MX + i * (bw2 + 0.5);
    node(s, x, y2, bw2, 0.85, `${nn}\n${t}`, { head: true, pt: 13 });
    label(s, x, y2 + 0.9, bw2, 0.28, `대상: ${where}`, { pt: 11 });
    if (i < 2) arrow(s, x + bw2, y2 + 0.425, x + bw2 + 0.5, y2 + 0.425);
    bubble(s, x, y2, 5 + i);
  });
  const fx = 11.4 + (W - MX - 11.4) / 2;
  path(s, [[fx, y + bh], [fx, 3.85], [MX + bw2 / 2, 3.85], [MX + bw2 / 2, y2]]);
  bubble(s, 2.5, y, 1);
  bubble(s, 4.7 + 0.75, y, 2);
  bubble(s, 9.1, y, 3);
  bubble(s, 11.4, y, 4);
  figCap(s, n, "install.sh 17단계 흐름 — 골든 이미지가 있으면 02~04를 건너뜀", 5.75);
  explainSlide(k, n, "그림 " + n + " 설명 — 단계별로 하는 일과 설치 위치", [
    { h: "01 VM 준비 (호스트)", d: ["tart clone으로 10대 복제 · 자원 설정 → 기동", "- tart ip를 3초 간격 최대 60번 물어 IP 확보"] },
    { h: "02~04 노드 준비 (전체 노드)", d: ["swap off, 커널 모듈 · sysctl, containerd(SystemdCgroup)", "kubeadm · kubelet · kubectl v1.31", "- 골든 이미지면 통째로 건너뜀"] },
    { h: "05 kubeadm init · join (클러스터별)", d: ["kube-proxy를 빼고 init → join 명령을 worker에 전달", "- kubeconfig를 호스트로 복사"] },
    { h: "06 Cilium + Hubble (전체)", d: ["kube-proxy 자리를 eBPF로 대신함 → Background"] },
    { h: "07~09 관제 (platform)", d: ["Prometheus · Grafana · Loki, Jenkins · ArgoCD, 알림 규칙 8개"] },
    { h: "10~12 실험장 (dev)", d: ["기본 차단 + 허용 정책 10개 (+Istio용 1개는 12단계)", "metrics-server, 데모 앱, HPA 5개, PDB 6개", "Istio: 사이드카, STRICT mTLS, 카나리, 서킷 브레이커, ingress gateway(NodePort)"] },
    { h: "13~17 마무리 (platform · dev · 전체)", d: ["Sealed Secrets, RBAC · Gatekeeper 제약 4개(차단 1 · 경고 3)", "Velero, master별 etcd 스냅샷 cron", "ResourceQuota · LimitRange, Harbor"] },
  ], { cols: 2, pt: 14, gap: 0.1 });
}
{
  const k = "#1 구축 과정";
  const s = slide(k, "재부팅 후 복구 — boot.sh");
  const n = nextFig();
  const y = 2.6, bh = 0.95, cy = y + bh / 2;
  node(s, MX, y, 1.6, bh, "Mac 재부팅", { pt: 13, bold: true, fill: G4, line: G2 });
  node(s, 2.6, y, 1.8, bh, "01\nVM 10대 기동", { head: true, pt: 13 });
  node(s, 4.8, y, 2.3, bh, "02\nAPI 서버 대기\n인증서·etcd 1차 복구", { head: true, pt: 12 });
  const fx = 7.55, fw = 3.0, fy = 1.6, fh = 4.0;
  group(s, fx, fy, fw, fh, "2.5 fix-cluster-ip-drift.sh");
  const steps = [["인증서 SAN 재생성", false], ["정적 Pod 재기동", true], ["worker kubelet.conf", true], ["Cilium env 패치 (API 주소)", false], ["Cilium · CoreDNS 롤아웃 재시작", true]];
  steps.forEach(([t, always], i) => {
    const by = fy + 0.45 + i * 0.7;
    node(s, fx + 0.2, by, fw - 0.4, 0.5, t, { pt: 12, fill: always ? G4 : WHITE });
    if (i < 4) arrow(s, fx + fw / 2, by + 0.5, fx + fw / 2, by + 0.7);
  });
  node(s, 10.85, y, W - MX - 10.85, bh, "03\nCilium · 모니터링\nCI/CD 상태 확인", { head: true, pt: 12 });
  arrow(s, MX + 1.6, cy, 2.6, cy);
  arrow(s, 4.4, cy, 4.8, cy);
  arrow(s, 7.1, cy, fx, cy);
  arrow(s, fx + fw, cy, 10.85, cy);
  bubble(s, 2.6, y, 1);
  bubble(s, 4.8, y, 2);
  bubble(s, fx, fy, 3);
  bubble(s, fx + 0.2, fy + 0.45 + 0.7, 4);
  bubble(s, 10.85, y, 5);
  legend(s, MX, 5.45, [
    { kind: "box", fill: WHITE, text: "이상할 때만 고침 (검사 후 수정)" },
    { kind: "box", fill: G4, text: "부팅마다 무조건 실행 (재기동 · 재시작)" },
  ], 5.5);
  figCap(s, n, "boot.sh 복구 순서 — 2.5단계가 바뀐 IP를 네 군데에 반영하고 Cilium · CoreDNS를 재시작함", 6.25);
  explainSlide(k, n, "그림 " + n + " 설명 — 몇 번을 돌려도 같은 상태로 수렴함", [
    { h: "VM 10대 기동", d: ["Mac을 켤 때마다 DHCP로 IP가 바뀔 수 있음 → #2-1"] },
    { h: "API 서버 대기 · 1차 복구", d: ["인증서 · etcd 설정을 새 IP로 1차 보정"] },
    { h: "2.5단계 drift 복구 스크립트", d: ["바뀐 IP를 인증서 SAN · 정적 Pod · kubelet · Cilium env 네 곳에 다시 반영", "흰 상자(SAN · Cilium env 패치)는 검사해서 이상할 때만 고침"] },
    { h: "회색 상자는 매번 재시작", d: ["정적 Pod 재기동 · kubelet 재시작 · Cilium · CoreDNS 롤아웃 재시작은 매번 실행 (fix-cluster-ip-drift.sh:121)", "- 그래서 부팅할 때마다 control plane과 CNI가 잠깐 끊김"] },
    { h: "상태 확인", d: ["Cilium · 모니터링 · CI/CD가 다시 떴는지 확인", "덕분에 재부팅마다 클러스터를 새로 까는 일은 없어짐"] },
  ]);
}
{
  const k = "#1 구축 과정";
  const s = slide(k, "dev 클러스터 안의 트래픽 — 정책 파일상 실제로 열린 길");
  const n = nextFig();
  const bh = 0.75;
  const X0 = MX + 0.3, w0 = 1.6, X1 = 3.6, w1 = 1.9, X2 = 6.6, w2 = 2.5, X3 = 10.3, w3 = 1.9;
  const r1 = 2.2, r2 = 3.5, r3 = 5.0;
  node(s, X0, 3.3, w0, bh, "외부", { pt: 13, bold: true, fill: G4, line: G2 });
  node(s, X1, r1 - bh / 2, w1, bh, "nginx", { pt: 13, bold: true });
  node(s, X1, r2 - bh / 2, w1, bh, "redis", { pt: 13, bold: true });
  node(s, X1, r3 - bh / 2, w1, bh, "keycloak", { pt: 13, bold: true });
  node(s, X2, r1 - bh / 2, w2, bh, "httpbin\nv1 80% · v2 20%", { pt: 12, head: true });
  node(s, X2, r3 - bh / 2, w2, bh, "postgres", { pt: 13, bold: true });
  node(s, X3, r1 - bh / 2, w3, bh, "rabbitmq", { pt: 13, bold: true });
  const ex = X0 + w0 / 2;
  path(s, [[ex, 3.3], [ex, r1], [X1, r1]]);
  label(s, ex + 0.1, r1 - 0.33, X1 - ex - 0.1, 0.28, "NodePort 30080", { pt: 10, align: "left" });
  path(s, [[ex, 3.3 + bh], [ex, r3], [X1, r3]]);
  label(s, ex + 0.1, r3 + 0.05, X1 - ex - 0.1, 0.28, "NodePort 30880", { pt: 10, align: "left" });
  arrow(s, X1 + w1, r1, X2, r1);
  label(s, X1 + w1, r1 - 0.33, X2 - X1 - w1, 0.28, "GET만 (L7)", { pt: 10 });
  arrow(s, X1 + w1 / 2, r1 + bh / 2, X1 + w1 / 2, r2 - bh / 2);
  label(s, X1 + w1 / 2 + 0.08, r1 + bh / 2 + 0.05, 0.8, 0.26, "6379", { pt: 10, align: "left" });
  arrow(s, X1 + w1, r3, X2, r3);
  label(s, X1 + w1, r3 + 0.05, X2 - X1 - w1, 0.28, "5432", { pt: 10 });
  const dash = { color: ACC, dash: true };
  arrow(s, X2 + w2, r1, X3, r1, dash);
  arrow(s, X2 + w2 / 2 + 0.7, r1 + bh / 2, X2 + w2 / 2 + 0.7, r3 - bh / 2, dash);
  path(s, [[X2, r1 + 0.22], [X2 - 0.4, r1 + 0.22], [X2 - 0.4, r3 - 0.22], [X1 + w1, r3 - 0.22]], dash);
  bubble(s, ex, 3.3, 1);
  bubble(s, X1 + w1 + 0.25, r1 + 0.28, 2);
  bubble(s, X1 + w1 / 2 - 0.3, (r1 + r2) / 2, 3);
  bubble(s, (X1 + w1 + X2) / 2, r3 + 0.45, 4);
  bubble(s, X2 + w2 / 2 + 0.7, (r1 + r3) / 2, 5, { fill: ACC });
  legend(s, X3, 3.3, [
    { kind: "solid", text: "열린 길" },
    { kind: "dash", color: ACC, text: "의도했지만 막힌 길" },
  ], W - MX - X3);
  figCap(s, n, "dev 트래픽 경로 (CiliumNetworkPolicy 파일 기준, 기본 차단 + 허용 10개(+Istio용 1개))", 5.85);
  explainSlide(k, n, "그림 " + n + " 설명 — 받는 쪽만 열고 보내는 쪽을 안 열면 막힘", [
    { h: "외부 → NodePort", d: ["nginx는 30080, keycloak은 30880으로 노출"] },
    { h: "nginx → httpbin: GET만 허용 (L7)", d: ["Cilium이 HTTP 메서드까지 보고 걸러 냄", "httpbin은 v1 80% · v2 20%로 나뉨 (Istio 카나리)"] },
    { h: "nginx → redis (6379)", d: ["캐시 경로. 정책 파일 하나에 길 하나씩 허용"] },
    { h: "keycloak → postgres (5432)", d: ["#2-2 장애 뒤 Egress를 추가해 열린 길"] },
    { h: "점선 3개: httpbin에서 나가는 길", d: ["받는 쪽 3개(rabbitmq 5672 · postgres 5432 · keycloak 8080)는 httpbin발 Ingress를 열어 둠", "httpbin 쪽 Egress가 없어 기본 차단에 걸림", "- 기본 차단 정책은 DNS(53번) Egress만 열어 둠", "- Keycloak 장애와 같은 실수가 그대로 남은 것"] },
  ]);
}
{
  const k = "#1 구축 과정";
  const s = slide(k, "그 위에 겹겹이 얹은 것들 — 요청 하나가 지나는 겹");
  const n = nextFig();
  const y = 2.0, bh = 1.25, gap = 0.32;
  const L = [
    ["외부 요청", "NodePort", G4],
    ["접근 제어", "Cilium 정책\n허용 목록만", WHITE],
    ["암호화", "Envoy 사이드카\nSTRICT mTLS", WHITE],
    ["카나리", "VirtualService\n80/20 · 헤더", WHITE],
    ["이상치 격리", "DestinationRule\n5xx 3번 → 격리", WHITE],
    ["파드", "HPA로 개수 조절\nPDB로 drain 보호", WHITE],
  ];
  const bw = (CW - 5 * gap) / 6;
  L.forEach(([h, d, f], i) => {
    const x = MX + i * (bw + gap);
    node(s, x, y, bw, bh, `${h}\n${d}`, { head: true, pt: 12, fill: f, line: f === G4 ? G2 : INK });
    if (i < 5) arrow(s, x + bw, y + bh / 2, x + bw + gap, y + bh / 2);
    if (i > 0) bubble(s, x, y, i);
  });
  // 확인 필요 영역
  const by = 4.0;
  node(s, MX, by, 6.6, 1.1, "확인 필요 ①\nNodePort 평문 요청 → STRICT mTLS가 거부할 수 있음", { head: true, pt: 12, line: ACC, dash: true, align: "left", margin: 22 });
  node(s, MX + 6.9, by, CW - 6.9, 1.1, "확인 필요 ②\nCilium L7(GET만) + mTLS → 암호문이라 HTTP를 못 읽음", { head: true, pt: 12, line: ACC, dash: true, align: "left", margin: 22 });
  bubble(s, MX, by, 6, { fill: ACC });
  bubble(s, MX + 6.9, by, 7, { fill: ACC });
  seg(s, MX + bw / 2, y + bh, MX + bw / 2, by, { color: ACC, dash: true }, false);
  seg(s, MX + 1 * (bw + gap) + bw / 2, y + bh, MX + 1 * (bw + gap) + bw / 2, by, { color: ACC, dash: true }, false);
  legend(s, MX, 5.35, [{ kind: "box", dash: true, color: ACC, text: "코드만 보면 충돌 가능 — 실클러스터 확인 필요" }], 6);
  figCap(s, n, "dev 클러스터의 정책 · 메시 · 스케일링 겹 (요청이 왼쪽에서 오른쪽으로 지남)", 5.9);
  explainSlide(k, n, "그림 " + n + " 설명 — 겹마다 설정값", [
    { h: "접근 제어 — CiliumNetworkPolicy", d: ["전부 차단 후 앞 그림의 실선 경로만 허용"] },
    { h: "암호화 — Istio PeerAuthentication", d: ["STRICT mTLS", "- keycloak · postgres는 사이드카 제외 → 메시 밖(평문)"] },
    { h: "카나리 — Istio VirtualService", d: ["httpbin v1 80% / v2 20%", "x-canary: true 헤더면 v2로 고정"] },
    { h: "이상치 격리 — Istio DestinationRule", d: ["5xx 3번 연속이면 30초부터 격리(최대 50%)", "연결 최대 100개"] },
    { h: "파드 — HPA · PDB", d: ["HPA: CPU request 대비 50%", "- nginx 3→10, httpbin 2→6, redis · postgres 1→4, rabbitmq 1→3", "PDB: nginx 최소 2개, 나머지 최소 1개"] },
    { h: "NodePort + STRICT", d: ["istio-ingressgateway(NodePort)는 설치돼 있으나 데모 진입은 nginx 30080 · keycloak 30880 NodePort로 우회", "- 진입을 gateway로 일원화하는 것이 정석"] },
    { h: "Cilium L7 + mTLS", d: ["메시 안 L7 제어는 보통 Istio AuthorizationPolicy"] },
  ], { cols: 2 });
}
{
  const k = "#1 구축 과정";
  const s = slide(k, "관측 — 직접 만든 SRE 대시보드");
  const n = nextFig();
  const y1 = 2.0, y2 = 3.5, bh = 0.95;
  node(s, MX, y1, 1.8, bh, "VM 10대", { pt: 13, fill: G4, line: G2 });
  node(s, MX, y2, 1.8, bh, "클러스터 4개", { pt: 13, fill: G4, line: G2 });
  node(s, 3.4, y1, 2.2, bh, "노드 루프\n5초", { head: true, pt: 13 });
  node(s, 3.4, y2, 2.2, bh, "스케일링 5초\n트래픽 10초 · 서비스 30초", { pt: 12 });
  arrow(s, MX + 1.8, y1 + bh / 2, 3.4, y1 + bh / 2);
  label(s, MX + 1.8, y1 + 0.12, 1.0, 0.26, "SSH", { pt: 11 });
  arrow(s, MX + 1.8, y2 + bh / 2, 3.4, y2 + bh / 2);
  label(s, MX + 1.8, y2 + 0.12, 1.0, 0.26, "kubectl", { pt: 11 });
  const cx = 6.45, cyy = (y1 + y2 + bh) / 2 - bh / 2;
  node(s, cx, cyy, 1.9, bh, "메모리 캐시", { pt: 13, bold: true, fill: G4 });
  const mx = 6.05;
  path(s, [[5.6, y1 + bh / 2], [mx, y1 + bh / 2], [mx, cyy + bh / 2], [cx, cyy + bh / 2]]);
  path(s, [[5.6, y2 + bh / 2], [mx, y2 + bh / 2], [mx, cyy + bh / 2]], { noHead: true });
  node(s, 8.85, cyy, 1.7, bh, "REST API\n11개", { head: true, pt: 13 });
  node(s, 11.0, cyy, W - MX - 11.0, bh, "React\n6페이지", { head: true, pt: 13 });
  arrow(s, cx + 1.9, cyy + bh / 2, 8.85, cyy + bh / 2);
  arrow(s, 10.55, cyy + bh / 2, 11.0, cyy + bh / 2);
  label(s, cx - 0.4, cyy + bh + 0.08, 2.7, 0.28, "수집 루프는 캐시에 쓰기만 함", { pt: 11 });
  label(s, 8.85, cyy + bh + 0.08, 3.9, 0.28, "요청은 캐시만 읽고 바로 응답", { pt: 11 });
  bubble(s, 3.4, y1, 1);
  bubble(s, cx, cyy, 2);
  bubble(s, 8.85, cyy, 3);
  bubble(s, 11.0, cyy, 4);
  bubble(s, 3.4, y2, 5, { fill: ACC });
  figCap(s, n, "수집과 조회를 분리한 대시보드 구조 (dashboard/server/collector.ts)", 5.0);
  explainSlide(k, n, "그림 " + n + " 설명 — 화면을 열 때마다 VM에 묻지 않음", [
    { h: "수집 루프", d: ["뒤에서 주기적으로 모아 캐시에 넣어 둠", "- 자주 바뀌는 건 5초, 덜 바뀌는 건 30초", "Promise.allSettled로 돌려 VM 하나가 실패해도 나머지 결과는 살림", "노드 루프 한계: 주기(5초)보다 SSH 타임아웃(8초)이 길어 느린 날엔 수집이 겹칠 수 있음"] },
    { h: "메모리 캐시", d: ["화면을 열 때마다 VM 10대에 SSH로 물으면 느리고, 하나만 죽어도 화면 전체가 실패함 → 캐시로 분리"] },
    { h: "REST API 11개", d: ["캐시만 읽고 바로 응답"] },
    { h: "React 6페이지", d: ["Overview · ClusterDetail · Testing(k6 · stress 실행)", "Traffic(Hubble 흐름) · Scaling(HPA 변화) · LoadAnalysis(p95 · p99)"] },
    { h: "kubectl 루프의 한계 (트래픽 200건 샘플)", d: ["트래픽 화면은 Cilium 파드 하나의 hubble observe --last 200 결과", "- 노드 1대의 최근 200건 샘플일 뿐"] },
  ], { cols: 2 });
}

// ════════════════════════════════════════════════════════════
// Background
section("Background");
{
  const k = "Background";
  const s = slide(k, "Tart — macOS 위에서 ARM64 리눅스 VM을 돌리는 도구");
  const n = nextFig();
  const x = MX + 0.6, w = 5.6, bh = 0.65, g = 0.15;
  const stack = [
    ["Ubuntu ARM64 VM × 10", WHITE, INK],
    ["Tart CLI — tart clone · run · ip", WHITE, INK],
    ["Virtualization.framework (macOS)", G4, G2],
    ["Apple Silicon (M4 Max)", G4, G2],
  ];
  stack.forEach(([t, f, l], i) => {
    const yy = 1.7 + i * (bh + g);
    node(s, x, yy, w, bh, t, { pt: 13, bold: i < 2, fill: f, line: l });
  });
  bubble(s, x, 1.7 + 2 * (bh + g), 1);
  bubble(s, x, 1.7 + 1 * (bh + g), 2);
  // 비교: QEMU 에뮬레이션
  const qx = 7.6, qw = W - MX - qx;
  node(s, qx, 1.7, qw, bh, "x86 VM (비교)", { pt: 13, line: G2, dash: true, color: G1 });
  node(s, qx, 1.7 + (bh + g), qw, bh, "QEMU 에뮬레이션 — 명령어 번역", { pt: 12, line: G2, dash: true, color: G1 });
  label(s, qx, 1.7 + 2 * (bh + g), qw, bh, "느림", { pt: 13, color: G1, bold: true });
  bubble(s, qx, 1.7, 3);
  // DHCP
  const dy = 1.7 + 4 * (bh + g) + 0.15;
  node(s, x, dy, w, 0.7, "VM IP는 DHCP로 받음 → 재부팅하면 바뀔 수 있음", { pt: 12, line: ACC, color: ACC });
  bubble(s, x, dy, 4, { fill: ACC });
  node(s, qx, dy, qw, 0.7, "kind: 컨테이너로 노드 흉내 (안 씀)", { pt: 12, line: G2, dash: true, color: G1 });
  bubble(s, qx, dy, 5);
  legend(s, MX, 5.95, [{ kind: "box", dash: true, color: G2, text: "비교 대상 · 이 프로젝트에선 안 씀" }], 5);
  figCap(s, n, "Tart의 위치 — 하드웨어 가상화로 ARM64 리눅스를 그대로 돌림", 6.45);
  explainSlide(k, n, "그림 " + n + " 설명 — 실제 서버에 가까운 VM을 빠르게", [
    { h: "Virtualization.framework", d: ["macOS가 제공하는 가상화 기능. Tart는 이걸 CLI로 감쌈"] },
    { h: "tart clone · run · ip", d: ["명령 하나로 VM 복제 · 기동 · IP 조회", "- install.sh 01단계가 이 명령들을 씀"] },
    { h: "QEMU 에뮬레이션과 비교", d: ["x86을 번역해서 돌리는 방식보다 훨씬 빠름 (ARM64를 그대로 실행)"] },
    { h: "단점: DHCP IP", d: ["재부팅하면 IP가 바뀔 수 있음 → #2-1"] },
    { h: "kind 대신 VM을 쓴 이유", d: ["swap · 커널 모듈 · 노드 장애 같은 실제 서버 문제를 겪어 보기 위함"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "클러스터를 왜 나누나 — 네임스페이스 분리와 비교");
  const n = nextFig();
  const fx = MX + 0.8, fw = CW - 1.6, half = (fw - 0.8) / 2, gy = 1.65, gh = 4.1;
  group(s, fx, gy, half, gh, "(a) 네임스페이스로 분리");
  ["ns: monitoring", "ns: dev", "ns: test"].forEach((t, i) => node(s, fx + 0.3, gy + 0.55 + i * 0.7, half - 0.6, 0.55, t, { pt: 12 }));
  node(s, fx + 0.3, gy + 2.85, half - 0.6, 0.95, "API 서버 · etcd\n하나를 같이 씀", { pt: 12, fill: G4, line: ACC, head: true });
  bubble(s, fx + 0.3, gy + 2.85, 1, { fill: ACC });
  const rx = fx + half + 0.8;
  group(s, rx, gy, half, gh, "(b) 클러스터로 분리");
  [["platform", 0.55], ["dev", 2.25]].forEach(([nm, oy], i) => {
    node(s, rx + 0.3, gy + oy, half - 0.6, 0.5, nm, { pt: 12, bold: true });
    node(s, rx + 0.3, gy + oy + 0.55, half - 0.6, 0.9, "API 서버 · etcd\n각자 따로", { pt: 12, fill: G4, head: true });
  });
  bubble(s, rx + 0.3, gy + 0.55, 2);
  figCap(s, n, "분리 단위 비교 — 제어부를 같이 쓰는지가 차이", 6.0);
  explainSlide(k, n, "그림 " + n + " 설명 — 모니터링이 감시 대상과 같이 죽지 않게", [
    { h: "네임스페이스 분리: 제어부 공유", d: ["dev에서 API 서버를 과부하시키면 같은 클러스터의 다른 네임스페이스도 느려짐", "모니터링이 감시 대상과 같은 클러스터면 같이 죽음"] },
    { h: "클러스터 분리: 제어부 각자", d: ["관측 · CI/CD · 백업을 platform에 따로 둔 이유", "- 대가: master가 클러스터 수만큼 필요하고, 클러스터 사이 연결을 따로 만들어야 함 → #4"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "kubeadm init이 만드는 것과 join의 양방향 확인");
  const n = nextFig();
  const fx = MX + 0.8, gy = 1.6;
  group(s, fx, gy, 4.6, 4.2, "master");
  node(s, fx + 0.3, gy + 0.55, 4.0, 1.5, "PKI 인증서\nCA (10년)\nAPI 서버 인증서 (1년)\nSAN = 접속 허용 주소 목록", { head: true, pt: 12 });
  node(s, fx + 0.3, gy + 2.3, 4.0, 1.6, "정적 Pod\nkubelet이 파일을 읽어 직접 띄움\nAPI 서버 · etcd\n스케줄러 · 컨트롤러 매니저", { head: true, pt: 12 });
  bubble(s, fx + 0.3, gy + 0.55, 1);
  bubble(s, fx + 0.3, gy + 2.3, 2);
  const wx = 9.4;
  node(s, wx, gy + 1.0, 2.4, 2.2, "worker", { pt: 14, bold: true });
  arrow(s, wx, gy + 1.5, fx + 4.6, gy + 1.5);
  label(s, fx + 4.65, gy + 1.13, wx - fx - 4.7, 0.32, "bootstrap 토큰", { pt: 12 });
  arrow(s, fx + 4.6, gy + 2.7, wx, gy + 2.7);
  label(s, fx + 4.65, gy + 2.75, wx - fx - 4.7, 0.32, "CA 해시 확인", { pt: 12 });
  bubble(s, fx + 4.6 + 0.35, gy + 1.5, 3);
  bubble(s, fx + 4.6 + 0.35, gy + 2.7, 4);
  figCap(s, n, "kubeadm init 결과물과 join의 양방향 확인", 6.05);
  explainSlide(k, n, "그림 " + n + " 설명 — 서로가 진짜인지 확인함", [
    { h: "PKI 인증서", d: ["CA는 10년, API 서버 인증서는 1년", "SAN에 없는 주소로 접속하면 인증서 검증 실패 → #2-1"] },
    { h: "정적 Pod (Static Pod)", d: ["API 서버 · etcd · 스케줄러 · 컨트롤러 매니저를 kubelet이 파일만 보고 띄움", "- 파일을 고쳐도 다시 띄우기 전엔 옛 값을 씀"] },
    { h: "worker → 클러스터: 토큰", d: ["bootstrap 토큰(기본 24시간)으로 멤버임을 증명"] },
    { h: "worker가 master 확인: CA 해시", d: ["--discovery-token-ca-cert-hash로 진짜 master인지 확인"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "노드 준비(02~04)가 하는 일");
  const n = nextFig();
  const x = MX + 2.2, w = 5.2, bh = 0.8, g = 0.3;
  const st = [
    ["swap off", "kubelet 기본값이 swap을 거부"],
    ["커널 모듈 · sysctl", "ip_forward · br_netfilter"],
    ["containerd", "SystemdCgroup = true"],
    ["kubeadm · kubelet · kubectl", "v1.31 고정 설치"],
  ];
  st.forEach(([h, d], i) => {
    const yy = 1.7 + i * (bh + g);
    node(s, x, yy, w, bh, `${h}\n${d}`, { head: true, pt: 13 });
    if (i < 3) arrow(s, x + w / 2, yy + bh, x + w / 2, yy + bh + g);
    bubble(s, x, yy, i + 1);
  });
  node(s, x + w + 0.8, 1.7 + 3 * (bh + g), 3.2, bh, "골든 이미지에\n미리 구워 둠", { head: true, pt: 12, fill: G4, line: G2 });
  arrow(s, x + w + 0.8, 1.7 + 3 * (bh + g) + bh / 2, x + w, 1.7 + 3 * (bh + g) + bh / 2, { color: G2 });
  figCap(s, n, "노드 준비 순서 — 모든 노드에서 같은 순서로 실행", 6.0);
  explainSlide(k, n, "그림 " + n + " 설명 — 각 설정이 필요한 이유", [
    { h: "swap off", d: ["swap이 켜져 있으면 kubelet이 기본값(failSwapOn)에서 실행을 거부함", "- 메모리 limit · eviction 판단이 swap 때문에 틀어짐"] },
    { h: "커널 모듈 · sysctl", d: ["ip_forward: 노드가 파드 패킷을 중계하려면 필수", "br_netfilter: kube-proxy(iptables) 방식용", "- Cilium이 대신해서 엄밀히는 불필요. 표준 설치 절차대로 켜 둠"] },
    { h: "containerd SystemdCgroup", d: ["kubelet과 containerd가 cgroup을 같은 방식으로 관리해야 안정적"] },
    { h: "kubeadm · kubelet · kubectl v1.31", d: ["골든 이미지면 이 네 단계를 미리 끝내 둔 이미지를 복제만 함"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "kube-proxy와 Cilium — iptables vs eBPF");
  const n = nextFig();
  const lx = MX + 0.3, ly = 1.6;
  label(s, lx, ly, 5.5, 0.32, "(a) iptables: 규칙을 위에서부터 차례로 비교", { pt: 13, bold: true, color: INK, align: "left" });
  ["규칙 1   svc-a → 파드?", "규칙 2   svc-b → 파드?", "규칙 3   svc-c → 파드?", "…   Service 수천 개"].forEach((t, i) => {
    node(s, lx, ly + 0.55 + i * 0.8, 4.6, 0.55, t, { pt: 12, align: "left", margin: 8, dash: i === 3, line: i === 3 ? G2 : INK });
    if (i < 3) arrow(s, lx + 2.3, ly + 1.1 + i * 0.8, lx + 2.3, ly + 1.35 + i * 0.8);
  });
  bubble(s, lx, ly + 0.55, 1);
  bubble(s, lx, ly + 0.55 + 3 * 0.8, 2, { fill: ACC });
  const rx = 6.9;
  label(s, rx, ly, W - MX - rx, 0.32, "(b) eBPF: 해시 맵에서 바로 찾음", { pt: 13, bold: true, color: INK, align: "left" });
  node(s, rx, ly + 1.1, 1.9, 0.95, "패킷\n10.97.x.x:80", { head: true, pt: 12 });
  arrow(s, rx + 1.9, ly + 1.575, rx + 2.6, ly + 1.575);
  node(s, rx + 2.6, ly + 1.1, 2.0, 0.95, "해시 맵 조회\n(커널 안)", { head: true, pt: 12, fill: G4 });
  arrow(s, rx + 4.6, ly + 1.575, rx + 5.2, ly + 1.575);
  node(s, rx + 5.2, ly + 1.1, W - MX - rx - 5.2, 0.95, "파드", { pt: 12, bold: true });
  bubble(s, rx + 2.6, ly + 1.1, 3);
  node(s, rx, ly + 2.6, W - MX - rx, 0.75, "덤: L7(HTTP 메서드 · 경로) 정책 + Hubble 흐름 기록", { pt: 12, line: G2 });
  bubble(s, rx, ly + 2.6, 4);
  figCap(s, n, "Service 주소를 파드로 바꾸는 두 방식", 5.4);
  explainSlide(k, n, "그림 " + n + " 설명 — Service는 서버가 아니라 규칙임", [
    { h: "iptables: 차례로 비교", d: ["Service(ClusterIP)는 \"이 IP로 오면 뒤 파드 중 하나로\"라는 규칙", "kube-proxy 모드: iptables / IPVS(해시) / nftables(1.31 기준 베타)"] },
    { h: "규칙이 수천 개가 되면", d: ["대규모에서는 패킷 처리보다 규칙 갱신 시간이 더 큰 병목"] },
    { h: "eBPF: 해시 맵 조회", d: ["Cilium은 커널 안 해시 맵으로 같은 일을 함", "- kubeadm init 때 kube-proxy를 빼고(--skip-phases) Cilium이 대신"] },
    { h: "덤으로 얻는 것", d: ["L7 정책(HTTP 메서드 · 경로)과 Hubble로 허용 · 차단 흐름 기록"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "막았는데 응답은 어떻게 오나 (지난주 인바운드 질문)");
  const n = nextFig();
  const ax = 2.4, bx = 10.9, top = 1.6, bot = 5.55;
  node(s, ax - 0.8, top, 1.6, 0.5, "파드 A", { pt: 13, bold: true });
  node(s, bx - 0.8, top, 1.6, 0.5, "파드 B", { pt: 13, bold: true });
  const fwx = (ax + bx) / 2;
  node(s, fwx - 1.1, top, 2.2, 0.5, "Cilium (stateful)", { pt: 12, fill: G4, line: G2 });
  [ax, bx].forEach(x => s.addShape(pres.shapes.LINE, { x, y: top + 0.5, w: 0, h: bot - top - 0.5, line: { color: G2, width: 0.75, dashType: "dash" } }));
  s.addShape(pres.shapes.LINE, { x: fwx, y: top + 0.5, w: 0, h: bot - top - 0.5, line: { color: G3, width: 3 } });
  const y1 = 2.7, y2 = 3.85, y3 = 5.0;
  arrow(s, ax, y1, bx, y1);
  label(s, ax + 0.4, y1 - 0.34, fwx - ax - 0.5, 0.28, "새 연결(요청)", { pt: 12, color: INK, bold: true, align: "left" });
  label(s, fwx + 0.1, y1 - 0.34, bx - fwx - 0.2, 0.28, "A Egress · B Ingress 검사", { pt: 11 });
  node(s, fwx + 0.15, y1 + 0.1, 2.2, 0.4, "conntrack에 기록", { pt: 11, fill: G4, line: G2 });
  arrow(s, bx, y2, ax, y2, { color: G2 });
  label(s, ax + 0.4, y2 - 0.34, fwx - ax - 0.5, 0.28, "응답", { pt: 12, color: INK, bold: true, align: "left" });
  label(s, fwx + 0.1, y2 - 0.34, bx - fwx - 0.2, 0.28, "기록된 연결 → 그냥 통과", { pt: 11 });
  arrow(s, bx, y3, ax, y3, { color: ACC });
  label(s, ax + 0.4, y3 - 0.34, fwx - ax - 0.5, 0.28, "B가 먼저 거는 연결", { pt: 12, color: ACC, bold: true, align: "left" });
  label(s, fwx + 0.1, y3 - 0.34, bx - fwx - 0.2, 0.28, "새 연결 → 다시 검사", { pt: 11, color: ACC });
  bubble(s, ax + 0.2, y1 - 0.2, 1);
  bubble(s, ax + 0.2, y2 - 0.2, 2);
  bubble(s, ax + 0.2, y3 - 0.2, 3, { fill: ACC });
  figCap(s, n, "상태 기반 방화벽에서 요청 · 응답 · 새 연결의 처리", 5.85);
  explainSlide(k, n, "그림 " + n + " 설명 — 막히는 건 새로 시작하는 연결뿐", [
    { h: "새 연결(요청)", d: ["기본 차단(default-deny): 명시적으로 허용한 것 외에는 다 막음 (Zero Trust 기본)", "A의 Egress와 B의 Ingress가 둘 다 열려 있어야 통과, 통과하면 conntrack에 기록"] },
    { h: "응답", d: ["Cilium · 클라우드 보안그룹은 상태 기반(stateful)이라 연결을 기억함", "- 내가 보낸 요청의 응답은 이미 열린 연결이라 자동 통과", "- AWS NACL처럼 stateless면 응답 포트도 따로 열어야 함"] },
    { h: "B가 먼저 거는 연결", d: ["내가 먼저 거는 연결은 내 쪽에서 보면 새 연결", "- 그래서 Egress가 필요하고, 상대 Ingress만 열면 안 됨 → httpbin 점선"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "서비스 메시(Istio) — mTLS, 카나리, 서킷 브레이커");
  const n = nextFig();
  const y = 2.5, bh = 1.0;
  group(s, MX, y - 0.4, 2.7, 1.8, "nginx 파드");
  node(s, MX + 0.2, y + 0.05, 1.05, 1.15, "앱", { pt: 12 });
  node(s, MX + 1.45, y + 0.05, 1.05, 1.15, "Envoy\n사이드카", { pt: 11, fill: G4 });
  bubble(s, MX + 1.45, y + 0.05, 1);
  const vx = 4.4;
  node(s, vx, y, 2.4, bh, "httpbin Service\nVirtualService 규칙", { head: true, pt: 12 });
  arrow(s, MX + 2.7, y + 0.5, vx, y + 0.5);
  label(s, MX + 2.7, y + 0.12, vx - MX - 2.7, 0.3, "mTLS", { pt: 11, bold: true });
  bubble(s, vx, y, 2);
  const tx = 8.5;
  node(s, tx, y - 0.45, 2.0, 0.75, "httpbin v1", { pt: 12, bold: true });
  node(s, tx, y + 0.95, 2.0, 0.75, "httpbin v2", { pt: 12, bold: true });
  path(s, [[vx + 2.4, y + 0.3], [7.4, y + 0.3], [7.4, y - 0.075], [tx, y - 0.075]]);
  path(s, [[vx + 2.4, y + 0.7], [7.4, y + 0.7], [7.4, y + 1.325], [tx, y + 1.325]]);
  label(s, 7.5, y - 0.4, 1.0, 0.28, "80%", { pt: 11, bold: true });
  label(s, 7.5, y + 1.37, 1.0, 0.28, "20%", { pt: 11, bold: true });
  node(s, 11.0, y + 0.0, W - MX - 11.0, 1.25, "DestinationRule\n5xx 3번 연속 →\n30초부터 격리", { head: true, pt: 12, line: ACC });
  bubble(s, 11.0, y, 3);
  seg(s, tx + 2.0, y - 0.075, 10.75, y - 0.075, { color: G2 }, false);
  seg(s, tx + 2.0, y + 1.325, 10.75, y + 1.325, { color: G2 }, false);
  seg(s, 10.75, y - 0.075, 10.75, y + 1.325, { color: G2 }, false);
  seg(s, 10.75, y + 0.625, 11.0, y + 0.625, { color: G2 }, false);
  label(s, vx, y + bh + 0.1, 2.4, 0.3, "x-canary: true → v2 고정", { pt: 11 });
  figCap(s, n, "dev의 Istio 설정 — 요청 단위로 나누고, 에러 내는 파드는 잠시 뺌", 4.75);
  explainSlide(k, n, "그림 " + n + " 설명 — 앱 코드 수정 없이 통신 기능을 더함", [
    { h: "사이드카와 mTLS", d: ["파드 옆에 Envoy 프록시(사이드카)를 붙임", "mTLS: 양쪽이 서로 인증서를 확인함", "- \"같은 클러스터니 믿는다\"를 버리는 것"] },
    { h: "카나리 (VirtualService)", d: ["지난주 Canary와 같은 개념", "- 다만 파드 개수와 상관없이 요청 단위 비율(80/20)로 나눔", "x-canary: true 헤더면 v2로 고정"] },
    { h: "서킷 브레이커 (DestinationRule)", d: ["이상치 격리(outlierDetection) + 연결 제한(connectionPool)", "- 격리는 될 때마다 30초 → 60초 → 90초로 늘어남"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "HPA — 자동으로 늘리고 줄이는 제어 루프");
  const n = nextFig();
  const x1 = MX + 1.5, x2 = 7.2, y1 = 1.7, y2 = 3.8, bw = 3.2, bh = 0.95;
  node(s, x1, y1, bw, bh, "metrics-server\nCPU 사용량", { head: true, pt: 13 });
  node(s, x2, y1, bw, bh, "HPA 컨트롤러\n15초마다 계산", { head: true, pt: 13, fill: G4 });
  node(s, x2, y2, bw, bh, "Deployment\nreplicas 변경", { head: true, pt: 13 });
  node(s, x1, y2, bw, bh, "파드 N개\n부하 처리", { head: true, pt: 13 });
  arrow(s, x1 + bw, y1 + bh / 2, x2, y1 + bh / 2);
  arrow(s, x2 + bw / 2, y1 + bh, x2 + bw / 2, y2);
  arrow(s, x2, y2 + bh / 2, x1 + bw, y2 + bh / 2);
  arrow(s, x1 + bw / 2, y2, x1 + bw / 2, y1 + bh);
  bubble(s, x1, y1, 1);
  bubble(s, x2, y1, 2);
  bubble(s, x2, y2, 3);
  label(s, x1 + 0.35, y2 + bh + 0.25, x2 + bw - x1 - 0.35, 0.35, "필요 개수 = 올림(현재 개수 × 현재 사용률 ÷ 목표 사용률)", { pt: 13, color: INK, align: "left" });
  label(s, x1 + 0.35, y2 + bh + 0.62, x2 + bw - x1 - 0.35, 0.3, "예: 3개 × 80% ÷ 50% = 4.8 → 5개", { pt: 12, align: "left" });
  bubble(s, x1 + 0.1, y2 + bh + 0.42, 4);
  figCap(s, n, "HPA 제어 루프", 6.2);
  explainSlide(k, n, "그림 " + n + " 설명 — 늘리기 · 줄이기 모두 HPA", [
    { h: "metrics-server", d: ["파드의 CPU 사용량을 모음", "- 사용률은 limit이 아니라 CPU request 대비"] },
    { h: "HPA 컨트롤러", d: ["15초마다 필요한 개수를 계산", "목표와 차이가 ±10% 안이면 무시"] },
    { h: "Deployment replicas 변경", d: ["줄이기 전 관찰 시간은 기본 5분", "- 이 프로젝트는 축소 120초 · 확장 30초로 줄여 둠", "바닥선은 minReplicas"] },
    { h: "계산식", d: ["목표 50%에서 3개가 80%를 쓰면 5개로 늘림"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "PDB — drain할 때 한꺼번에 내려가지 않게");
  const n = nextFig();
  const y = 2.0, bh = 1.0;
  node(s, MX + 0.3, y, 2.3, bh, "kubectl drain\n노드 비우기", { head: true, pt: 13, fill: G4, line: G2 });
  node(s, 3.6, y, 2.4, bh, "eviction 요청\n파드마다", { head: true, pt: 13 });
  node(s, 7.0, y - 0.05, 2.0, 1.1, "PDB\n최소 개수?", { shape: pres.shapes.DIAMOND, pt: 12 });
  node(s, 10.0, y, W - MX - 10.0, bh, "허용\n다른 노드에 새로 뜸", { head: true, pt: 13 });
  arrow(s, MX + 2.6, y + bh / 2, 3.6, y + bh / 2);
  arrow(s, 6.0, y + bh / 2, 7.0, y + bh / 2);
  arrow(s, 9.0, y + bh / 2, 10.0, y + bh / 2);
  label(s, 9.0, y + 0.12, 1.0, 0.28, "지킴", { pt: 11 });
  bubble(s, MX + 0.3, y, 1);
  bubble(s, 7.0 + 1.0, y - 0.05, 2);
  // 함정
  const ty = 4.0;
  path(s, [[8.0, y + 1.05], [8.0, ty]], { color: ACC });
  label(s, 8.1, y + 1.3, 1.6, 0.28, "어김", { pt: 11, color: ACC, align: "left" });
  node(s, 5.6, ty, 4.8, 1.1, "거절 → 재시도 반복\n파드 1개 + \"최소 1개\"면 영원히 못 끝남", { head: true, pt: 12, line: ACC, color: ACC });
  bubble(s, 5.6, ty, 3, { fill: ACC });
  node(s, MX + 0.3, ty, 4.4, 1.1, "적용 안 되는 경우\nHPA 축소 · 롤링 업데이트", { head: true, pt: 12, line: G2, dash: true, color: G1 });
  bubble(s, MX + 0.3, ty, 4);
  figCap(s, n, "자발적 중단(drain)과 PDB 검사 — 빨간 경로는 이 프로젝트의 함정", 5.55);
  explainSlide(k, n, "그림 " + n + " 설명 — 자발적 중단에만 걸리는 안전장치", [
    { h: "drain", d: ["노드 점검 · 교체 전에 파드를 비우는 작업 (자발적 중단)"] },
    { h: "PDB 검사", d: ["동시에 내려갈 수 있는 개수를 제한함", "- 이 프로젝트: nginx 최소 2개, 나머지 최소 1개"] },
    { h: "함정: 파드 1개에 최소 1개", d: ["redis · postgres · rabbitmq · keycloak은 파드가 1개인데 \"최소 1개\"를 걺", "- 하나도 못 내리니 drain이 영원히 안 끝남 → #4"] },
    { h: "PDB가 안 막는 것", d: ["HPA 축소와 롤링 업데이트에는 적용 안 됨"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "골든 이미지 — 설치 단계를 미리 구워 둠");
  const n = nextFig();
  const r1 = 2.1, r2 = 3.9, bh = 0.85;
  node(s, MX + 0.3, r1, 2.6, bh, "ubuntu:latest", { pt: 13 });
  node(s, 3.9, r1, 3.6, bh, "VM마다 apt 설치 × 10\n(02~04 실행)", { head: true, pt: 12 });
  node(s, 8.5, r1, W - MX - 8.5, bh, "45~60분", { pt: 14, bold: true });
  node(s, MX + 0.3, r2, 2.6, bh, "k8s-golden", { pt: 13, bold: true, fill: G4 });
  node(s, 3.9, r2, 3.6, bh, "복제만\n(02~04 생략 · 이미지 미리 받음)", { head: true, pt: 12, fill: G4 });
  node(s, 8.5, r2, W - MX - 8.5, bh, "15~20분", { pt: 14, bold: true, fill: G4 });
  [r1, r2].forEach(r => { arrow(s, MX + 2.9, r + bh / 2, 3.9, r + bh / 2); arrow(s, 7.5, r + bh / 2, 8.5, r + bh / 2); });
  bubble(s, MX + 0.3, r1, 1);
  bubble(s, MX + 0.3, r2, 2);
  bubble(s, 8.5, r2, 3);
  label(s, 8.5, r2 + bh + 0.1, W - MX - 8.5, 0.28, "스크립트에 적힌 예상치", { pt: 11 });
  figCap(s, n, "노드 준비 경로 비교 — 골든 이미지는 02~04를 건너뜀", 5.5);
  explainSlide(k, n, "그림 " + n + " 설명 — 빨라지는 대신 버전이 고정됨", [
    { h: "기본 경로", d: ["base 이미지 ubuntu:latest에서 VM 10대가 각자 apt 설치"] },
    { h: "골든 이미지 경로", d: ["다 깔아 둔 VM 이미지를 한 번 만들고 복제", "Cilium · K8s 컨테이너 이미지도 미리 받아 둠 (build-golden-image.sh)"] },
    { h: "설치 시간과 트레이드오프", d: ["45~60분 → 15~20분 (스크립트에 적힌 예상치)", "버전이 고정됨 → 보안 패치 때 다시 구워야 함", "- Helm 설치는 버전 미지정이라 실제 Cilium이 미리 받은 1.16.5와 다를 수 있음"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "Terraform — 17단계 중 일부만 모듈로");
  const n = nextFig();
  const tx = MX + 1.0, r1 = 2.1, r2 = 3.9, bh = 0.9, mw = 2.9, mg = 0.8;
  ["tart-vm", "k8s-cluster", "helm-releases"].forEach((m, i) => {
    const x = tx + i * (mw + mg);
    node(s, x, r1, mw, bh, m, { pt: 14, bold: true });
    if (i < 2) arrow(s, x + mw, r1 + bh / 2, x + mw + mg, r1 + bh / 2);
    arrow(s, x + mw / 2, r1 + bh, x + mw / 2, r2);
    if (i === 0) bubble(s, x, r1, 1);
  });
  node(s, tx, r2, 2 * mw + mg, bh, "null_resource + local-exec → Bash 스크립트 호출", { pt: 13, fill: G4 });
  node(s, tx + 2 * (mw + mg), r2, mw, bh, "helm_release\n(공식 Helm Provider)", { head: true, pt: 13, fill: G4 });
  bubble(s, tx, r2, 2);
  bubble(s, tx + 2 * (mw + mg), r2, 3);
  label(s, tx + 0.3, r1 - 0.42, 3 * mw + 2 * mg - 0.3, 0.3, "01~08 담당 (main.tf의 module vms · k8s · helm)", { pt: 11, align: "left" });
  const r3 = 5.2, hw3 = (3 * mw + 2 * mg - 0.3) / 2;
  node(s, tx, r3, hw3, 0.75, "11 · 12 (HPA · Istio)\nmain.tf의 null_resource가 스크립트 호출", { head: true, pt: 12, fill: G4 });
  node(s, tx + hw3 + 0.3, r3, hw3, 0.75, "09 · 10 · 13~17\nTerraform에 없음 (install.sh만)", { head: true, pt: 12, line: ACC, dash: true, color: ACC });
  bubble(s, tx, r3, 4);
  bubble(s, tx + hw3 + 0.3, r3, 5, { fill: ACC });
  figCap(s, n, "Terraform 범위 — 01~08은 모듈, 11 · 12는 null_resource, 나머지는 install.sh에만 있음", 6.2);
  explainSlide(k, n, "그림 " + n + " 설명 — Terraform은 체인 일부만 다룸", [
    { h: "모듈 순서 (01~08)", d: ["tart-vm → k8s-cluster → helm-releases 순으로 의존"] },
    { h: "VM · 클러스터 단계", d: ["Tart용 Terraform Provider가 없음", "- 그래서 null_resource + local-exec로 Bash를 부름"] },
    { h: "Helm 차트 단계", d: ["공식 Helm Provider의 helm_release를 씀", "지난주 DR(Terraform + Ansible)과 비교하면 Ansible 자리를 scripts/lib/*.sh가 대신함"] },
    { h: "11 · 12는 null_resource", d: ["main.tf가 11-install-hpa.sh · 12-install-istio.sh를 직접 부름"] },
    { h: "Terraform에 없는 단계", d: ["09 알림 · 10 네트워크 정책 · 13~17 시크릿 · 정책 · 백업 · 쿼터 · Harbor", "- terraform apply만으로는 install.sh와 같은 결과가 안 나옴"] },
  ]);
}
{
  const k = "Background";
  const s = slide(k, "etcd 스냅샷 vs Velero — 무엇이 백업되나");
  const n = nextFig();
  const colW = 5.6, lx = MX, rx = MX + colW + 0.93, y = 1.7;
  group(s, lx, y, colW, 3.6, "etcd 스냅샷 (전체 백업)");
  node(s, lx + 0.3, y + 0.55, colW - 0.6, 0.9, "K8s 오브젝트 전체\n복원하면 클러스터 전체가 그 시점으로", { head: true, pt: 12 });
  node(s, lx + 0.3, y + 1.7, (colW - 0.8) / 2, 0.8, "PV 안의 데이터", { pt: 12, dash: true, line: ACC, color: ACC });
  node(s, lx + 0.5 + (colW - 0.8) / 2, y + 1.7, (colW - 0.8) / 2, 0.8, "인증서 (pki)", { pt: 12, dash: true, line: ACC, color: ACC });
  label(s, lx + 0.3, y + 2.7, colW - 0.6, 0.3, "일부만 골라 복원하기 어려움", { pt: 11 });
  bubble(s, lx + 0.3, y + 0.55, 1);
  bubble(s, lx + 0.3, y + 1.7, 2, { fill: ACC });
  group(s, rx, y, colW, 3.6, "Velero (필요한 것만 덤프)");
  node(s, rx + 0.3, y + 0.55, colW - 0.6, 0.9, "리소스 YAML\n네임스페이스 단위 · 다른 클러스터로 이전 가능", { head: true, pt: 12 });
  node(s, rx + 0.3, y + 1.7, (colW - 0.8) / 2, 0.8, "볼륨 (따로 켜야 함)\nCSI 스냅샷 등", { pt: 11, dash: true, line: ACC, color: ACC });
  node(s, rx + 0.5 + (colW - 0.8) / 2, y + 1.7, (colW - 0.8) / 2, 0.8, "S3 호환 저장소", { pt: 12, fill: G4 });
  label(s, rx + 0.3, y + 2.7, colW - 0.6, 0.3, "자기가 설치된 클러스터만 백업함", { pt: 11 });
  bubble(s, rx + 0.3, y + 0.55, 3);
  bubble(s, rx + 0.5 + (colW - 0.8) / 2, y + 1.7, 4);
  legend(s, MX, 5.55, [{ kind: "box", dash: true, color: ACC, text: "빠지거나 따로 켜야 하는 것" }], 5);
  figCap(s, n, "두 백업의 범위 — 실선은 포함, 점선은 빠지거나 따로 켜야 함", 6.1);
  explainSlide(k, n, "그림 " + n + " 설명 — 전체 백업 vs 필요한 테이블만 덤프", [
    { h: "etcd 스냅샷: 오브젝트 전체", d: ["복원하면 클러스터 전체가 그 시점으로 돌아감", "지난주 비유로는 전체 백업"] },
    { h: "etcd 스냅샷에서 빠지는 것", d: ["PV 안의 데이터와 인증서(/etc/kubernetes/pki)는 안 들어감 → 따로 백업"] },
    { h: "Velero: 리소스 YAML", d: ["네임스페이스 단위로 골라 복원하거나 다른 클러스터로 옮김", "지난주 비유로는 필요한 테이블만 덤프"] },
    { h: "Velero 저장소", d: ["S3 호환 저장소가 있어야 함", "- 이 프로젝트에는 저장소(MinIO)가 없어 둘 다 복원은 안 해 봄 → #4"] },
  ]);
}

// ════════════════════════════════════════════════════════════
// #2 트러블슈팅
section("#2 트러블슈팅");
{
  const k = "#2 트러블슈팅 1";
  const s = slide(k, "재부팅하면 클러스터가 네 군데서 동시에 깨짐");
  const n = nextFig();
  const sx = MX, sw = 2.4, y0 = 1.8, rowH = 0.9;
  node(s, sx, y0 + 1.15, sw, 1.0, "VM IP 변경\n(DHCP · Mac 재부팅)", { head: true, pt: 12, fill: G4 });
  bubble(s, sx, y0 + 1.15, 1);
  const cx = 3.9, cw = 4.1, ex = 9.0, ew = W - MX - ex;
  const rows = [
    ["API 서버 인증서 SAN", "kubectl 인증서 에러"],
    ["정적 Pod (API 서버 등)", "고쳐도 옛 값 유지"],
    ["worker kubelet.conf", "worker NotReady"],
    ["Cilium KUBERNETES_SERVICE_HOST", "파드 네트워크 · CoreDNS 실패"],
  ];
  const jx = 3.4;
  seg(s, sx + sw, y0 + 1.65, jx, y0 + 1.65, {}, false);
  seg(s, jx, y0 + 0.33, jx, y0 + 3 * rowH + 0.33, {}, false);
  rows.forEach(([c, e], i) => {
    const y = y0 + i * rowH;
    arrow(s, jx, y + 0.33, cx, y + 0.33);
    node(s, cx, y, cw, 0.66, c, { pt: 12, align: "left", margin: 20 });
    arrow(s, cx + cw, y + 0.33, ex, y + 0.33, { color: ACC });
    node(s, ex, y, ew, 0.66, e, { pt: 12, line: ACC, color: ACC });
    bubble(s, cx, y, i + 2);
  });
  label(s, cx, y0 + 4 * rowH - 0.05, cw, 0.28, "옛 IP가 남은 곳", { pt: 11 });
  label(s, ex, y0 + 4 * rowH - 0.05, ew, 0.28, "증상", { pt: 11, color: ACC });
  figCap(s, n, "IP 하나가 바뀌면 인증서 · 프로세스 · 노드 설정 · CNI 네 층이 깨짐", 5.85);
  explainSlide(k, n, "그림 " + n + " 설명 — 해결은 했지만 원인은 그대로", [
    { h: "원인: VM IP 변경", d: ["Tart VM은 DHCP라 Mac을 재부팅하면 IP가 바뀔 수 있음", "해결: fix-cluster-ip-drift.sh가 네 곳을 차례로 검사 · 수정", "- 남은 숙제: 원인은 그대로 → VM 고정 IP, control-plane-endpoint에 DNS 이름"] },
    { h: "API 서버 인증서 SAN", d: ["SAN에 새 IP가 없어 kubectl이 인증서 에러", "- boot/02가 --service-cidr 누락 → SAN에 자기 Service IP 대신 10.96.0.1이 들어감 (2.5단계가 보정)"] },
    { h: "정적 Pod", d: ["매니페스트를 고쳐도 다시 띄우기 전엔 옛 값을 씀 → 재기동"] },
    { h: "worker kubelet.conf", d: ["옛 master IP를 보고 있어 worker가 NotReady"] },
    { h: "Cilium API 주소", d: ["k8sServiceHost로 master IP를 박아 둬서 같이 깨짐 → #2-3", "- 옛 IP가 더 남는 곳: cluster-info(새 join 깨짐), Harbor 설정, Cilium Helm 값"] },
  ], { cols: 2 });
}
{
  const k = "#2 트러블슈팅 2";
  const s = slide(k, "Keycloak이 40번 넘게 재시작함 — 원인 세 개가 겹침");
  const n = nextFig();
  node(s, MX, 1.6, CW, 0.55, "증상: dev의 Keycloak 파드가 CrashLoopBackOff, 로그에 DB Connection reset", { pt: 13, fill: G4, line: G2 });
  const steps = [["DNS", null], ["TCP", null], ["사이드카", "mTLS 불일치\nSTRICT인데 postgres행\nDestinationRule은 DISABLE"], ["네트워크 정책", "Egress 누락\nKeycloak → postgres\n5432를 안 열었음"], ["프로브", "헬스 체크 포트\n8080 → 9000\n(Keycloak 25부터)"]];
  const nn = steps.length, gap = 0.45, bw = (CW - gap * (nn - 1)) / nn, y = 2.75;
  let b = 2;
  steps.forEach(([t, cause], i) => {
    const x = MX + i * (bw + gap);
    node(s, x, y, bw, 0.7, t, { pt: 13, bold: true, line: cause ? ACC : INK, lw: cause ? 1.25 : 0.75 });
    if (i < nn - 1) arrow(s, x + bw, y + 0.35, x + bw + gap, y + 0.35);
    if (cause) {
      arrow(s, x + bw / 2, y + 0.7, x + bw / 2, y + 1.1, { color: ACC });
      node(s, x, y + 1.1, bw, 1.3, cause, { pt: 12, head: true, line: ACC });
      bubble(s, x, y + 1.1, b++, { fill: ACC });
    }
  });
  bubble(s, MX, y, 1);
  label(s, MX, y + 0.8, 2 * bw + gap, 0.3, "→ 확인 순서대로 하나씩 지워 감", { pt: 11, align: "left" });
  figCap(s, n, "확인 순서와 그 과정에서 찾은 원인 세 개", 5.45);
  explainSlide(k, n, "그림 " + n + " 설명 — 하나만 고치면 \"왜 아직도 안 되지\"에서 헤맴", [
    { h: "확인 순서", d: ["DNS → TCP → 사이드카 → 네트워크 정책 → 프로브 순으로 하나씩 지워 감"] },
    { h: "mTLS 불일치", d: ["네임스페이스는 STRICT인데 postgres로 가는 DestinationRule은 DISABLE", "해결: Keycloak · postgres는 사이드카 주입 제외"] },
    { h: "Egress 누락", d: ["Keycloak → postgres 5432 Egress를 안 열었음", "해결: Egress 정책 추가", "- 같은 실수가 httpbin에 그대로 남음 → 고친 내용을 다른 앱에도 맞춰 봐야 했음"] },
    { h: "헬스 체크 포트 변경", d: ["Keycloak 25부터 헬스 체크가 관리 포트 9000으로 이동", "해결: 프로브 포트 9000, 이미지 태그 26.1로 고정"] },
  ]);
}
{
  const k = "#2 트러블슈팅 3";
  const s = slide(k, "Cilium이 API 서버에 못 붙음 — 닭과 달걀");
  const n = nextFig();
  const x1 = MX + 1.6, x2 = 7.4, y1 = 1.7, y2 = 3.6, bw = 3.4, bh = 0.95;
  node(s, x1, y1, bw, bh, "Cilium 기동", { pt: 14, bold: true });
  node(s, x2, y1, bw, bh, "API 서버 접속 필요\n10.96.0.1:443", { head: true, pt: 13 });
  node(s, x2, y2, bw, bh, "Service IP 라우팅\n필요", { head: true, pt: 13 });
  node(s, x1, y2, bw, bh, "그 라우팅은\nCilium이 만듦", { head: true, pt: 13 });
  const red = { color: ACC };
  arrow(s, x1 + bw, y1 + bh / 2, x2, y1 + bh / 2, red);
  arrow(s, x2 + bw / 2, y1 + bh, x2 + bw / 2, y2, red);
  arrow(s, x2, y2 + bh / 2, x1 + bw, y2 + bh / 2, red);
  arrow(s, x1 + bw / 2, y2, x1 + bw / 2, y1 + bh, red);
  label(s, x1 + bw, (y1 + y2 + bh) / 2 - 0.2, x2 - x1 - bw, 0.4, "순환", { pt: 14, bold: true, color: ACC });
  bubble(s, x1, y1, 1);
  bubble(s, x2, y1, 2);
  bubble(s, x1, y2, 3, { fill: ACC });
  node(s, x1, y2 + bh + 0.5, x2 + bw - x1, 0.7, "해결: k8sServiceHost = master IP, k8sServicePort = 6443 (Service IP 우회)", { pt: 13, fill: G4 });
  bubble(s, x1, y2 + bh + 0.5, 4);
  figCap(s, n, "kube-proxy 없이 init했을 때의 순환 의존과 우회", 6.1);
  explainSlide(k, n, "그림 " + n + " 설명 — 원래 kube-proxy가 하던 일을 누가 먼저 하나", [
    { h: "증상", d: ["kube-proxy 없이 init 후 Cilium 설치 → 10.96.0.1:443 타임아웃으로 무한 재시작"] },
    { h: "API 서버 접속", d: ["Cilium은 API 서버에 붙어야 뜰 수 있는데, 그 주소가 Service IP"] },
    { h: "순환", d: ["Service IP로 가는 길은 원래 kube-proxy가 만듦", "kube-proxy를 뺐으니 Cilium이 만들어야 하는데, Cilium은 아직 못 뜸"] },
    { h: "우회와 대가", d: ["Service IP 대신 master IP:6443으로 직접 붙게 설정", "- 이 설정 때문에 IP가 바뀌면 Cilium도 같이 깨짐 → #2-1의 Cilium 항목"] },
  ]);
}

// ════════════════════════════════════════════════════════════
// #3 고려한 점
section("#3 고려한 점");
{
  const k = "#3 고려한 점";
  const s = slide(k, "예측한 문제점과 해결책, 그리고 지금 수준");
  const n = nextFig();
  const top = 1.95, rh = 0.62, g = 0.14;
  const c1 = MX + 0.45, w1 = 2.1, c2 = 3.4, w2 = 3.7, c3 = 7.6, w3 = 2.9, c4 = 11.0, w4 = W - MX - 11.0;
  label(s, c1, 1.55, w1, 0.3, "고려한 점", { pt: 11, bold: true });
  label(s, c2, 1.55, w2, 0.3, "예측한 문제점", { pt: 11, bold: true });
  label(s, c3, 1.55, w3, 0.3, "해결책", { pt: 11, bold: true });
  label(s, c4, 1.55, w4, 0.3, "지금 수준", { pt: 11, bold: true });
  const R = [
    ["재현성", "깨지면 똑같이 못 만듦", "SSoT + 단계별 재실행", "부분"],
    ["관제 분리", "서비스 장애 때 모니터링도 먹통", "관제는 platform에만", "부분"],
    ["기본 차단", "파드 하나가 털리면 DB까지", "default-deny + 경로별 허용", "부분"],
    ["재부팅 복구", "켤 때마다 클러스터가 깨짐", "boot.sh + drift 복구", "됨"],
    ["관측 부하", "자주 물으면 그 자체가 부하", "5초 / 30초 주기 분리", "됨\n(수집 겹침 가능성 남음)"],
  ];
  R.forEach(([a, b2, c, d], i) => {
    const y = top + i * (rh + g);
    node(s, c1, y, w1, rh, a, { pt: 13, bold: true, fill: G4, line: G2 });
    node(s, c2, y, w2, rh, b2, { pt: 12 });
    node(s, c3, y, w3, rh, c, { pt: 12 });
    const ok = d.startsWith("됨");
    node(s, c4, y, w4, rh, d, { pt: d.includes("\n") ? 11 : 13, head: d.includes("\n"), bold: !d.includes("\n"), line: ok ? INK : ACC, color: ok ? INK : ACC, dash: !ok });
    arrow(s, c1 + w1, y + rh / 2, c2, y + rh / 2);
    arrow(s, c2 + w2, y + rh / 2, c3, y + rh / 2);
    arrow(s, c3 + w3, y + rh / 2, c4, y + rh / 2);
    bubble(s, c1, y, i + 1);
  });
  legend(s, MX, 5.9, [{ kind: "box", dash: true, color: ACC, text: "부분 — 원칙은 세웠지만 빈 곳이 남음" }], 6);
  figCap(s, n, "설계 때 고려한 점 — 문제 예측 → 해결책 → 지금 수준", 6.4);
  explainSlide(k, n, "그림 " + n + " 설명 — 원칙은 세웠고, 세 가지는 빈 곳이 남음", [
    { h: "재현성", d: ["설정은 clusters.json 한 곳, 단계별 스크립트로 실패한 단계부터 재실행", "- 버전 고정이 없어 같은 결과는 보장 못 함"] },
    { h: "관제 분리", d: ["모니터링 · CI/CD · 레지스트리 · 백업은 platform에만", "- 다른 클러스터 수집은 아직 안 이어짐"] },
    { h: "기본 차단", d: ["기본 차단(default-deny) 후 필요한 길만 파일 하나씩 허용", "- httpbin Egress 누락"] },
    { h: "재부팅 복구", d: ["boot.sh + IP drift 복구 스크립트로 복구는 됨", "- 부팅마다 잠깐 끊김"] },
    { h: "관측 부하", d: ["자주 바뀌는 건 5초, 덜 바뀌는 건 30초 주기로 수집 → 동작함", "- 단, SSH 타임아웃(8초)이 노드 루프 주기보다 길어 수집이 겹칠 가능성 남음"] },
  ], { cols: 2 });
}

// ════════════════════════════════════════════════════════════
// #4 부족한 점
section("#4 아직 부족한 점");
{
  const k = "#4 아직 부족한 점 (1)";
  const s = slide(k, "RPO — 하루 1회 스냅샷이면 최악 약 24시간을 잃음");
  const n = nextFig();
  const tx = MX + 0.3, tw = CW - 0.6, ty = 3.2;
  const x = h => tx + (h / 48) * tw;
  s.addShape(pres.shapes.LINE, { x: tx, y: ty, w: tw, h: 0, line: { color: INK, width: 1, endArrowType: "triangle" } });
  [0, 6, 12, 18, 24, 30, 36, 42].forEach(h => {
    s.addShape(pres.shapes.LINE, { x: x(h), y: ty - 0.06, w: 0, h: 0.12, line: { color: INK, width: 0.75 } });
    label(s, x(h) - 0.4, ty + 0.12, 0.8, 0.26, `${String(h % 24).padStart(2, "0")}시`, { pt: 11 });
  });
  [2, 26].forEach(h => {
    s.addShape(pres.shapes.OVAL, { x: x(h) - 0.08, y: ty - 0.08, w: 0.16, h: 0.16, fill: { color: INK }, line: { color: INK } });
    label(s, x(h) - 0.8, ty - 0.5, 1.6, 0.28, "etcd 스냅샷", { pt: 11, color: INK });
  });
  bubble(s, x(2), ty - 0.85, 1);
  const fh = 23;
  s.addShape(pres.shapes.LINE, { x: x(fh), y: ty - 0.3, w: 0, h: 0.6, line: { color: ACC, width: 1.5 } });
  label(s, x(fh) - 1.2, ty - 0.62, 1.15, 0.28, "장애 (23시)", { pt: 11, color: ACC, align: "right" });
  bubble(s, x(fh), ty - 0.85, 2, { fill: ACC });
  path(s, [[x(2), ty + 0.7], [x(fh), ty + 0.7]], { color: ACC });
  seg(s, x(2), ty + 0.58, x(2), ty + 0.82, { color: ACC }, false);
  label(s, x(2), ty + 0.78, x(fh) - x(2), 0.3, "잃는 데이터 21시간 — 다음 스냅샷 직전이면 약 24시간", { pt: 12, color: ACC, bold: true });
  bubble(s, (x(2) + x(fh)) / 2 - 2.6, ty + 0.7, 3, { fill: ACC });
  label(s, MX, 4.45, CW, 0.3, "단, 스냅샷이 실제로 만들어진다는 가정 (etcdctl 설치 단계 없음 → 그림 26)", { pt: 12, color: ACC });
  figCap(s, n, "하루 1회(02시) etcd 스냅샷일 때의 RPO — 최악은 약 24시간", 5.0);
  explainSlide(k, n, "그림 " + n + " 설명 — 목표 없이 걸어 둔 백업 주기", [
    { h: "etcd 스냅샷 매일 02시", d: ["각 master에서 cron으로 etcdctl snapshot save, 최근 5개 보관"] },
    { h: "장애 시점", d: ["예: 23시에 장애 → 마지막 스냅샷은 21시간 전"] },
    { h: "RPO (잃는 데이터 시간)", d: ["하루 1회면 최악 약 24시간", "- 단, 스냅샷이 실제로 만들어진다는 가정 (etcdctl 설치 단계 없음)", "RTO / RPO 목표 자체가 없음", "- 다음: 목표부터 정하고 지난주처럼 실측"] },
  ]);
}
{
  const k = "#4 아직 부족한 점 (1)";
  const s = slide(k, "백업 · DR — 걸어는 뒀지만 복구는 증명 못 함");
  const n = nextFig();
  const r1 = 1.9, r2 = 3.55, bh = 0.85, bw = 2.5, gap = 0.55;
  const X = i => MX + 0.3 + i * (bw + gap);
  // etcd 경로
  node(s, X(0), r1, bw, bh, "etcd cron\n매일 02시", { head: true, pt: 12 });
  node(s, X(1), r1, bw, bh, "etcdctl\n설치 단계 없음", { head: true, pt: 12, line: ACC, dash: true, color: ACC });
  node(s, X(2), r1, bw, bh, "master 자기 디스크\n(VM과 같이 사라짐)", { head: true, pt: 12, line: ACC, color: ACC });
  node(s, X(3), r1, W - MX - X(3), bh, "복원 훈련\n없음", { head: true, pt: 12, line: ACC, dash: true, color: ACC });
  // Velero 경로
  node(s, X(0), r2, bw, bh, "Velero 스케줄\n03시 · 매시간", { head: true, pt: 12 });
  node(s, X(1), r2, bw, bh, "적용 실패해도\n|| true로 성공 처리", { head: true, pt: 12, line: ACC, color: ACC });
  node(s, X(2), r2, bw, bh, "저장소 MinIO\n배포 안 됨", { head: true, pt: 12, line: ACC, dash: true, color: ACC });
  node(s, X(3), r2, W - MX - X(3), bh, "백업 불가\n매시간 대상 demo는 dev", { head: true, pt: 12, line: ACC, color: ACC });
  [r1, r2].forEach(r => { for (let i = 0; i < 3; i++) arrow(s, X(i) + bw, r + bh / 2, X(i + 1), r + bh / 2, i ? { color: ACC } : {}); });
  bubble(s, X(1), r1, 1, { fill: ACC });
  bubble(s, X(2), r1, 2, { fill: ACC });
  bubble(s, X(1), r2, 3, { fill: ACC });
  bubble(s, X(2), r2, 4, { fill: ACC });
  bubble(s, X(3), r1, 5, { fill: ACC });
  label(s, MX, r1 - 0.42, 4, 0.3, "etcd 스냅샷 경로", { pt: 12, bold: true, align: "left", color: INK });
  label(s, MX, r2 - 0.42, 4, 0.3, "Velero 경로", { pt: 12, bold: true, align: "left", color: INK });
  legend(s, MX, 4.85, [{ kind: "box", dash: true, color: ACC, text: "없는 단계" }, { kind: "box", color: ACC, text: "있지만 문제가 있는 단계" }], 5);
  figCap(s, n, "두 백업 경로의 끊긴 곳 — 백업이 실제로 남는지 확인된 경로가 없음", 5.75);
  explainSlide(k, n, "그림 " + n + " 설명 — 지금과 다음 할 일", [
    { h: "etcdctl 설치 단계 없음", d: ["지금: cron은 등록되지만 etcdctl이 없어 성공 여부 미확인, 실패해도 경고만", "다음: etcdctl 설치"] },
    { h: "master 자기 디스크에 저장", d: ["지금: VM이 날아가면 백업도 같이 날아감", "다음: pki까지 같이 백업해 호스트로 복사"] },
    { h: "Velero 스케줄 실패를 성공 처리", d: ["지금: 적용이 실패해도 || true로 넘어감", "다음: 백업 성공 여부를 확인하는 단계 추가"] },
    { h: "MinIO 없음", d: ["지금: 저장소가 없어 백업 자체가 불가, 매시간 대상 demo는 dev에 있음", "다음: MinIO 배포, dev에도 Velero 설치"] },
    { h: "복원 훈련 없음", d: ["지금: 복원 명령은 설치 끝에 안내 문구로만 출력", "다음: etcd 스냅샷으로 dev를 실제 복원하고 RTO 측정"] },
  ], { cols: 2 });
}
{
  const k = "#4 아직 부족한 점 (2)";
  const s = slide(k, "네트워크 · 보안 · 관제 · 배포 — 설정은 있는데 안 이어진 곳");
  const n = nextFig();
  const py = 1.65, ph = 3.7;
  const px = MX, pw = 4.6;
  group(s, px, py, pw, ph, "platform");
  const pn = [["Prometheus", 0.55], ["ArgoCD", 1.35], ["Alertmanager", 2.15], ["Sealed Secrets 컨트롤러", 2.95]];
  pn.forEach(([t, oy]) => node(s, px + 0.3, py + oy, 2.6, 0.6, t, { pt: 12 }));
  node(s, px + pw - 1.3, py + 2.15, 1.1, 0.6, "webhook\nlogger", { pt: 10, fill: G4, line: G2 });
  arrow(s, px + 2.9, py + 2.45, px + pw - 1.3, py + 2.45);
  const dx = 8.0, dw = W - MX - dx;
  group(s, dx, py, dw, ph, "dev");
  node(s, dx + 0.3, py + 0.55, dw - 0.6, 0.6, "앱 메트릭", { pt: 12, line: G2 });
  node(s, dx + 0.3, py + 1.35, dw - 0.6, 0.6, "데모 앱 배포 대상", { pt: 12, line: G2 });
  node(s, dx + 0.3, py + 2.15, dw - 0.6, 0.6, "httpbin — Egress 없음", { pt: 12, line: ACC, color: ACC });
  node(s, dx + 0.3, py + 2.95, dw - 0.6, 0.6, "평문 Secret 예제", { pt: 12, line: ACC, color: ACC });
  const red = { color: ACC, dash: true };
  arrow(s, dx + 0.3, py + 0.85, px + 2.9, py + 0.85, red);
  arrow(s, px + 2.9, py + 1.65, dx + 0.3, py + 1.65, red);
  arrow(s, px + 2.9, py + 3.25, dx + 0.3, py + 3.25, red);
  label(s, px + 2.95, py + 0.5, dx - px - 3.0, 0.3, "수집 안 함", { pt: 11, color: ACC });
  label(s, px + 2.95, py + 1.3, dx - px - 3.0, 0.3, "dev 미등록 · Application 미적용", { pt: 11, color: ACC });
  label(s, px + 2.95, py + 2.9, dx - px - 3.0, 0.3, "컨트롤러와 대상이 다름", { pt: 11, color: ACC });
  bubble(s, px + 0.3, py + 0.55, 1, { fill: ACC });
  bubble(s, px + 0.3, py + 1.35, 2, { fill: ACC });
  bubble(s, px + 0.3, py + 2.15, 3, { fill: ACC });
  bubble(s, px + 0.3, py + 2.95, 4, { fill: ACC });
  bubble(s, dx + 0.3, py + 2.15, 5, { fill: ACC });
  // 아래: 정책·접속
  const by = py + ph + 0.25;
  node(s, MX, by, 3.8, 0.6, "Gatekeeper: 4개 중 3개 경고만", { pt: 12, line: ACC, color: ACC });
  node(s, MX + 4.1, by, 4.0, 0.6, "NodePort · L7 vs STRICT mTLS", { pt: 12, line: ACC, dash: true, color: ACC });
  node(s, MX + 8.4, by, CW - 8.4, 0.6, "clusters.json SSH 비밀번호 평문", { pt: 12, line: ACC, color: ACC });
  bubble(s, MX, by, 6, { fill: ACC });
  bubble(s, MX + 4.1, by, 7, { fill: ACC });
  bubble(s, MX + 8.4, by, 8, { fill: ACC });
  figCap(s, n, "코드를 다시 읽으며 찾은 빈 곳 — 빨간 점선은 설계상 있어야 하지만 끊긴 연결", 6.45);
  explainSlide(k, n, "그림 " + n + " 설명 — 지금과 다음 할 일", [
    { h: "관제: 다른 클러스터 미수집", d: ["platform Prometheus가 자기 자신만 수집", "다음: federation 또는 remote_write 연결"] },
    { h: "배포: ArgoCD · Jenkins가 안 이어짐", d: ["dev 등록 · Application · 파이프라인 적용 단계가 설치 스크립트에 없음", "argocd app sync … || echo → 동기화 실패도 넘어감", "- dry-run 실패는 중단(exit 1), 보안 grep만 경고", "다음: 등록 · 적용 단계 추가, sync 실패 시 중단"] },
    { h: "알림: 사람에게 안 감", d: ["Alertmanager 수신처가 webhook-logger뿐", "다음: Slack 등 사람에게 가는 수신처"] },
    { h: "시크릿: 이름뿐인 Sealed Secrets", d: ["평문 Secret 예제 → Git에 비밀번호, 컨트롤러는 platform", "다음: dev에 컨트롤러, kubeseal로 암호화"] },
    { h: "네트워크: httpbin Egress 누락", d: ["DB · MQ · 인증(keycloak)으로 가는 길이 막힘", "다음: Egress 추가, 실제 호출로 확인"] },
    { h: "정책: 경고만 하는 Gatekeeper", d: ["NodePort 금지도 경고라 데모 앱 NodePort가 통과", "다음: 운영 규칙은 deny로 승격"] },
    { h: "메시와 정책의 충돌 가능성", d: ["gateway는 설치돼 있으나 데모 진입은 NodePort로 우회", "다음: 실클러스터 실측, 진입을 gateway로 일원화"] },
    { h: "접속 정보 평문", d: ["setup-ssh-keys.sh(키 배포)는 있으나 lib/ssh.sh는 아직 sshpass 사용", "다음: setup-ssh-keys.sh를 install · boot 체인에 연결, sshpass 제거"] },
  ], { cols: 2, pt: 14, gap: 0.04 });
}
{
  const k = "#4 아직 부족한 점 (3)";
  const s = slide(k, "가용성 · 재현성 · 문서 — 위험 지도");
  const n = nextFig();
  const gx = MX, gy = 1.7, cwid = (CW - 2 * 0.35) / 3, chh = 2.15, gg = 0.3;
  const cell = (i, j) => [gx + j * (cwid + 0.35), gy + i * (chh + gg)];
  // ① SPOF
  {
    const [x, y] = cell(0, 0);
    group(s, x, y, cwid, chh, "prod control plane");
    node(s, x + cwid / 2 - 0.8, y + 0.5, 1.6, 0.55, "master 1대", { pt: 12, line: ACC, color: ACC, bold: true });
    ["worker", "worker"].forEach((t, j) => node(s, x + 0.35 + j * (cwid / 2 - 0.1), y + 1.4, cwid / 2 - 0.5, 0.5, t, { pt: 11 }));
    seg(s, x + cwid / 2, y + 1.05, x + cwid / 2, y + 1.4, {}, false);
    bubble(s, x, y, 1, { fill: ACC });
  }
  // ② PDB
  {
    const [x, y] = cell(0, 1);
    group(s, x, y, cwid, chh, "PDB 함정");
    node(s, x + 0.3, y + 0.55, 1.4, 0.55, "파드 1개", { pt: 12 });
    node(s, x + cwid - 1.8, y + 0.55, 1.5, 0.55, "최소 1개", { pt: 12, fill: G4 });
    node(s, x + 0.3, y + 1.4, cwid - 0.6, 0.5, "drain 영원히 대기", { pt: 12, line: ACC, color: ACC });
    bubble(s, x, y, 2, { fill: ACC });
  }
  // ③ postgres
  {
    const [x, y] = cell(0, 2);
    group(s, x, y, cwid, chh, "postgres + HPA");
    const pw = (cwid - 0.8) / 3;
    [0, 1, 2].forEach(j => node(s, x + 0.3 + j * (pw + 0.1), y + 0.55, pw, 0.55, "빈 DB", { pt: 11, line: ACC, color: ACC }));
    node(s, x + 0.3, y + 1.4, cwid - 0.6, 0.5, "PVC 없음 → 재시작 시 소실", { pt: 11, line: ACC, color: ACC });
    bubble(s, x, y, 3, { fill: ACC });
  }
  // ④ 버전
  {
    const [x, y] = cell(1, 0);
    group(s, x, y, cwid, chh, "버전 고정 없음");
    node(s, x + 0.3, y + 0.55, cwid - 0.6, 0.5, "ubuntu:latest · Helm --version 없음", { pt: 11 });
    arrow(s, x + cwid / 2, y + 1.05, x + cwid / 2, y + 1.4);
    node(s, x + 0.3, y + 1.4, cwid - 0.6, 0.5, "날짜마다 다른 결과", { pt: 12, line: ACC, color: ACC });
    bubble(s, x, y, 4, { fill: ACC });
  }
  // ⑤ 승격
  {
    const [x, y] = cell(1, 1);
    group(s, x, y, cwid, chh, "승격 흐름");
    const w3 = (cwid - 0.9) / 3;
    ["dev", "staging", "prod"].forEach((t, j) => {
      node(s, x + 0.3 + j * (w3 + 0.15), y + 0.8, w3, 0.6, t, { pt: 11, dash: j > 0, line: j > 0 ? G2 : INK });
      if (j < 2) arrow(s, x + 0.3 + j * (w3 + 0.15) + w3, y + 1.1, x + 0.3 + (j + 1) * (w3 + 0.15), y + 1.1, { dash: true, color: G2 });
    });
    label(s, x + 0.3, y + 1.55, cwid - 0.6, 0.3, "staging · prod엔 앱이 없음", { pt: 11 });
    bubble(s, x, y, 5);
  }
  // ⑥ 문서
  {
    const [x, y] = cell(1, 2);
    group(s, x, y, cwid, chh, "문서 수치");
    node(s, x + 0.3, y + 0.55, (cwid - 0.75) / 2, 0.7, "포트폴리오\n6 · 14", { head: true, pt: 11, line: ACC, color: ACC });
    node(s, x + 0.45 + (cwid - 0.75) / 2, y + 0.55, (cwid - 0.75) / 2, 0.7, "clusters.json\n4 · 10", { head: true, pt: 11 });
    label(s, x + 0.3, y + 1.45, cwid - 0.6, 0.3, "클러스터 · VM 수가 다름", { pt: 11 });
    bubble(s, x, y, 6);
  }
  figCap(s, n, "가용성 · 재현성 · 문서의 위험 지도 — 빨간 칸은 운영 중 바로 문제가 되는 곳", 6.55);
  explainSlide(k, n, "그림 " + n + " 설명 — 지금과 다음 할 일", [
    { h: "단일 control plane", d: ["모든 클러스터가 master 1대 → prod도 단일 장애점", "다음: prod부터 master 3대 (자원 여유는 #5 Q2)"] },
    { h: "PDB 함정", d: ["파드 1개인 redis · postgres · rabbitmq · keycloak에 최소 1개", "다음: replicas 2 이상 또는 maxUnavailable 1"] },
    { h: "postgres 데이터", d: ["PVC가 없어 재시작하면 데이터 소실, HPA로 늘리면 빈 DB가 여러 개", "다음: HPA 제외, PVC 연결"] },
    { h: "버전 고정 없음", d: ["같은 스크립트라도 날짜에 따라 결과가 다름", "다음: 차트 · 이미지 버전 고정"] },
    { h: "승격 흐름 없음", d: ["staging · prod는 쿼터만 있음", "다음: dev → staging → prod 승격부터"] },
    { h: "문서 수치 불일치", d: ["포트폴리오 6클러스터 · 14VM vs clusters.json 4 · 10", "다음: 실제 구성 기준으로 통일, 자격증 실습 클러스터는 따로 표기"] },
  ], { cols: 2 });
}

// ════════════════════════════════════════════════════════════
// #5 남은 질문
section("#5 남은 질문");
{
  const k = "#5 남은 질문";
  const s = slide(k, "다음 주까지 같이 고민해 볼 것");
  const n = nextFig();
  const cx = W / 2 - 1.6, cy = 3.35, cwid = 3.2, chh = 1.0;
  node(s, cx, cy, cwid, chh, "이 프로젝트\n다음 단계", { head: true, pt: 14, fill: G4 });
  const qw = 4.3, qh = 1.1;
  const Q = [
    [MX, 1.75, "멀티클러스터 관측", "federation vs remote_write"],
    [W - MX - qw, 1.75, "prod 가용성", "master 3대가 자원상 현실적인가"],
    [MX, 4.95, "L7 제어 위치", "Cilium L7 vs Istio"],
    [W - MX - qw, 4.95, "복원 훈련", "RTO 목표와 측정 방식"],
  ];
  Q.forEach(([x, y, h, d], i) => {
    node(s, x, y, qw, qh, `Q${i + 1}. ${h}\n${d}`, { head: true, pt: 13 });
    bubble(s, x, y, i + 1);
    const top = y < cy;
    const ex = x < cx ? x + qw : x;
    const midY = top ? y + qh / 2 : y + qh / 2;
    const tx2 = x < cx ? cx + 0.6 : cx + cwid - 0.6;
    path(s, [[ex, midY], [tx2, midY], [tx2, top ? cy : cy + chh]], { color: G2 });
  });
  figCap(s, n, "남은 질문 네 개와 걸린 영역", 6.35);
  explainSlide(k, n, "그림 " + n + " 설명 — 질문과 고민할 점", [
    { h: "멀티클러스터 관측", d: ["platform 한 곳에 모으려면 federation과 remote_write 중 무엇이 맞나?", "- 수집 대상 수, 저장 위치, 네트워크 경로를 같이 봐야 함"] },
    { h: "prod 가용성", d: ["Mac 한 대(16코어 · 128GB)에 이미 21C · 68GB를 씀", "- prod master 3대는 현실적인가?"] },
    { h: "L7 제어 위치", d: ["Cilium L7 정책과 Istio mTLS를 같이 쓰면 L7 제어는 어느 쪽에서 해야 하나?"] },
    { h: "복원 훈련", d: ["RTO 목표는 얼마로 잡나?", "지난주 DR 측정 방식을 그대로 쓸 수 있나?"] },
  ]);
}

// ════════════════════════════════════════════════════════════
// 부록
section("부록");
{
  const k = "부록";
  const s = slide(k, "용어 지도 — 어느 층에서 나오는 말인가");
  const n = nextFig();
  const G = [
    ["설정 · 자동화", ["SSoT", "멱등성", "CIDR"]],
    ["클러스터", ["kubeadm", "정적 Pod", "SAN", "CrashLoopBackOff"]],
    ["네트워크", ["CNI", "kube-proxy", "eBPF", "conntrack", "Ingress / Egress", "NodePort"]],
    ["서비스 메시", ["Envoy", "mTLS", "outlierDetection"]],
    ["운영 · 정책", ["HPA / PDB", "PVC", "Gatekeeper", "Sealed Secrets"]],
    ["백업 · DR", ["RPO / RTO"]],
  ];
  const gap = 0.25, gw = (CW - 5 * gap) / 6, gy = 1.75, gh = 4.3;
  G.forEach(([h, terms], i) => {
    const x = MX + i * (gw + gap);
    group(s, x, gy, gw, gh, h, { pt: 12 });
    terms.forEach((t, j) => node(s, x + 0.12, gy + 0.55 + j * 0.6, gw - 0.24, 0.48, t, { pt: 11 }));
    bubble(s, x, gy, i + 1);
  });
  figCap(s, n, "용어를 나오는 층별로 묶음 — 아래 층(왼쪽)에서 위 층(오른쪽) 순", 6.3);
  explainSlide(k, n, "그림 " + n + " 설명 — 용어 한 줄 정리", [
    { h: "설정 · 자동화", d: ["SSoT: 설정 원본은 한 곳에만 (clusters.json)", "멱등성: 여러 번 실행해도 결과가 같음", "CIDR: IP 대역 표기. /16이면 약 6만 5천 개"] },
    { h: "클러스터", d: ["kubeadm: K8s를 손으로 조립하는 공식 도구", "정적 Pod: 파일만 보고 kubelet이 띄움", "SAN: 인증서의 접속 허용 주소 목록", "CrashLoopBackOff: 죽고 재시작하기를 반복"] },
    { h: "네트워크", d: ["CNI: 파드 IP 부여 · 통신 플러그인", "kube-proxy: Service 주소 → 파드 규칙 관리자", "eBPF: 커널 안에서 작은 프로그램을 돌림", "conntrack: 이미 열린 연결을 기억하는 표", "Ingress / Egress: 들어오는 / 나가는 연결", "NodePort: 노드의 30000번대 포트로 외부 노출"] },
    { h: "서비스 메시", d: ["Envoy: Istio가 사이드카로 붙이는 프록시", "mTLS: 클라이언트도 인증서로 자기를 증명", "outlierDetection: 에러 내는 파드를 잠시 뺌"] },
    { h: "운영 · 정책", d: ["HPA / PDB: 파드 수 자동 조절 / drain 때 동시 중단 제한", "PVC: 영구 볼륨 요청. 없으면 재시작 시 데이터 소실", "Gatekeeper: 배포 시점에 규칙 검사", "Sealed Secrets: 암호화한 Secret만 Git에"] },
    { h: "백업 · DR", d: ["RPO / RTO: 잃어도 되는 데이터 시간 / 복구까지 걸리는 시간"] },
  ], { cols: 2, pt: 14, gap: 0.08 });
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
