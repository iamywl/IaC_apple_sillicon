#!/usr/bin/env python3
"""
Generate Google Slides-compatible 16:9 PPTX study deck (v2 — Gemini 4)
for IaC_apple_sillicon (INFRA STUDY style).

Usage:
  /home/ywlee/.cache/ti-doc-tools/venv/bin/python HUMAN/EDU/gemini/generate_study_pptx.py
"""

from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path
from typing import Any

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.xmlchemy import OxmlElement
from pptx.util import Inches, Pt

# ---------------------------------------------------------------------------
# Paths & Canvas
# ---------------------------------------------------------------------------
STUDY_DIR = Path(__file__).resolve().parent
DIAGRAM_DIR = STUDY_DIR / "diagrams"
OUT_PPTX = STUDY_DIR / "INFRA_STUDY_Tart_MultiCluster_K8s_Gemini4.pptx"

DOC_TITLE = "INFRA STUDY — Apple Silicon 멀티클러스터 K8s & SRE 관제 인프라 (Gemini 4)"

SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

FONT_SANS = "Noto Sans CJK KR"
FONT_MONO = "Noto Sans Mono CJK KR"

# Colors (INFRA STUDY crisp light theme)
C_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
C_DARK = RGBColor(0x11, 0x18, 0x27)
C_BODY = RGBColor(0x1F, 0x29, 0x37)
C_MUTED = RGBColor(0x64, 0x74, 0x8B)
C_RULE = RGBColor(0x94, 0xA3, 0xB8)
C_SOFT_BG = RGBColor(0xF8, 0xFA, 0xFC)
C_BORDER = RGBColor(0xCB, 0xD5, 0xE1)

C_BLUE = RGBColor(0x1D, 0x4E, 0xD8)
C_BLUE_BG = RGBColor(0xEF, 0xF6, 0xFF)
C_TEAL = RGBColor(0x0F, 0x76, 0x6E)
C_RED = RGBColor(0xDC, 0x26, 0x26)
C_RED_BG = RGBColor(0xFE, 0xF2, 0xF2)
C_GREEN = RGBColor(0x04, 0x78, 0x57)
C_GREEN_BG = RGBColor(0xEC, 0xFD, 0xF5)
C_AMBER = RGBColor(0xB4, 0x53, 0x09)
C_AMBER_BG = RGBColor(0xFF, 0xFB, 0xEB)

COLOR_MAP = {
    "dark": C_DARK,
    "body": C_BODY,
    "muted": C_MUTED,
    "blue": C_BLUE,
    "teal": C_TEAL,
    "red": C_RED,
    "green": C_GREEN,
    "amber": C_AMBER,
}


# ---------------------------------------------------------------------------
# XML / Styling Helpers
# ---------------------------------------------------------------------------
def set_slide_bg(slide, color: RGBColor = C_WHITE) -> None:
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_run_highlight(run, hex_color: str = "FEF08A") -> None:
    rPr = run._r.get_or_add_rPr()
    hl = OxmlElement("a:highlight")
    clr = OxmlElement("a:srgbClr")
    clr.set("val", hex_color)
    hl.append(clr)
    rPr.append(hl)


def add_header(
    slide,
    title: str,
    page_num: int,
    total_pages: int,
    badge: tuple[str, RGBColor, RGBColor] | None = None,
) -> None:
    """Render INFRA STUDY style header: slim optional badge + single-line title + thin divider."""
    x_title = 0.60
    if badge is not None:
        badge_text, bg_color, fg_color = badge
        bw = max(1.15, len(badge_text) * 0.145 + 0.36)
        shp = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE,
            Inches(0.60),
            Inches(0.32),
            Inches(bw),
            Inches(0.48),
        )
        if len(shp.adjustments) > 0:
            shp.adjustments[0] = 0.16
        shp.fill.solid()
        shp.fill.fore_color.rgb = bg_color
        shp.line.fill.background()
        shp.shadow.inherit = False
        tf = shp.text_frame
        tf.word_wrap = False
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf.margin_left = Inches(0.06)
        tf.margin_right = Inches(0.06)
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r = p.add_run()
        r.text = badge_text
        r.font.name = FONT_SANS
        r.font.size = Pt(15)
        r.font.bold = True
        r.font.color.rgb = fg_color
        x_title = 0.60 + bw + 0.18

    avail_w = 12.73 - x_title
    # Estimate title width so it stays cleanly single-line even in Google Slides
    title_len_units = sum(1.05 if ord(c) > 127 else 0.56 for c in title)
    est_24 = title_len_units * 24.0 / 72.0
    if est_24 <= avail_w - 0.15:
        title_pt = 23.5
    elif title_len_units * 21.0 / 72.0 <= avail_w - 0.15:
        title_pt = 21.0
    else:
        title_pt = 19.5

    tb = slide.shapes.add_textbox(
        Inches(x_title),
        Inches(0.26),
        Inches(avail_w),
        Inches(0.62),
    )
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = title
    r.font.name = FONT_SANS
    r.font.size = Pt(title_pt)
    r.font.bold = True
    r.font.color.rgb = C_DARK

    # Thin horizontal divider rule
    line = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(0.60),
        Inches(0.98),
        Inches(12.13),
        Inches(0.018),
    )
    line.fill.solid()
    line.fill.fore_color.rgb = C_RULE
    line.line.fill.background()
    line.shadow.inherit = False

    # Footer
    ft = slide.shapes.add_textbox(Inches(0.60), Inches(7.14), Inches(12.13), Inches(0.28))
    ftf = ft.text_frame
    ftf.margin_top = 0
    ftf.margin_bottom = 0
    fp = ftf.paragraphs[0]
    fp.alignment = PP_ALIGN.RIGHT
    fr = fp.add_run()
    fr.text = f"INFRA STUDY (Gemini 4) · IaC_apple_sillicon    {page_num} / {total_pages}"
    fr.font.name = FONT_SANS
    fr.font.size = Pt(9.5)
    fr.font.color.rgb = C_MUTED


def add_bullets(
    slide,
    items: list[dict[str, Any]],
    x: float = 0.60,
    y: float = 1.16,
    w: float = 12.13,
    h: float = 5.80,
    base_size: float = 14.5,
) -> None:
    """Render multi-level structured bullets with consistent 3-rule emphasis."""
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)

    default_prefixes = {0: "• ", 1: "– ", 2: "▸ "}
    indents_in = {0: 0.0, 1: 0.34, 2: 0.68}
    size_deltas = {0: 0.5, 1: -0.5, 2: -1.3}

    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        level = item.get("level", 0)
        p.line_spacing = item.get("line_spacing", 1.24)
        p.space_before = Pt(item.get("space_before", 7 if level == 0 else 3))
        p.space_after = Pt(item.get("space_after", 2))

        pPr = p._p.get_or_add_pPr()
        marL = int(Inches(indents_in.get(level, 0.0) + 0.24))
        indent = -int(Inches(0.24))
        pPr.set("marL", str(marL))
        pPr.set("indent", str(indent))

        font_size = item.get("size", base_size + size_deltas.get(level, 0.0))

        prefix = item.get("prefix", default_prefixes.get(level, "• "))
        if prefix:
            pr = p.add_run()
            pr.text = prefix
            pr.font.name = FONT_SANS
            pr.font.size = Pt(font_size)
            pr.font.bold = level == 0 or item.get("prefix_bold", False)
            pr.font.color.rgb = COLOR_MAP.get(item.get("prefix_color", "dark"), C_DARK)

        for seg in item["runs"]:
            if isinstance(seg, str):
                text, opts = seg, {}
            else:
                text, opts = seg
            r = p.add_run()
            r.text = text
            r.font.name = FONT_MONO if opts.get("m") else FONT_SANS
            r.font.size = Pt(opts.get("s", font_size - (0.5 if opts.get("m") else 0)))
            r.font.bold = opts.get("b", False)
            r.font.color.rgb = COLOR_MAP.get(
                opts.get("c", "teal" if opts.get("m") else "body"), C_BODY
            )
            if opts.get("hl"):
                add_run_highlight(r, opts["hl"] if isinstance(opts["hl"], str) else "FEF08A")


def add_card(
    slide,
    title: str,
    title_color: RGBColor,
    bg: RGBColor,
    border: RGBColor,
    x: float,
    y: float,
    w: float,
    h: float,
    items: list[dict[str, Any]],
    base_size: float = 13.5,
) -> None:
    shp = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h)
    )
    if len(shp.adjustments) > 0:
        shp.adjustments[0] = 0.04
    shp.fill.solid()
    shp.fill.fore_color.rgb = bg
    shp.line.color.rgb = border
    shp.line.width = Pt(1.4)
    shp.shadow.inherit = False

    # Card title
    ttb = slide.shapes.add_textbox(
        Inches(x + 0.18), Inches(y + 0.12), Inches(w - 0.36), Inches(0.42)
    )
    ttf = ttb.text_frame
    ttf.word_wrap = True
    ttf.margin_top = 0
    ttf.margin_bottom = 0
    tp = ttf.paragraphs[0]
    tr = tp.add_run()
    tr.text = title
    tr.font.name = FONT_SANS
    tr.font.size = Pt(15)
    tr.font.bold = True
    tr.font.color.rgb = title_color

    add_bullets(
        slide,
        items,
        x=x + 0.14,
        y=y + 0.56,
        w=w - 0.28,
        h=h - 0.68,
        base_size=base_size,
    )


def add_callout_box(
    slide,
    text_runs: list[Any],
    x: float,
    y: float,
    w: float,
    h: float,
    bg: RGBColor = C_SOFT_BG,
    border: RGBColor = C_BORDER,
    font_size: float = 13.0,
) -> None:
    shp = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h)
    )
    if len(shp.adjustments) > 0:
        shp.adjustments[0] = 0.08
    shp.fill.solid()
    shp.fill.fore_color.rgb = bg
    shp.line.color.rgb = border
    shp.line.width = Pt(1.2)
    shp.shadow.inherit = False

    tf = shp.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = Inches(0.18)
    tf.margin_right = Inches(0.18)
    tf.margin_top = Inches(0.06)
    tf.margin_bottom = Inches(0.06)
    p = tf.paragraphs[0]
    p.line_spacing = 1.22
    for seg in text_runs:
        if isinstance(seg, str):
            t, opts = seg, {}
        else:
            t, opts = seg
        r = p.add_run()
        r.text = t
        r.font.name = FONT_MONO if opts.get("m") else FONT_SANS
        r.font.size = Pt(opts.get("s", font_size))
        r.font.bold = opts.get("b", False)
        r.font.color.rgb = COLOR_MAP.get(opts.get("c", "dark"), C_DARK)


def add_diagram_slide(
    prs: Presentation,
    title: str,
    svg_name: str,
    tmp_dir: Path,
    page_num: int,
    total_pages: int,
    caption: str | None = None,
) -> None:
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    set_slide_bg(slide)
    add_header(slide, title, page_num, total_pages)

    svg_path = DIAGRAM_DIR / svg_name
    png_path = tmp_dir / f"{svg_path.stem}.png"
    subprocess.run(
        ["rsvg-convert", "-w", "2400", "-o", str(png_path), str(svg_path)],
        check=True,
    )

    with Image.open(png_path) as img:
        iw, ih = img.size

    box_x, box_y = 0.42, 1.08
    max_w = 12.49
    max_h = 5.72 if caption else 5.96

    aspect = iw / ih
    if max_w / max_h > aspect:
        draw_h = max_h
        draw_w = draw_h * aspect
    else:
        draw_w = max_w
        draw_h = draw_w / aspect

    draw_x = box_x + (max_w - draw_w) / 2
    draw_y = box_y + (max_h - draw_h) / 2
    slide.shapes.add_picture(
        str(png_path), Inches(draw_x), Inches(draw_y), Inches(draw_w), Inches(draw_h)
    )

    if caption:
        tb = slide.shapes.add_textbox(Inches(0.60), Inches(6.82), Inches(12.13), Inches(0.30))
        tf = tb.text_frame
        tf.margin_top = 0
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r = p.add_run()
        r.text = caption
        r.font.name = FONT_SANS
        r.font.size = Pt(11.2)
        r.font.color.rgb = C_MUTED


# ---------------------------------------------------------------------------
# Slide Content Builders (20 Slides)
# ---------------------------------------------------------------------------
def build_deck() -> None:
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H
    prs.core_properties.title = DOC_TITLE
    prs.core_properties.author = "Gemini 4"
    prs.core_properties.subject = "IaC_apple_sillicon Infra Study Deck (Created with Gemini 4)"

    blank = prs.slide_layouts[6]
    total = 20

    with tempfile.TemporaryDirectory(prefix="infra_study_pngs_") as td:
        tmp_dir = Path(td)

        # ---- Slide 1: Cover (Gemini 4 in Main Title & Badge) ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)

        # Top pill badge: Created with Gemini 4
        pill = s.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE,
            Inches(5.05),
            Inches(1.50),
            Inches(3.23),
            Inches(0.46),
        )
        if len(pill.adjustments) > 0:
            pill.adjustments[0] = 0.5
        pill.fill.solid()
        pill.fill.fore_color.rgb = C_BLUE_BG
        pill.line.color.rgb = C_BLUE
        pill.line.width = Pt(1.2)
        pill.shadow.inherit = False
        ptf = pill.text_frame
        ptf.vertical_anchor = MSO_ANCHOR.MIDDLE
        pp = ptf.paragraphs[0]
        pp.alignment = PP_ALIGN.CENTER
        pr = pp.add_run()
        pr.text = "Created with Gemini 4"
        pr.font.name = FONT_SANS
        pr.font.size = Pt(13)
        pr.font.bold = True
        pr.font.color.rgb = C_BLUE

        # Main Cover Title
        tb = s.shapes.add_textbox(Inches(0.8), Inches(2.25), Inches(11.73), Inches(1.25))
        tf = tb.text_frame
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r = p.add_run()
        r.text = "INFRA STUDY (Gemini 4)"
        r.font.name = FONT_SANS
        r.font.size = Pt(48)
        r.font.bold = True
        r.font.color.rgb = C_DARK

        # Subtitle
        tb2 = s.shapes.add_textbox(Inches(0.8), Inches(3.55), Inches(11.73), Inches(1.35))
        tf2 = tb2.text_frame
        tf2.word_wrap = True
        p2 = tf2.paragraphs[0]
        p2.alignment = PP_ALIGN.CENTER
        r2 = p2.add_run()
        r2.text = "Apple Silicon 멀티클러스터 K8s & SRE 관제 인프라 분석"
        r2.font.name = FONT_SANS
        r2.font.size = Pt(22)
        r2.font.color.rgb = C_BLUE
        r2.font.bold = True

        p3 = tf2.add_paragraph()
        p3.alignment = PP_ALIGN.CENTER
        p3.space_before = Pt(16)
        r3 = p3.add_run()
        r3.text = "Tart · kubeadm v1.31 · Cilium eBPF · Istio · Jenkins/ArgoCD · React/Express SRE Dashboard"
        r3.font.name = FONT_SANS
        r3.font.size = Pt(13.5)
        r3.font.color.rgb = C_MUTED

        p4 = tf2.add_paragraph()
        p4.alignment = PP_ALIGN.CENTER
        p4.space_before = Pt(26)
        r4 = p4.add_run()
        r4.text = "IaC_apple_sillicon 코드 기준 4클러스터 · 10 VM 정리 (Gemini 4 제작 · 3인 페르소나 검수 반영)"
        r4.font.name = FONT_SANS
        r4.font.size = Pt(11.5)
        r4.font.color.rgb = C_MUTED

        # ---- Slide 2: #0 이 프로젝트는 뭐했나? ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "#0 이 프로젝트는 뭐했나?", 2, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "prefix": "1. ",
                    "runs": [
                        ("맥북 한 대에 멀티클러스터 분리 구축: ", {"b": True, "c": "dark"}),
                        ("Tart로 ARM64 VM 10대 복제 → K8s 클러스터 4개(", {}),
                        ("platform · dev · staging · prod", {"b": True, "c": "blue"}),
                        (") 망 분리", {}),
                    ],
                },
                {
                    "level": 0,
                    "prefix": "2. ",
                    "runs": [
                        ("단일 설정 파일 기반 IaC 자동화: ", {"b": True, "c": "dark"}),
                        ("clusters.json", {"m": True}),
                        (" 하나로 17단계 셸 파이프라인(", {}),
                        ("install.sh", {"m": True}),
                        (") 실행 + Terraform 3단 모듈 구성", {}),
                    ],
                },
                {
                    "level": 0,
                    "prefix": "3. ",
                    "runs": [
                        ("eBPF · 제로 트러스트 · 서비스 메시 실험: ", {"b": True, "c": "dark"}),
                        ("Cilium(kube-proxy 대체) · L7 HTTP 필터링 · Istio mTLS/카나리 · CI/CD 템플릿 통합", {}),
                    ],
                },
                {
                    "level": 0,
                    "prefix": "4. ",
                    "runs": [
                        ("자체 SRE 대시보드 & 부하·장애 복구 실측: ", {"b": True, "c": "dark"}),
                        ("React + Express 대시보드에서 ", {}),
                        ("k6", {"m": True}),
                        (" 부하 주입 → HPA 스케일링 · Hubble 관측 · 재부팅 IP Drift 복구 검증", {}),
                    ],
                },
            ],
            y=1.28,
            h=3.65,
            base_size=15.0,
        )
        add_callout_box(
            s,
            [
                ("[한 줄 요약]  ", {"b": True, "c": "blue"}),
                (
                    "로컬 단일 노드 실습(Minikube 등)을 넘어, 사내 망분리 멀티클러스터와 운영 장애 상황을 맥북 한 대에 구현하고 부하·복구까지 직접 검증한 인프라 실험 환경.",
                    {"b": True, "c": "dark"},
                ),
            ],
            x=0.60,
            y=5.12,
            w=12.13,
            h=0.92,
            bg=C_BLUE_BG,
            border=C_BLUE,
            font_size=13.8,
        )
        add_callout_box(
            s,
            [
                ("Q. 16GB/32GB 맥북에선 못 돌리나요?  ", {"b": True, "c": "amber", "s": 12}),
                (
                    "전체 4클러스터(68GB RAM 할당)는 64GB 이상 Mac 권장. 단, clusters.json에서 dev 1개(12GB)만 남기면 소형 Mac에서도 축소 실행 가능.",
                    {"c": "body", "s": 12},
                ),
            ],
            x=0.60,
            y=6.18,
            w=12.13,
            h=0.62,
            bg=C_AMBER_BG,
            border=C_AMBER,
            font_size=12,
        )

        # ---- Slide 3: Project Infra Diagram ----
        add_diagram_slide(
            prs,
            "Project Infra — 전체 멀티클러스터 & 로컬 관제 아키텍처",
            "01-project-infra.svg",
            tmp_dir,
            3,
            total,
            caption="※ 클러스터별 Pod/Service CIDR 비중첩 설계 · platform 워커 풀은 nodeSelector 미적용(스케줄러 동적 배치)",
        )

        # ---- Slide 4: #1 원클릭 구축 & 무결성 검증 (2-Column Card Layout) ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "#1 원클릭 인프라 구축 & 무결성 검증 과정", 4, total)

        add_card(
            s,
            "1. 인프라 일괄 구축 (./scripts/demo.sh · install.sh)",
            C_BLUE,
            C_BLUE_BG,
            C_BLUE,
            x=0.60,
            y=1.18,
            w=5.92,
            h=5.06,
            items=[
                {
                    "level": 0,
                    "prefix": "a. ",
                    "runs": [
                        ("VM 복제 & 클러스터 초기화 (Phase 1~5)", {"b": True, "c": "dark"}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("clusters.json", {"m": True}),
                        (" 읽어 10대 VM 복제 · 3초 폴링 IP 확보", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("containerd", {"m": True}),
                        ("(", {}),
                        ("SystemdCgroup", {"m": True}),
                        (") · ", {}),
                        ("kubeadm v1.31", {"m": True}),
                        (" → 마스터 4대 init · 워커 6대 자동 join", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("골든 이미지(", {}),
                        ("k8s-golden", {"m": True}),
                        (") 적용 시 ", {}),
                        ("45~60분 → 15~20분 단축", {"b": True, "hl": True}),
                    ],
                },
                {
                    "level": 0,
                    "prefix": "b. ",
                    "runs": [
                        ("애드온 4단계 설치 (Phase 6~17)", {"b": True, "c": "dark"}),
                    ],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [("네트워크: ", {"b": True}), ("전 클러스터 Cilium eBPF + Hubble", {})],
                },
                {
                    "level": 1,
                    "runs": [("관제·배포: ", {"b": True}), ("Prometheus·Grafana·Loki·Jenkins·ArgoCD·Harbor", {})],
                },
                {
                    "level": 1,
                    "runs": [("보안·백업: ", {"b": True}), ("L7 정책·HPA·Istio·Gatekeeper·etcd 스냅샷·Velero", {})],
                },
            ],
            base_size=13.5,
        )

        add_card(
            s,
            "2. 무결성 & CI/CD 검증 (status.sh · Jenkins 템플릿)",
            C_GREEN,
            C_GREEN_BG,
            C_GREEN,
            x=6.81,
            y=1.18,
            w=5.92,
            h=5.06,
            items=[
                {
                    "level": 0,
                    "prefix": "a. ",
                    "runs": [
                        ("파드 ", {"b": True}),
                        ("Running", {"m": True}),
                        ("만으로 끝 아님 → ", {"b": True}),
                        ("실제 요청 체인으로 검증", {"b": True, "c": "green"}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("status.sh", {"m": True}),
                        ("로 VM 10대 · 노드 Ready · 파드 상태 1차 확인", {}),
                    ],
                },
                {
                    "level": 0,
                    "prefix": "b. ",
                    "runs": [
                        ("Jenkins 7단계 템플릿 (", {"b": True}),
                        ("demo-pipeline.yaml", {"m": True}),
                        (")", {"b": True}),
                    ],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [("Stage 1~2: ", {"b": True}), ("--dry-run=client", {"m": True}), (" 문법 체크 + 보안 스캔(경고)", {})],
                },
                {
                    "level": 1,
                    "runs": [("Stage 3~4: ", {"b": True}), ("ArgoCD ", {}), ("app sync", {"m": True}), (" → 6개 앱 롤아웃 대기", {})],
                },
                {
                    "level": 1,
                    "runs": [("Stage 5~6: ", {"b": True}), ("웹·SSO·Redis·PostgreSQL·RabbitMQ 연결 확인", {})],
                },
                {
                    "level": 1,
                    "runs": [("Stage 7: ", {"b": True}), ("nginx→httpbin 호출 및 L7(GET/POST) 동작 확인", {})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("※ 참고: ", {"b": True, "c": "amber"}),
                        ("설계 템플릿 상태 (자동 차단 assertion·ArgoCD 멀티클러스터 등록은 보강 과제)", {"c": "muted"}),
                    ],
                },
            ],
            base_size=13.5,
        )

        add_callout_box(
            s,
            [
                ("※ 안내: ", {"b": True, "c": "blue", "s": 12}),
                (
                    "낯선 도구들(Tart · Cilium · 제로 트러스트 L7 · Istio · HPA/PDB)은 바로 다음 장부터 하나씩 쉽게 풀어봅니다.",
                    {"c": "dark", "s": 12},
                ),
            ],
            x=0.60,
            y=6.40,
            w=12.13,
            h=0.52,
            bg=C_SOFT_BG,
            border=C_BORDER,
            font_size=12,
        )

        # ---- Slide 5: Background - Tart & Golden Image ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : Tart & 골든 이미지 — 왜 VM 10대를 띄웠나?", 5, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("단일 노드 도구(Minikube · Kind) 대신 실제 멀티 VM을 쓴 이유", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("호스트 커널을 공유하는 컨테이너 기반 K8s는 ", {}),
                        ("노드 간 L2 단절 · 커널 파라미터(sysctl) · eBPF CNI 부트스트랩", {"b": True, "c": "dark"}),
                        (" 같은 실전 인프라 장애를 재현하기 어려움", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("워커 이중화와 ", {}),
                        ("kubeadm", {"m": True}),
                        (" 인증서·조인 구조를 바닥부터 확인하려면 독립 커널을 가진 VM이 필요", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("Tart (Apple Hypervisor.framework 기반 ARM64 VM)", {"b": True, "c": "blue"})],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [
                        ("무거운 x86 에뮬레이션 없이 Apple Silicon 내장 하이퍼바이저 위에서 네이티브 ARM64 속도로 Ubuntu 24.04 구동", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("도커 이미지처럼 OCI 레지스트리에서 ", {}),
                        ("pull · clone", {"m": True}),
                        (" 가능 + ", {}),
                        ("softnet", {"m": True}),
                        ("(VM 간 통신용 가상 L2망) 옵션 지원", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("Golden Image (골든 이미지) 패턴 — 왜 미리 구워두나?", {"b": True, "c": "blue"})],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [
                        ("VM 10대마다 ", {}),
                        ("containerd", {"m": True}),
                        ("(SystemdCgroup 통일) · ", {}),
                        ("kubeadm", {"m": True}),
                        (" 설치를 반복하면 시간·대역폭 낭비", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("공통 패키지를 구운 템플릿(", {}),
                        ("k8s-golden", {"m": True}),
                        (")을 복제해 호스트네임만 교체 → ", {}),
                        ("설치 시간 45~60분 → 15~20분 (약 67% 단축)", {"b": True, "hl": True}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.3,
        )

        # ---- Slide 6: Background - Dev/Staging/Prod + Platform ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : Dev·Staging·Prod에 'Platform'을 따로 뺀 이유", 6, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("워크로드 3단계 환경 분리 (환경 차이로 인한 배포 사고 예방)", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Dev (", {"b": True}),
                        ("10.20.0.0/16", {"m": True}),
                        ("): ", {"b": True}),
                        ("새 기능 · Istio 카나리 · k6 부하 테스트를 자유롭게 실험하는 공간", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Staging (", {"b": True}),
                        ("10.30.0.0/16", {"m": True}),
                        ("): ", {"b": True}),
                        ("운영 배포 직전 리허설 — ", {}),
                        ("metrics-server", {"m": True}),
                        (" · ", {}),
                        ("ResourceQuota/LimitRange", {"m": True}),
                        (" 검증", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Prod (", {"b": True}),
                        ("10.40.0.0/16", {"m": True}),
                        ("): ", {"b": True}),
                        ("최종 운영 환경 — 워커 2대 이중화로 단일 워커 장애에 대비 (컨트롤 플레인은 로컬 자원상 1대)", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("Why? 모니터링·CI/CD를 왜 'Platform' 클러스터로 격리했나?", {"b": True, "c": "blue"})],
                    "space_before": 12,
                },
                {
                    "level": 1,
                    "runs": [
                        ("앱 클러스터에 Prometheus · Grafana · ArgoCD를 같이 두면 장애 순간 ", {}),
                        ("\"불난 집에 소방서와 블랙박스까지 같이 타버리는\" 상황 발생", {"b": True, "hl": True}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("관측·CI/CD·Harbor(사내 프라이빗 레지스트리)를 독립 클러스터(", {}),
                        ("10.10.0.0/16", {"m": True}),
                        (")에 분리해 장애 전파 차단", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("4개 클러스터 CIDR을 처음부터 비중첩 설계 → 추후 멀티클러스터 메시 연결 시 IP 충돌 없이 확장 가능", {}),
                    ],
                },
                {
                    "level": 2,
                    "runs": [
                        ("※ 현재 한계: ", {"b": True, "c": "amber"}),
                        ("Prometheus/Loki는 platform 자체만 수집 중 (dev/prod 원격 수집 연동은 다음 확장 과제)", {"c": "muted"}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.0,
        )

        # ---- Slide 7: Background - Bash vs Terraform ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : Bash 스크립트 vs Terraform — 왜 두 벌로 짰나?", 7, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("명령형 자동화 (Imperative — ", {"b": True}), ("scripts/install.sh", {"m": True, "b": True}), (")", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("\"VM 복제 → IP 3초 폴링 → 토큰 추출 → 워커 조인\"처럼 ", {}),
                        ("실행 절차(How)", {"b": True, "c": "blue"}),
                        ("를 코드로 제어", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("장점: ", {"b": True}),
                        ("kubeadm 토큰 전달, 재부팅 IP Drift 수선(", {}),
                        ("fix-cluster-ip-drift.sh", {"m": True}),
                        (") 같은 Day-2 복구 런북에 직관적", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("한계: ", {"b": True, "c": "red"}),
                        ("중간 실패 시 현재 리소스 상태를 추적하는 로직을 직접 챙겨야 함", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("선언형 IaC (Declarative — ", {"b": True}), ("terraform/", {"m": True, "b": True}), (")", {"b": True})],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [
                        ("최종 목표 상태(What)를 HCL로 선언 → ", {}),
                        ("terraform plan", {"m": True}),
                        (" 사전 검증 · ", {}),
                        ("tfstate", {"m": True}),
                        (" 추적 · ", {}),
                        ("destroy", {"m": True}),
                        (" 정리", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("실제 구현 범위: ", {"b": True, "c": "amber"}),
                        ("공식 Tart Provider가 없어 VM·K8s 모듈은 ", {}),
                        ("local-exec", {"m": True}),
                        (" Bash 래핑, ", {}),
                        ("플랫폼 Helm 4종만 네이티브 선언형", {"b": True}),
                        (" (Phase 9·10·13~17 미포함 · ", {}),
                        ("variables.tf", {"m": True}),
                        (" 별도 관리)", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [
                        ("현업 결론: ", {"b": True, "c": "dark"}),
                        ("인프라 뼈대 생성은 선언형(Terraform), OS 부트스트랩·긴급 복구는 스크립트/구성관리로 역할 분담", {"b": True, "hl": True}),
                    ],
                    "space_before": 10,
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.2,
        )

        # ---- Slide 8: Background - Cilium eBPF ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : Cilium (eBPF) — 왜 kube-proxy를 걷어냈나?", 8, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("기존 ", {"b": True}), ("kube-proxy", {"m": True, "b": True}), (" 기본 ", {"b": True}), ("iptables", {"m": True, "b": True}), (" 모드의 병목", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("서비스(ClusterIP)가 늘수록 커널이 패킷마다 규칙 줄을 순차 탐색 — ", {}),
                        ("O(N)", {"b": True, "c": "red"}),
                        (" (IPVS/nftables 대안이 있으나 기본값은 iptables)", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("파드가 수시로 생성·삭제될 때마다 수천 줄의 규칙 테이블을 다시 쓰느라 CPU·지연 오버헤드 누적", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("eBPF 기반 Cilium (", {"b": True, "c": "blue"}), ("kubeProxyReplacement: true", {"m": True, "b": True}), (")", {"b": True, "c": "blue"})],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [
                        ("커널 소스를 안 고치고 네트워크 이벤트 지점(소켓·NIC)에 검증된 경량 바이트코드를 직접 부착", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("커널 해시 테이블 조회 O(1) + Socket-level LB", {"b": True, "hl": True}),
                        ("로 목적지 파드 직행 → ", {}),
                        ("--skip-phases=addon/kube-proxy", {"m": True}),
                        ("로 kube-proxy 제거", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("속도 외에 실전에서 더 체감되는 장점 2가지", {"b": True, "c": "blue"})],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [
                        ("L7 프로토콜 인지: ", {"b": True}),
                        ("IP·포트(L3/L4)만 보는 기본 NetworkPolicy와 달리 HTTP 메서드(GET/POST)·경로 단위 차단 가능", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Hubble 실시간 관측: ", {"b": True}),
                        ("노드 들어가 ", {}),
                        ("tcpdump", {"m": True}),
                        (" 칠 필요 없이 어떤 패킷이 왜 ", {}),
                        ("DROPPED", {"m": True, "c": "red"}),
                        (" 됐는지 즉시 확인", {}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.2,
        )

        # ---- Slide 9: Background - Zero-Trust Q&A ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : 제로 트러스트 — 응답은 오고 DB는 왜 막힐까?", 9, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("출발점: ", {"b": True}), ("default-deny-all", {"m": True, "b": True}), (" — \"같은 내부망이라도 아무도 믿지 않는다\"", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("demo", {"m": True}),
                        (" 네임스페이스에서 모든 Ingress를 차단(", {}),
                        ("ingress: []", {"m": True}),
                        (")하고, Egress는 CoreDNS(53번 포트)만 연 상태에서 시작", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("Q1. \"인바운드를 다 막아놨는데, 요청 보낸 뒤 리턴(응답)은 어떻게 받나?\"", {"b": True, "c": "blue"})],
                    "space_before": 11,
                },
                {
                    "level": 1,
                    "runs": [
                        ("Cilium의 eBPF 상태 추적 테이블(", {}),
                        ("conntrack", {"m": True}),
                        (")이 최초 아웃바운드 ", {}),
                        ("SYN", {"m": True}),
                        (" 통과 시 연결 엔트리를 기록 → 이후 돌아오는 ", {}),
                        ("SYN-ACK", {"m": True}),
                        ("과 응답 패킷(", {}),
                        ("CT_REPLY/ESTABLISHED", {"m": True}),
                        (")은 별도 Ingress 없이 자동 통과", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("Q2. \"DB 앞문(Ingress :5432)을 열었는데 왜 타임아웃(무응답)이 나지?\"", {"b": True, "c": "blue"})],
                    "space_before": 11,
                },
                {
                    "level": 1,
                    "runs": [
                        ("default-deny-all", {"m": True}),
                        ("이 출발지 파드의 ", {}),
                        ("나가는 뒷문(Egress)까지 DNS 빼고 전부 잠가뒀기 때문", {"b": True, "hl": True}),
                        (" → 패킷이 DB에 닿기 전 출발지 앞에서 ", {}),
                        ("DROP", {"m": True, "c": "red"}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("핵심 원칙: ", {"b": True, "c": "green"}),
                        ("제로 트러스트 신규 연결은 반드시 [출발지 Egress 허용] + [목적지 Ingress 허용] 양방향 대칭 개방 필수", {"b": True}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.2,
        )

        # ---- Slide 10: Diagram - Zero-Trust & L7 ----
        add_diagram_slide(
            prs,
            "도해 : 제로 트러스트 양방향 정책 & Cilium L7 필터링",
            "02-zerotrust-l7-flow.svg",
            tmp_dir,
            10,
            total,
            caption="※ 좌측: Egress 누락 시 출발지 DROP(타임아웃) vs 양방향 개방  |  우측: 평문 HTTP GET 통과 / POST 403 거부",
        )

        # ---- Slide 11: Background - Istio Service Mesh ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : Istio 서비스 메시 — mTLS · Canary · 서킷브레이커", 11, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("사이드카(Sidecar) 패턴 & Q. \"Cilium Envoy와 Istio Envoy는 뭐가 다른가?\"", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Cilium Envoy", {"b": True}),
                        (" = 노드 단위 CNI·L7 방화벽·Hubble 관측  /  ", {}),
                        ("Istio Envoy", {"b": True, "c": "blue"}),
                        (" = 파드 옆방 사이드카로 붙어 mTLS·카나리·서킷브레이커 전담", {}),
                    ],
                },
                {
                    "level": 2,
                    "runs": [
                        ("※ 실무 주의: ", {"b": True, "c": "amber"}),
                        ("Istio STRICT mTLS가 트래픽을 암호화하면 Cilium이 HTTP를 못 읽음 → 실운영에선 mTLS 구간 L7 인가를 Istio ", {}),
                        ("AuthorizationPolicy", {"m": True}),
                        ("로 일원화해야 함", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("dev 클러스터(demo)에 적용한 3가지 핵심 기능", {"b": True, "c": "blue"})],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [
                        ("mTLS (", {"b": True}),
                        ("PeerAuthentication: STRICT", {"m": True}),
                        ("): ", {"b": True}),
                        ("양쪽 파드가 인증서를 상호 검증하고 암호화 통신 → 내부망 도청·위변조 차단", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Canary 배포 (까나리 아님 — 탄광 카나리아 새 유래): ", {"b": True}),
                        ("VirtualService", {"m": True}),
                        ("로 ", {}),
                        ("httpbin v1(80%) : v2(20%)", {"b": True, "hl": True}),
                        (" 분할 + ", {}),
                        ("x-canary: true", {"m": True}),
                        (" 헤더 시 100% v2 라우팅", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("서킷브레이커 (", {"b": True}),
                        ("DestinationRule", {"m": True}),
                        ("): ", {"b": True}),
                        ("집안 두꺼비집 원리 — 연속 5xx 3회 시 최초 30초(", {}),
                        ("baseEjectionTime", {"m": True}),
                        (", 반복 시 누적·최대 50%) 자동 격리 + ", {}),
                        ("maxConnections: 100", {"m": True}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.0,
        )

        # ---- Slide 12: Background - Pull vs Snapshot Cache ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : (깨알 정보) 모니터링 Pull 철학 vs 대시보드 캐시", 12, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("Prometheus가 Borgmon의 'Pull 방식'을 고집하는 이유 (platform 관측 스택)", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("생존 판별 명확 + 장애 시 역 DDoS 차단 + 동적 컨테이너 환경에서 서비스 디스커버리로 자동 탐색", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("장애 전파 차단: ", {"b": True}),
                        ("Push 방식은 모니터링 서버가 죽으면 운영 서버 전송 버퍼에 데이터가 쌓여 OOM을 유발할 수 있음 (로그 ", {}),
                        ("Loki", {"m": True}),
                        (" · 알림 1개 CRD 내 8개 규칙 ", {}),
                        ("AlertManager", {"m": True}),
                        (")", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("설계 고민: \"SRE 대시보드에서 새로고침마다 VM 10대에 직접 SSH 호출하면 안 되나?\"", {"b": True, "c": "blue"})],
                    "space_before": 9,
                },
                {
                    "level": 1,
                    "runs": [
                        ("실제로 해보면 바로 3가지 병목: ", {"b": True}),
                        ("화면 로딩 수 초~수십 초 지연 · VM 1대 재부팅만으로 전체 타임아웃 · 다중 탭 시 관측 도구가 VM에 부하 유발", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("해결: 수집(Write)과 조회(Read)의 분리 — 백그라운드 스냅샷 캐시 + ssh2 상시 풀", {"b": True, "c": "green"})],
                    "space_before": 9,
                },
                {
                    "level": 1,
                    "runs": [
                        ("collector.ts", {"m": True}),
                        ("만 백그라운드(5초 리소스·HPA / 10초 Hubble / 30초 서비스)에서 ", {}),
                        ("Promise.allSettled", {"m": True}),
                        ("로 비동기 갱신 (캐시 미스에도 API 스레드가 VM 직접 호출 안 함)", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Vite(", {}),
                        (":3000", {"m": True}),
                        (") → Express(", {}),
                        (":3001", {"m": True}),
                        (", 11개 REST API)는 메모리 스냅샷만 반환 → ", {}),
                        ("수 ms 수준 응답 · 일부 VM 장애에도 관제 유지", {"b": True, "hl": True}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=13.8,
        )

        # ---- Slide 13: Diagram - Dashboard Snapshot Cache ----
        add_diagram_slide(
            prs,
            "도해 : SRE 대시보드 백그라운드 스냅샷 수집 & 부하 테스트 구조",
            "03-dashboard-cache-aside.svg",
            tmp_dir,
            13,
            total,
            caption="※ Hubble 수집은 현재 Cilium 첫 번째 파드(items[0]) 200건 샘플링 (향후 hubble-relay 전체 수집으로 고도화 가능)",
        )

        # ---- Slide 14: Background - HPA & PDB ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "Background : HPA 오토스케일링 & PDB — 파드는 어떻게 늘고 줄까?", 14, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [("HPA (Horizontal Pod Autoscaler) 동작 흐름", {"b": True})],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Testing", {"m": True}),
                        ("에서 16개 프리셋(최대 200 VUs · 가상 사용자) 실행 → ", {}),
                        ("k6", {"m": True}),
                        (" / ", {}),
                        ("stress-ng", {"m": True}),
                        (" K8s Job이 부하 주입", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("metrics-server", {"m": True}),
                        (" 기준 ", {}),
                        ("requests.cpu 50%", {"b": True, "c": "red"}),
                        (" 초과 시 30초 안정화(", {}),
                        ("scaleUp", {"m": True}),
                        (") 후 자동 증설", {}),
                    ],
                },
                {
                    "level": 2,
                    "runs": [
                        ("HPA 5종: ", {"b": True}),
                        ("nginx-web(3→10) · httpbin(2→6) · redis/postgres*(1→4) · rabbitmq*(1→3)", {"m": True}),
                        ("  (*DB/MQ는 로컬 실험용, 실운영은 Read Replica 권장)", {"c": "muted"}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("늘릴 때는 빠른데 왜 줄일 때는 120초를 기다릴까?", {"b": True, "c": "blue"})],
                    "space_before": 9,
                },
                {
                    "level": 1,
                    "runs": [
                        ("부하가 잠깐 빠졌다고 바로 줄이면 직후 트래픽에 Cold Start 에러 발생 → ", {}),
                        ("플래핑 방지를 위해 scaleDown 120초 대기", {"b": True, "hl": True}),
                        (" (대시보드 프리셋 쿨다운 60초보다 길어 축소 관찰 시 커스텀 150초+ 권장)", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("헷갈리기 쉬운 구분: HPA minReplicas vs PDB (파드 중단 예산)", {"b": True, "c": "green"})],
                    "space_before": 9,
                },
                {
                    "level": 1,
                    "runs": [
                        ("HPA 스케일다운 하한은 ", {}),
                        ("minReplicas", {"m": True, "b": True}),
                        ("가 제어 / ", {}),
                        ("PDB", {"b": True, "c": "green"}),
                        ("는 ", {}),
                        ("kubectl drain", {"m": True}),
                        (" 등 Eviction API 자발적 중단에 동작 (6종 전체 적용)", {}),
                    ],
                },
                {
                    "level": 2,
                    "runs": [
                        ("※ 현재 한계: ", {"b": True, "c": "amber"}),
                        ("1-replica 앱에 ", {}),
                        ("minAvailable=1", {"m": True}),
                        ("을 걸어 단일 워커 drain 시 타임아웃 발생 → 실운영은 2-replica 이상에만 PDB 권장", {"c": "muted"}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=13.8,
        )

        # ---- Slide 15: Diagram - HPA Scaling Timeline ----
        add_diagram_slide(
            prs,
            "도해 : k6 부하 → CPU 50% 돌파 → HPA 확장 · 쿨다운 · 축소 타임라인",
            "04-hpa-scaling.svg",
            tmp_dir,
            15,
            total,
            caption="※ 좌측 Y축(파드 수)과 우측 Y축(CPU %)의 인과관계 — CPU 50% 돌파 → 30초 후 확장 → 부하 종료 후 120초 안정화 대기",
        )

        # ---- Slide 16: #2 고려한 점 + 솔직한 현재 한계 ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(s, "#2 고려한 점 (Infrastructure) & 현재 한계", 16, total)
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [
                        ("예측한 문제점: ", {"b": True, "c": "red"}),
                        ("수동 구축은 1~2시간 소요 및 재현 불가 · 리소스 독점/특권 파드 위험 · 재부팅마다 DHCP IP 변경으로 클러스터 먹통", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("Solution & 실제 적용 수준", {"b": True, "c": "blue"})],
                    "space_before": 9,
                },
                {
                    "level": 1,
                    "runs": [
                        ("단일 설정 파일(SSoT) + 골든 이미지: ", {"b": True}),
                        ("clusters.json", {"m": True}),
                        (" 기준으로 17단계 스크립트 일관 동작, 구축 시간 ", {}),
                        ("45~60분 → 15~20분", {"b": True, "hl": True}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("정책·권한 가드레일: ", {"b": True}),
                        ("Quota·LimitRange + ", {}),
                        ("OPA Gatekeeper", {"b": True}),
                        ("(입구 정책 검사기: 특권 컨테이너 1종 ", {}),
                        ("deny", {"m": True}),
                        (" / NodePort·limit·라벨 3종 ", {}),
                        ("warn", {"m": True}),
                        (") + RBAC ClusterRole 2종(", {}),
                        ("namespace-admin · cluster-readonly", {"m": True}),
                        (")", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("Day-2 복구 & 백업 뼈대: ", {"b": True}),
                        ("boot.sh", {"m": True}),
                        (" IP Drift 복구 · ", {}),
                        ("shutdown.sh", {"m": True}),
                        (" 안전 정지 · 일일 ", {}),
                        ("etcd", {"m": True}),
                        (" 스냅샷(상태 DB, 로컬 5개) · ", {}),
                        ("Velero", {"m": True}),
                        ("(리소스 단위 백업) · Sealed Secrets 컨트롤러", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [("솔직한 현재 한계 & 다음 고도화 과제", {"b": True, "c": "amber"})],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "runs": [
                        ("백업·보안 실전 마무리: ", {"b": True}),
                        ("Velero용 MinIO 미배포 · ", {}),
                        ("etcdctl", {"m": True}),
                        (" 사전 설치 및 복원(DR) 훈련 미실시 · Sealed Secrets 평문 데모 → ", {}),
                        ("kubeseal", {"m": True}),
                        (" 암호화 전환 필요", {}),
                    ],
                },
                {
                    "level": 1,
                    "runs": [
                        ("스크립트 포트 드리프트 정비: ", {"b": True}),
                        ("demo.sh", {"m": True}),
                        (" 대시보드 구 포트(", {}),
                        (":5173/:3000", {"m": True}),
                        (") 및 ", {}),
                        ("17-install-harbor.sh", {"m": True}),
                        (" 레지스트리 포트(", {}),
                        (":30500 vs :30400", {"m": True}),
                        (") 정합화 필요", {}),
                    ],
                },
            ],
            y=1.16,
            h=5.82,
            base_size=13.7,
        )

        # ---- Slide 17: TS #1 - IP Drift ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(
            s,
            "재부팅 DHCP IP Drift — 클러스터 4중 연쇄 장애",
            17,
            total,
            badge=("TS #1", C_RED, C_WHITE),
        )
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [
                        ("[배경] ", {"b": True, "c": "blue"}),
                        ("Tart VM은 재부팅마다 DHCP가 새 IP를 주는데, ", {}),
                        ("kubeadm", {"m": True}),
                        (" 클러스터는 최초 마스터 IP에 강하게 묶임 (Q. 고정 IP? → macOS Virtualization DHCP 특성상 미보장 → 자동 복구 전략 선택)", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [
                        ("[원인] ", {"b": True, "c": "red"}),
                        ("API 서버 주소만 바꿔서는 안 되고 4곳이 연쇄 실패:", {"b": True}),
                    ],
                    "space_before": 8,
                },
                {
                    "level": 1,
                    "prefix": "① ",
                    "runs": [
                        ("인증서 SAN(허용 IP 목록) 누락: ", {"b": True}),
                        ("--service-cidr", {"m": True}),
                        (" 누락 시 기본 ", {}),
                        ("10.96.0.1", {"m": True}),
                        (" 발급 → CoreDNS TLS 검증 실패 (dev는 ", {}),
                        ("10.97.0.1", {"m": True}),
                        (" 필수)", {}),
                    ],
                },
                {
                    "level": 1,
                    "prefix": "② ",
                    "runs": [
                        ("정적 파드 메모리 캐시: ", {"b": True}),
                        (".conf", {"m": True}),
                        ("를 고쳐도 컨트롤 플레인이 옛 IP를 메모리에 유지 (kubelet이 YAML 폴더 직접 감시)", {}),
                    ],
                },
                {
                    "level": 1,
                    "prefix": "③ ",
                    "runs": [
                        ("워커 kubelet 고립: ", {"b": True}),
                        ("워커 노드의 ", {}),
                        ("kubelet.conf", {"m": True}),
                        ("가 옛 마스터 IP를 바라봐 ", {}),
                        ("NotReady", {"m": True}),
                    ],
                },
                {
                    "level": 1,
                    "prefix": "④ ",
                    "runs": [
                        ("Cilium CNI 다운: ", {"b": True}),
                        ("KUBERNETES_SERVICE_HOST", {"m": True}),
                        ("에 옛 IP가 고정되어 클러스터 네트워크 마비", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [
                        ("[해결 및 결과] ", {"b": True, "c": "green"}),
                        ("boot.sh", {"m": True}),
                        ("(로컬 kubeconfig 갱신 선행) → ", {}),
                        ("fix-cluster-ip-drift.sh", {"m": True, "b": True}),
                        ("로 4단계 자동화 → ", {}),
                        ("데이터 보존 상태로 클러스터당 1~2분 안에 정상 수렴", {"b": True, "hl": True}),
                        (" (다음 장 도해)", {}),
                    ],
                    "space_before": 9,
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.0,
        )

        # ---- Slide 18: Diagram - IP Drift 4-Step Recovery ----
        add_diagram_slide(
            prs,
            "도해 : 재부팅 DHCP IP Drift 발생 구조 & 4단계 자동 복구 흐름",
            "05-ip-drift-recovery.svg",
            tmp_dir,
            18,
            total,
            caption="※ ① SAN과 ④ env 변경만 조건부 스킵, ②~④ 재기동은 매 실행 시 수행하는 결과 수렴형 복구 (초기화 필요 시 reset-cluster.sh)",
        )

        # ---- Slide 19: TS #2 - Cilium Bootstrap ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(
            s,
            "Cilium 부트스트랩 순환의존성 & Tart L2 격리",
            19,
            total,
            badge=("TS #2", C_RED, C_WHITE),
        )
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [
                        ("[배경] ", {"b": True, "c": "blue"}),
                        ("eBPF 성능을 쓰려고 ", {}),
                        ("kubeadm init --skip-phases=addon/kube-proxy", {"m": True}),
                        ("로 kube-proxy 없이 클러스터를 올린 뒤 Cilium 설치 (BUG-003 · BUG-004)", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [
                        ("[원인] ", {"b": True, "c": "red"}),
                        ("네트워크 부트스트랩 단계에서 2가지 장벽이 연달아 발생:", {"b": True}),
                    ],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "prefix": "① ",
                    "runs": [
                        ("Tart 기본 NAT의 VM 간 L2 단절 (BUG-003): ", {"b": True}),
                        ("macOS 기본 NAT는 호스트↔VM만 허용하고 VM↔VM 패킷은 막아 ", {}),
                        ("worker → master 100% packet loss", {"m": True}),
                        (" → ", {}),
                        ("kubeadm join", {"m": True}),
                        (" 실패", {}),
                    ],
                },
                {
                    "level": 1,
                    "prefix": "② ",
                    "runs": [
                        ("부트스트랩 '닭과 달걀' 순환의존성 (BUG-004): ", {"b": True}),
                        ("Cilium이 뜰 때 K8s API 가상 주소(", {}),
                        ("ClusterIP 10.96.0.1:443", {"m": True}),
                        (")로 접속 시도. 그런데 kube-proxy가 없으니 그 라우팅을 열어줄 주인공이 바로 ", {}),
                        ("아직 안 뜬 Cilium 자신", {"b": True, "hl": True}),
                        (" → 무한 ", {}),
                        ("i/o timeout", {"m": True}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [
                        ("[해결 및 결과]", {"b": True, "c": "green"}),
                    ],
                    "space_before": 10,
                },
                {
                    "level": 1,
                    "prefix": "① ",
                    "runs": [
                        ("VM 기동 시 ", {}),
                        ("--net-softnet-allow=0.0.0.0/0", {"m": True, "b": True}),
                        ("으로 소프트웨어 L2 통신 개방 (", {}),
                        ("192.168.65.x / 66.x", {"m": True}),
                        (")", {}),
                    ],
                },
                {
                    "level": 1,
                    "prefix": "② ",
                    "runs": [
                        ("Cilium Helm 설치 시 ", {}),
                        ("k8sServiceHost=<마스터 실제 IP>, k8sServicePort=6443", {"m": True, "b": True}),
                        (" 직접 지정으로 ClusterIP 우회 → ", {}),
                        ("4개 클러스터 모두 Ready 확인", {"b": True, "c": "green"}),
                    ],
                },
            ],
            y=1.18,
            h=5.78,
            base_size=14.2,
        )

        # ---- Slide 20: TS #3 - Keycloak 3-way CrashLoop ----
        s = prs.slides.add_slide(blank)
        set_slide_bg(s)
        add_header(
            s,
            "Keycloak 40회 크래시 — 방화벽·메시·프로브 3중 충돌",
            20,
            total,
            badge=("TS #3", C_RED, C_WHITE),
        )
        add_bullets(
            s,
            [
                {
                    "level": 0,
                    "runs": [
                        ("[배경] ", {"b": True, "c": "blue"}),
                        ("dev 클러스터에서 PostgreSQL(", {}),
                        ("SELECT 1", {"m": True}),
                        (")과 DNS는 멀쩡한데 Keycloak 파드만 ", {}),
                        ("Connection reset", {"m": True}),
                        ("과 타임아웃을 겪으며 40회 이상 재시작 반복", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [
                        ("[원인] ", {"b": True, "c": "red"}),
                        ("레이어별로 벗겨 보니 3가지 문제가 동시에 겹쳐 있었음:", {"b": True}),
                    ],
                    "space_before": 8,
                },
                {
                    "level": 1,
                    "prefix": "① ",
                    "runs": [
                        ("제로 트러스트 뒷문(Egress) 누락: ", {"b": True}),
                        ("Postgres Ingress(:5432)만 열고 Keycloak Egress(:5432)를 빼먹어 출발지 드롭(무응답)", {}),
                    ],
                },
                {
                    "level": 1,
                    "prefix": "② ",
                    "runs": [
                        ("Istio STRICT mTLS 충돌: ", {"b": True}),
                        ("DB 예외 규칙과 엇갈리며 Keycloak은 평문 TCP, Postgres 사이드카는 mTLS를 요구해 리셋", {}),
                    ],
                },
                {
                    "level": 1,
                    "prefix": "③ ",
                    "runs": [
                        ("Keycloak 26.x 헬스체크 포트 변경: ", {"b": True}),
                        ("헬스 엔드포인트가 ", {}),
                        ("8080 → 9000", {"m": True, "b": True, "c": "red"}),
                        ("으로 바뀌어, 정상 기동한 파드를 Liveness Probe가 계속 강제 종료(재시작)", {}),
                    ],
                },
                {
                    "level": 0,
                    "runs": [
                        ("[해결 및 결과] ", {"b": True, "c": "green"}),
                        ("allow-keycloak-egress.yaml", {"m": True}),
                        (" 추가 + 두 파드 사이드카 제외(", {}),
                        ("inject: false", {"m": True}),
                        (") · 버전 ", {}),
                        ("26.1", {"m": True}),
                        (" 고정 + Probe ", {}),
                        ("9000", {"m": True}),
                        (" 수정 → ", {}),
                        ("11.3초 만에 1/1 Running (:30880 HTTP 302 로그인 정상 리다이렉트)", {"b": True, "hl": True}),
                    ],
                    "space_before": 9,
                },
            ],
            y=1.18,
            h=4.68,
            base_size=14.0,
        )

        # Visually separated Bonus Tip box at bottom of Slide 20
        add_callout_box(
            s,
            [
                ("[스터디 보너스 팁 · BUG-008]  ", {"b": True, "c": "amber", "s": 12}),
                (
                    "Grafana에서도 Prometheus·Loki가 둘 다 isDefault: true를 주장해 7회 크래시 발생(loki-values.yaml 키 불일치 isDefaultDatasource → ConfigMap 패치로 복구, values 영구 수정 필요). Helm 차트 조합 시 기본값 충돌은 늘 의심할 것!",
                    {"c": "dark", "s": 12},
                ),
            ],
            x=0.60,
            y=6.04,
            w=12.13,
            h=0.86,
            bg=C_AMBER_BG,
            border=C_AMBER,
            font_size=12,
        )

        prs.save(str(OUT_PPTX))
        print(f"Generated {OUT_PPTX} ({len(prs.slides)} slides, title={prs.core_properties.title})")


if __name__ == "__main__":
    build_deck()
