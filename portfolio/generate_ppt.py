#!/usr/bin/env python3
"""
Generate a diagram-first 14-slide widescreen (16:9) Portfolio PPTX
for the Tart Multi-Cluster Kubernetes Infrastructure (IaC_apple_sillicon) project.
"""

from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# ---------------------------------------------------------------------------
# Design System
# ---------------------------------------------------------------------------
FONT_NAME = "Apple SD Gothic Neo"

C_NAVY       = RGBColor(0x0F, 0x17, 0x2A)  # Hero dark background / primary text
C_NAVY_MID   = RGBColor(0x1E, 0x29, 0x3B)  # Dark card fill
C_SLATE_BG   = RGBColor(0xF8, 0xFA, 0xFC)  # Light canvas
C_WHITE      = RGBColor(0xFF, 0xFF, 0xFF)
C_BORDER     = RGBColor(0xCB, 0xD5, 0xE1)
C_MUTED      = RGBColor(0x47, 0x55, 0x69)
C_LIGHT_TXT  = RGBColor(0x94, 0xA3, 0xB8)

C_BLUE       = RGBColor(0x25, 0x63, 0xEB)  # Kubernetes Blue
C_BLUE_BG    = RGBColor(0xEF, 0xF6, 0xFF)
C_TEAL       = RGBColor(0x0D, 0x94, 0x88)  # Cilium / eBPF Teal
C_TEAL_BG    = RGBColor(0xF0, 0xFD, 0xFA)
C_INDIGO     = RGBColor(0x4F, 0x46, 0xE5)  # Mesh / CI-CD Indigo
C_INDIGO_BG  = RGBColor(0xEE, 0xF2, 0xFF)
C_AMBER      = RGBColor(0xD9, 0x77, 0x06)  # Caution / Trade-off Amber
C_AMBER_BG   = RGBColor(0xFF, 0xFB, 0xEB)
C_RED        = RGBColor(0xDC, 0x26, 0x26)  # Symptom / Error Red
C_RED_BG     = RGBColor(0xFE, 0xF2, 0xF2)
C_GREEN      = RGBColor(0x05, 0x96, 0x69)  # Resolved / OK Green
C_GREEN_BG   = RGBColor(0xEC, 0xFD, 0xF5)
C_PURPLE     = RGBColor(0x7C, 0x3A, 0xED)
C_PURPLE_BG  = RGBColor(0xF5, 0xF3, 0xFF)

GITHUB_URL = "https://github.com/iamywl/IaC_apple_sillicon"
EMAIL_STR  = "yoonwoodev@kakao.com"


# ---------------------------------------------------------------------------
# Shape & Typography Helpers
# ---------------------------------------------------------------------------
def set_bg(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, x, y, w, h, fill_color, border_color=None, border_pt=1.0,
             shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06):
    shp = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if shape_type == MSO_SHAPE.ROUNDED_RECTANGLE and len(shp.adjustments) > 0:
        shp.adjustments[0] = radius
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill_color
    if border_color is not None:
        shp.line.color.rgb = border_color
        shp.line.width = Pt(border_pt)
    else:
        shp.line.fill.background()
    shp.shadow.inherit = False
    return shp


def add_text(slide, x, y, w, h, text, size=12, bold=False, color=C_NAVY,
             align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP, url=None, line_spacing=1.15):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)

    lines = text.split("\n")
    for idx, line in enumerate(lines):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = line_spacing
        run = p.add_run()
        run.text = line
        run.font.name = FONT_NAME
        run.font.size = Pt(size)
        run.font.bold = bold
        run.font.color.rgb = color
        if url and idx == 0:
            run.hyperlink.address = url
    return tb


def add_box_text(shape, title=None, body=None, title_size=12, body_size=10,
                 title_color=C_NAVY, body_color=C_MUTED, align=PP_ALIGN.LEFT,
                 valign=MSO_ANCHOR.TOP, pad_x=0.10, pad_y=0.07):
    tf = shape.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(pad_x)
    tf.margin_right = Inches(pad_x)
    tf.margin_top = Inches(pad_y)
    tf.margin_bottom = Inches(pad_y)

    first = True
    if title:
        for line in title.split("\n"):
            p = tf.paragraphs[0] if first else tf.add_paragraph()
            first = False
            p.alignment = align
            p.line_spacing = 1.12
            r = p.add_run()
            r.text = line
            r.font.name = FONT_NAME
            r.font.size = Pt(title_size)
            r.font.bold = True
            r.font.color.rgb = title_color
    if body:
        for line in body.split("\n"):
            p = tf.paragraphs[0] if first else tf.add_paragraph()
            first = False
            p.alignment = align
            p.space_before = Pt(2) if title else Pt(0)
            p.line_spacing = 1.15
            r = p.add_run()
            r.text = line
            r.font.name = FONT_NAME
            r.font.size = Pt(body_size)
            r.font.bold = False
            r.font.color.rgb = body_color
    return shape


def add_arrow(slide, x, y, w, h, color=C_BLUE, direction="right"):
    shape_map = {
        "right": MSO_SHAPE.RIGHT_ARROW,
        "down":  MSO_SHAPE.DOWN_ARROW,
        "left":  MSO_SHAPE.LEFT_ARROW,
        "up":    MSO_SHAPE.UP_ARROW,
    }
    shp = slide.shapes.add_shape(shape_map[direction], Inches(x), Inches(y), Inches(w), Inches(h))
    shp.fill.solid()
    shp.fill.fore_color.rgb = color
    shp.line.fill.background()
    shp.shadow.inherit = False
    return shp


def add_chevron(slide, x, y, w, h, fill_color, title, body, title_size=11, body_size=9):
    shp = slide.shapes.add_shape(MSO_SHAPE.CHEVRON, Inches(x), Inches(y), Inches(w), Inches(h))
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill_color
    shp.line.fill.background()
    shp.shadow.inherit = False
    add_box_text(shp, title=title, body=body, title_size=title_size, body_size=body_size,
                 title_color=C_WHITE, body_color=RGBColor(0xE2, 0xE8, 0xF0),
                 align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, pad_x=0.18, pad_y=0.05)
    return shp


def add_pill(slide, x, y, w, h, fill_color, text, text_color=C_WHITE, size=9.5, url=None):
    shp = add_rect(slide, x, y, w, h, fill_color, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.45)
    tf = shp.text_frame
    tf.word_wrap = False
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = text
    r.font.name = FONT_NAME
    r.font.size = Pt(size)
    r.font.bold = True
    r.font.color.rgb = text_color
    if url:
        r.hyperlink.address = url
    return shp


def add_header(slide, section_tag, title, subtitle, page_num, total_pages=14):
    set_bg(slide, C_SLATE_BG)
    # Top slim accent bar
    add_rect(slide, 0, 0, 13.333, 0.08, C_BLUE, shape_type=MSO_SHAPE.RECTANGLE)
    # Tag pill
    add_pill(slide, 0.5, 0.24, 2.3, 0.28, C_BLUE_BG, section_tag, text_color=C_BLUE, size=9)
    # Title
    add_text(slide, 0.5, 0.56, 11.8, 0.44, title, size=22, bold=True, color=C_NAVY)
    # Subtitle
    add_text(slide, 0.5, 1.00, 12.2, 0.30, subtitle, size=11, bold=False, color=C_MUTED)
    # Divider
    add_rect(slide, 0.5, 1.33, 12.333, 0.015, C_BORDER, shape_type=MSO_SHAPE.RECTANGLE)
    # Footer
    add_text(slide, 0.5, 7.12, 7.5, 0.28,
             "Tart Multi-Cluster Kubernetes Infrastructure  |  github.com/iamywl/IaC_apple_sillicon",
             size=8.5, color=C_LIGHT_TXT)
    add_text(slide, 11.8, 7.12, 1.033, 0.28, f"{page_num} / {total_pages}",
             size=8.5, bold=True, color=C_MUTED, align=PP_ALIGN.RIGHT)


def add_kpi_card(slide, x, y, w, h, num, label, accent=C_BLUE, dark=False):
    fill = C_NAVY_MID if dark else C_WHITE
    border = RGBColor(0x33, 0x41, 0x55) if dark else C_BORDER
    card = add_rect(slide, x, y, w, h, fill, border_color=border, border_pt=1.0, radius=0.10)
    # Left accent bar
    add_rect(slide, x, y + 0.12, 0.07, h - 0.24, accent, shape_type=MSO_SHAPE.RECTANGLE)
    add_text(slide, x + 0.16, y + 0.08, w - 0.22, h * 0.55, num,
             size=20, bold=True, color=C_WHITE if dark else accent)
    add_text(slide, x + 0.16, y + h * 0.56, w - 0.22, h * 0.38, label,
             size=9.5, bold=False, color=C_LIGHT_TXT if dark else C_MUTED)
    return card


# ---------------------------------------------------------------------------
# Build Presentation
# ---------------------------------------------------------------------------
def build_presentation(output_path: Path):
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Pre-create all 14 slides so Slide 3 can wire internal slide hyperlinks cleanly
    slides = [prs.slides.add_slide(blank_layout) for _ in range(14)]

    # =======================================================================
    # SLIDE 1: 표지 (Cover)
    # =======================================================================
    s1 = slides[0]
    set_bg(s1, C_NAVY)
    # Decorative geometric accent stripes on right
    add_rect(s1, 10.6, 0, 2.733, 7.5, C_NAVY_MID, shape_type=MSO_SHAPE.RECTANGLE)
    add_rect(s1, 10.52, 0, 0.08, 7.5, C_BLUE, shape_type=MSO_SHAPE.RECTANGLE)

    # Top badge
    add_pill(s1, 0.75, 0.85, 3.8, 0.36, RGBColor(0x1D, 0x4E, 0xD8),
             "INFRASTRUCTURE / DEVOPS / SRE PORTFOLIO", C_WHITE, size=9.5)

    # Main Title
    add_text(s1, 0.75, 1.45, 9.4, 1.5,
             "Tart Multi-Cluster\nKubernetes Infrastructure",
             size=40, bold=True, color=C_WHITE, line_spacing=1.08)

    # Subtitle
    add_text(s1, 0.75, 3.15, 9.3, 0.9,
             "Apple Silicon Mac 1대 위에 6개 K8s 클러스터 · 14대 VM을 코드로 자동 구축하고\n"
             "eBPF Zero-Trust · Istio 메시 · 풀스택 SRE 대시보드까지 실측 검증한 인프라 프로젝트",
             size=14, color=RGBColor(0xCB, 0xD5, 0xE1), line_spacing=1.35)

    # KPI Strip (5 cards)
    kpis = [
        ("6 Clusters", "14 ARM64 VMs", C_BLUE),
        ("17-Phase", "원클릭 IaC 파이프라인", C_TEAL),
        ("67% 단축", "골든 이미지 45→15분", C_INDIGO),
        ("< 10ms", "SRE 캐시 API 응답", C_GREEN),
        ("791장", "CNCF 5종 실측 캡처", C_AMBER),
    ]
    for i, (num, lbl, col) in enumerate(kpis):
        add_kpi_card(s1, 0.75 + i * 1.92, 4.45, 1.80, 1.05, num, lbl, accent=col, dark=True)

    # Right-panel visual stack diagram (mini preview)
    add_text(s1, 10.85, 0.85, 2.2, 0.35, "ARCHITECTURE STACK", size=9.5, bold=True, color=C_LIGHT_TXT)
    mini_layers = [
        ("L7  SRE Dashboard · k6", C_BLUE),
        ("L6  Jenkins · ArgoCD · Harbor", C_INDIGO),
        ("L5  Prometheus · Loki · Hubble", C_TEAL),
        ("L4  Istio mTLS · Zero-Trust", C_PURPLE),
        ("L3  kubeadm v1.31 · HPA/PDB", C_BLUE),
        ("L2  Cilium eBPF · containerd", C_TEAL),
        ("L1  Tart VM · Terraform · Bash", C_AMBER),
    ]
    for idx, (txt, col) in enumerate(mini_layers):
        b = add_rect(s1, 10.85, 1.32 + idx * 0.72, 2.18, 0.56, C_NAVY, border_color=col, border_pt=1.5, radius=0.12)
        add_box_text(b, title=txt, title_size=9.5, title_color=C_WHITE,
                     align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, pad_x=0.05, pad_y=0.02)

    # Bottom author / GitHub bar
    add_text(s1, 0.75, 6.20, 6.5, 0.35, "GitHub:  https://github.com/iamywl/IaC_apple_sillicon",
             size=11, bold=True, color=RGBColor(0x60, 0xA5, 0xFA), url=GITHUB_URL)
    add_text(s1, 0.75, 6.58, 9.0, 0.35,
             f"Author: iamywl ({EMAIL_STR})   |   Period: 2026.02 ~ 2026.06 (144 Commits)",
             size=10.5, color=C_LIGHT_TXT)

    # =======================================================================
    # SLIDE 2: 슬로건 · 개발자 철학 · 이력 · 스킬스택 · Contact
    # =======================================================================
    s2 = slides[1]
    add_header(s2, "01 · PROFILE & PHILOSOPHY",
               "개발자 철학 · 이력 · 핵심 스킬스택",
               "“재현 불가능한 인프라는 기술 부채다 — 코드로 검증하고, 관측으로 증명한다.”", 2)

    # Left Top: 3-Pillar Philosophy Diagram
    add_text(s2, 0.5, 1.48, 5.8, 0.30, "💡 개발자로서의 3대 엔지니어링 철학", size=12.5, bold=True, color=C_NAVY)
    pillars = [
        ("1. Everything as Code", "SSoT(clusters.json) 하나로\n14 VM·6 클러스터 완전 재현", C_BLUE, C_BLUE_BG),
        ("2. Observability-First", "추측 금지 · Hubble/PromQL/\n실측 캡처로 근본 원인 특정", C_TEAL, C_TEAL_BG),
        ("3. Separation of Concerns", "관제↔워크로드 · 수집↔조회\n선언형↔명령형 철저한 분리", C_INDIGO, C_INDIGO_BG),
    ]
    for i, (t, b, col, bg) in enumerate(pillars):
        cx = 0.5 + i * 2.02
        card = add_rect(s2, cx, 1.84, 1.90, 1.48, bg, border_color=col, border_pt=1.2, radius=0.08)
        add_box_text(card, title=t, body=b, title_size=10.5, body_size=9.2,
                     title_color=col, body_color=C_NAVY, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # Left Middle: Experience / Activity Timeline
    add_text(s2, 0.5, 3.50, 5.8, 0.30, "📌 주요 이력 및 연구 활동", size=12.5, bold=True, color=C_NAVY)
    tl_box = add_rect(s2, 0.5, 3.84, 5.95, 2.25, C_WHITE, border_color=C_BORDER, radius=0.06)
    # Timeline vertical line
    add_rect(s2, 0.78, 4.05, 0.04, 1.82, C_BLUE, shape_type=MSO_SHAPE.RECTANGLE)
    tl_items = [
        ("2026.02 ~ 06", "Tart Multi-Cluster K8s IaC & SRE Dashboard 단독 구축 (144 커밋)"),
        ("2026.03 ~ 06", "CNCF 5종(KCNA·KCSA·CKA·CKAD·CKS) 실측 랩 (110문서·791캡처)"),
        ("2026.03 ~ 04", "21개 클라우드 네이티브 오픈소스 심화 분석 문서화 (156문서)"),
        ("진행 / 목표", "DevOps · SRE · Cloud Infra Engineer (SSAFY / 이직 포트폴리오)"),
    ]
    for idx, (dt, desc) in enumerate(tl_items):
        yy = 4.02 + idx * 0.50
        add_rect(s2, 0.72, yy + 0.06, 0.16, 0.16, C_BLUE, shape_type=MSO_SHAPE.OVAL)
        add_text(s2, 0.98, yy, 1.25, 0.35, dt, size=9.5, bold=True, color=C_BLUE)
        add_text(s2, 2.22, yy, 4.10, 0.42, desc, size=9.5, color=C_NAVY)

    # Left Bottom: Contact Bar
    c_bar = add_rect(s2, 0.5, 6.24, 5.95, 0.72, C_NAVY, radius=0.10)
    add_text(s2, 0.68, 6.32, 5.6, 0.25, "CONTACT", size=8.5, bold=True, color=C_LIGHT_TXT)
    add_text(s2, 0.68, 6.56, 3.2, 0.30, "GitHub: github.com/iamywl", size=10, bold=True,
             color=RGBColor(0x60, 0xA5, 0xFA), url=GITHUB_URL)
    add_text(s2, 3.55, 6.56, 2.8, 0.30, f"Email: {EMAIL_STR}", size=10, bold=True, color=C_WHITE)

    # Right: 6-Domain Skill Stack Matrix
    add_text(s2, 6.72, 1.48, 6.1, 0.30, "🛠 핵심 기술 스택 (Skill Stack Matrix)", size=12.5, bold=True, color=C_NAVY)
    skills = [
        ("Infra & IaC", "Tart VM (Hypervisor.framework)\nTerraform (3-Module Chain)\nBash 멱등성 라이브러리 · Golden Image", C_BLUE),
        ("Kubernetes & Runtime", "kubeadm v1.31 · containerd 2.x\ngVisor(runsc) · HPA / PDB / Quota\netcd 스냅샷 · Velero DR", C_TEAL),
        ("Networking & Mesh", "Cilium eBPF (kube-proxy 대체)\nHubble L3/L4/L7 플로우 관측\nIstio (STRICT mTLS · Canary · CB)", C_INDIGO),
        ("Security & DevSecOps", "CiliumNetworkPolicy Zero-Trust\nKyverno · OPA Gatekeeper · Falco\nTrivy · Sealed Secrets · Keycloak IAM", C_PURPLE),
        ("Observability & Test", "Prometheus · Grafana · Loki\nAlertManager (8 Rules)\nk6 (16 Scenarios) · stress-ng", C_AMBER),
        ("CI/CD & SRE Tooling", "Jenkins (K8s 동적 Agent · 7-Stage)\nArgoCD GitOps · Harbor · Helm v3\nReact 19 · TypeScript · Express · SSH Pool", C_GREEN),
    ]
    for i, (cat, items, col) in enumerate(skills):
        col_i = i % 2
        row_i = i // 2
        sx = 6.72 + col_i * 3.12
        sy = 1.84 + row_i * 1.74
        card = add_rect(s2, sx, sy, 2.98, 1.60, C_WHITE, border_color=C_BORDER, radius=0.08)
        add_rect(s2, sx, sy, 2.98, 0.36, col, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
        add_text(s2, sx + 0.12, sy + 0.05, 2.75, 0.28, cat, size=10.5, bold=True, color=C_WHITE)
        add_text(s2, sx + 0.12, sy + 0.44, 2.76, 1.10, items, size=9.3, color=C_NAVY, line_spacing=1.25)

    # =======================================================================
    # SLIDE 3: 프로젝트 서머리 & 빠른 탐색 (Internal Slide Links!)
    # =======================================================================
    s3 = slides[2]
    add_header(s3, "02 · PROJECT SUMMARY",
               "프로젝트 서머리 & 모듈별 상세 바로가기",
               "각 카드를 클릭하면 해당 아키텍처·시나리오·트러블슈팅 상세 슬라이드로 바로 이동합니다.", 3)

    modules = [
        ("① 멀티클러스터 IaC 파이프라인", "6 클러스터 · 14 VM · 17단계 자동화\nTerraform 3모듈 + 골든 이미지(67%↓)", "→ Slide 4, 7 이동", C_BLUE, slides[3]),
        ("② 아키텍처 결정 & 스택 트레이드오프", "8대 ADR 의사결정 근거\nAWS/Ansible 대신 로컬 스택을 택한 이유", "→ Slide 5, 6 이동", C_INDIGO, slides[4]),
        ("③ Zero-Trust L7 & Istio 서비스 메시", "Cilium eBPF(kube-proxy 대체)\nGET 필터 · STRICT mTLS · 카나리 80/20", "→ Slide 8 이동", C_TEAL, slides[7]),
        ("④ 풀스택 SRE 대시보드 & k6 스케일링", "SSH Pool + 4수집기 + <10ms 캐시\n16개 부하 시나리오 → HPA 연쇄 확장", "→ Slide 9 이동", C_GREEN, slides[8]),
        ("⑤ Jenkins 7단계 CI & ArgoCD GitOps", "K8s 동적 빌드 Pod · 보안 스캔\nAuto-Sync · Self-Heal · Harbor · Sealed", "→ Slide 10 이동", C_PURPLE, slides[9]),
        ("⑥ 실전 트러블슈팅 7선 & CNCF 5종 랩", "IP Drift · Cilium 순환 · Keycloak 3중장애\nGrafana · gVisor v3 · 791장 실측 캡처", "→ Slide 11, 12 이동", C_RED, slides[10]),
    ]
    for i, (title, desc, link_lbl, col, target_slide) in enumerate(modules):
        cx = 0.5 + (i % 3) * 4.18
        cy = 1.52 + (i // 3) * 1.88
        card = add_rect(s3, cx, cy, 3.98, 1.72, C_WHITE, border_color=col, border_pt=1.5, radius=0.08)
        card.click_action.target_slide = target_slide
        add_rect(s3, cx, cy, 0.10, 1.72, col, shape_type=MSO_SHAPE.RECTANGLE)
        add_text(s3, cx + 0.22, cy + 0.14, 3.65, 0.36, title, size=12, bold=True, color=C_NAVY)
        add_text(s3, cx + 0.22, cy + 0.56, 3.65, 0.72, desc, size=9.8, color=C_MUTED, line_spacing=1.22)
        p_lbl = add_pill(s3, cx + 2.38, cy + 1.32, 1.46, 0.28, col, link_lbl, C_WHITE, size=8.5)
        p_lbl.click_action.target_slide = target_slide

    # Bottom 3 Executive Q&A Boxes
    qas = [
        ("🏆 가장 큰 규모의 프로젝트",
         "단일 Mac(128GB) 위 6개 K8s 클러스터·14 VM·71 매니페스트·40 TS/React 파일·144 커밋을 1인 통합 구축",
         C_BLUE_BG, C_BLUE),
        ("🔬 주요 연구 분야",
         "Cloud-Native IaC 재현성 · eBPF 커널 네트워킹 · Zero-Trust 보안 · 부하 기반 HPA 정량 성능 공학",
         C_TEAL_BG, C_TEAL),
        ("🔗 GitHub & 검증 산출물",
         "github.com/iamywl/IaC_apple_sillicon\n(36 스크립트 · 13 TF · 110 K8s문서 · 791 실측캡처)",
         C_NAVY, C_WHITE),
    ]
    for i, (qt, qb, bg, tc) in enumerate(qas):
        qx = 0.5 + i * 4.18
        is_dark = (bg == C_NAVY)
        box = add_rect(s3, qx, 5.42, 3.98, 1.52, bg, border_color=C_BLUE if is_dark else tc, border_pt=1.2, radius=0.08)
        add_text(s3, qx + 0.16, 5.52, 3.66, 0.32, qt, size=11, bold=True, color=tc)
        add_text(s3, qx + 0.16, 5.88, 3.66, 0.96, qb, size=9.5,
                 color=RGBColor(0x93, 0xC5, 0xFD) if is_dark else C_NAVY,
                 url=GITHUB_URL if is_dark else None, line_spacing=1.25)

    # =======================================================================
    # SLIDE 4: 전체 멀티클러스터 아키텍처 도해
    # =======================================================================
    s4 = slides[3]
    add_header(s4, "03 · SYSTEM ARCHITECTURE",
               "전체 멀티클러스터 아키텍처 도해 (6 Clusters · 14 VMs)",
               "관제(platform)와 서비스(dev/staging/prod), 보안 실습(cks/seclab)을 물리 VM + 독립 CIDR로 완전 분리", 4)

    # Outer Host Frame
    add_rect(s4, 0.5, 1.48, 12.333, 5.48, C_WHITE, border_color=C_NAVY, border_pt=1.8, radius=0.04)
    add_pill(s4, 0.68, 1.58, 5.6, 0.30, C_NAVY,
             "Apple Silicon MacBook Pro (M4 Max · 16 Core · 128GB RAM · Hypervisor.framework)", C_WHITE, size=9.5)
    add_pill(s4, 9.65, 1.58, 3.0, 0.30, C_TEAL_BG, "softnet L3 VM↔VM 통신 · ARM64 Native", C_TEAL, size=9)

    # 6 Cluster Blocks (2 rows x 3 cols inside Host)
    clusters = [
        ("platform (관제 · 3 VM · 7C/24G)", "CIDR: 10.10/16 · Svc: 10.96/16",
         "• master (2C/4G): Control Plane\n• worker1 (3C/12G): Prometheus·Grafana·Loki·Alert\n• worker2 (2C/8G): Jenkins·ArgoCD·Harbor·Velero",
         C_BLUE, C_BLUE_BG),
        ("dev (개발/실험 · 2 VM · 4C/12G)", "CIDR: 10.20/16 · Svc: 10.97/16",
         "• master (2C/4G): Control Plane\n• worker1 (2C/8G): Istio mTLS · Cilium L7 · HPA/PDB\n• 6 Demo Apps: nginx·httpbin·redis·pg·mq·keycloak",
         C_TEAL, C_TEAL_BG),
        ("staging (사전검증 · 2 VM · 4C/12G)", "CIDR: 10.30/16 · Svc: 10.98/16",
         "• master (2C/4G): Control Plane\n• worker1 (2C/8G): metrics-server · Quota\n• prod 배포 전 최종 검증 스테이지",
         C_INDIGO, C_INDIGO_BG),
        ("prod (운영 HA · 3 VM · 6C/20G)", "CIDR: 10.40/16 · Svc: 10.99/16",
         "• master (2C/4G): Control Plane\n• worker1/2 (각 2C/8G): 이중화 고가용성\n• Cilium eBPF · PDB · ResourceQuota · etcd DR",
         C_GREEN, C_GREEN_BG),
        ("cks (보안 실기 랩 · 2 VM · 4C/12G)", "CIDR: 10.50/16 · Svc: 10.100/16",
         "• master + worker1 (containerd 2.2.1 v3)\n• Kyverno 정책 · gVisor(runsc) 샌드박스\n• Trivy CVE 스캔 · etcd 암호화 실측",
         C_PURPLE, C_PURPLE_BG),
        ("seclab (런타임 보안 · 2 VM · 4C/12G)", "CIDR: 10.60/16 · Svc: 10.101/16",
         "• master + worker1 (보안 전용 격리 랩)\n• Falco 런타임 침입 탐지 커스텀 룰\n• Istio 1.24.2 PeerAuth STRICT 실측",
         C_AMBER, C_AMBER_BG),
    ]
    for i, (cname, cidr, detail, col, bg) in enumerate(clusters):
        cx = 0.72 + (i % 3) * 4.00
        cy = 2.02 + (i // 3) * 1.88
        box = add_rect(s4, cx, cy, 3.84, 1.72, bg, border_color=col, border_pt=1.4, radius=0.07)
        add_rect(s4, cx, cy, 3.84, 0.34, col, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.07)
        add_text(s4, cx + 0.10, cy + 0.04, 3.64, 0.26, cname, size=10, bold=True, color=C_WHITE)
        add_text(s4, cx + 0.10, cy + 0.38, 3.64, 0.24, cidr, size=8.5, bold=True, color=col)
        add_text(s4, cx + 0.10, cy + 0.64, 3.64, 1.02, detail, size=9, color=C_NAVY, line_spacing=1.22)

    # Bottom Control Plane Bar inside Host
    b1 = add_rect(s4, 0.72, 5.86, 5.80, 0.94, C_NAVY, border_color=C_BLUE, border_pt=1.2, radius=0.08)
    add_box_text(b1, title="⚙ Host IaC & Day-2 Control Layer",
                 body="clusters.json(SSoT) → Bash 17단계 + Terraform 3모듈 + Golden Image + fix-cluster-ip-drift.sh",
                 title_size=10.5, body_size=9, title_color=RGBColor(0x60, 0xA5, 0xFA), body_color=C_WHITE)

    add_arrow(s4, 6.60, 6.18, 0.36, 0.30, C_BLUE, "right")

    b2 = add_rect(s4, 7.04, 5.86, 5.52, 0.94, C_NAVY, border_color=C_TEAL, border_pt=1.2, radius=0.08)
    add_box_text(b2, title="📊 Full-Stack SRE Operations Dashboard (React 19 + Express)",
                 body="SSH Connection Pool + 4 Collectors(5~30s) + Cache-Aside(<10ms) + k6 16 Scenarios + Hubble SVG",
                 title_size=10.5, body_size=9, title_color=RGBColor(0x5E, 0xEA, 0xD4), body_color=C_WHITE)

    # =======================================================================
    # SLIDE 5: 왜 이런 아키텍처를 선택했는가? (ADR 8대 의사결정 도해)
    # =======================================================================
    s5 = slides[4]
    add_header(s5, "04 · ARCHITECTURE DECISIONS (ADR)",
               "왜 이런 아키텍처를 선택했는가? — 핵심 의사결정 8선",
               "모든 기술 선택은 대안 비교와 명확한 공학적 근거(AS-IS 한계 → TO-BE 선택)에 기반합니다.", 5)

    adrs = [
        ("ADR-1 · Tart VM", "Docker Desktop(단일노드)\nVirtualBox(x86 느림)", "Apple Hypervisor 네이티브\nCLI 자동화 + 14 VM 구동", C_BLUE),
        ("ADR-2 · 4+2 멀티클러스터", "단일 클러스터 +\nNamespace 논리 분리", "관제/서비스/보안 물리 분리\n장애 전파 차단 · CIDR 격리", C_TEAL),
        ("ADR-3 · kubeadm", "k3s / kind / minikube\n(내부 동작 추상화)", "PKI · Static Pod · etcd\n직접 제어 + kube-proxy 제거", C_INDIGO),
        ("ADR-4 · Bash + Terraform", "Bash 단독(상태 없음)\nTF 단독(Provider 부재)", "TF 상태/의존성 체인 +\nBash 디버깅·Day-2 운영", C_PURPLE),
        ("ADR-5 · Cilium eBPF", "kube-proxy(iptables O(n))\n+ Flannel/Calico 분리", "eBPF 해시맵 O(1) 처리 +\nL7 필터 + Hubble 단일 통합", C_TEAL),
        ("ADR-6 · softnet 통신", "NAT(VM↔VM 불가)\nBridged(Wi-Fi 미지원)", "VM 간 직접 L3 통신 확보\n(DHCP 변동은 스크립트 복구)", C_BLUE),
        ("ADR-7 · Golden Image", "매번 10대 VM 개별 설치\n(45~60분 소요)", "사전 베이킹(k8s-golden)\n15~20분 (설치 67% 단축)", C_GREEN),
        ("ADR-8 · Cache-Aside", "요청마다 10 VM SSH\n(10~30초 · 연쇄 실패)", "백그라운드 4수집기 + 캐시\n<10ms 응답 · 부분장애 격리", C_AMBER),
    ]
    for i, (title, old, new, col) in enumerate(adrs):
        cx = 0.5 + (i % 4) * 3.12
        cy = 1.52 + (i // 4) * 2.75
        add_rect(s5, cx, cy, 2.96, 2.55, C_WHITE, border_color=C_BORDER, radius=0.08)
        add_rect(s5, cx, cy, 2.96, 0.38, col, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
        add_text(s5, cx + 0.10, cy + 0.06, 2.76, 0.28, title, size=10.5, bold=True, color=C_WHITE)

        # AS-IS box
        b_old = add_rect(s5, cx + 0.12, cy + 0.48, 2.72, 0.72, C_RED_BG, border_color=RGBColor(0xFC, 0xA5, 0xA5), radius=0.08)
        add_box_text(b_old, title="대안의 한계", body=old, title_size=8.5, body_size=8.5,
                     title_color=C_RED, body_color=C_NAVY, pad_x=0.08, pad_y=0.04)
        # Down arrow
        add_arrow(s5, cx + 1.36, cy + 1.24, 0.24, 0.22, col, "down")
        # TO-BE box
        b_new = add_rect(s5, cx + 0.12, cy + 1.50, 2.72, 0.92, C_GREEN_BG, border_color=RGBColor(0x6E, 0xE7, 0xB7), radius=0.08)
        add_box_text(b_new, title="선택 근거", body=new, title_size=8.5, body_size=8.8,
                     title_color=C_GREEN, body_color=C_NAVY, pad_x=0.08, pad_y=0.04)

    # =======================================================================
    # SLIDE 6: 기술 스택 7계층 도해 & 더 좋은 스택을 쓰지 못한 이유
    # =======================================================================
    s6 = slides[5]
    add_header(s6, "05 · TECH STACK & TRADE-OFFS",
               "기술 스택 7계층 역할 도해 & 현실적 트레이드오프",
               "각 기술의 계층별 책임 범위와, 엔터프라이즈 대안 대신 본 스택을 선택한 현실적 제약·얻은 가치", 6)

    # Left: 7-Layer Stacked Visual Diagram
    add_text(s6, 0.5, 1.48, 6.2, 0.30, "📐 Top-Down 7계층 기술 스택 아키텍처", size=12, bold=True, color=C_NAVY)
    layers = [
        ("L7", "SRE UI & 부하테스트", "React 19 · TypeScript · Express · k6(16시나리오) · stress-ng", C_BLUE),
        ("L6", "CI/CD & GitOps", "Jenkins(7단계 K8s Agent) · ArgoCD · Harbor · Helm v3", C_INDIGO),
        ("L5", "Observability", "Prometheus · Grafana · Loki · AlertManager(8규칙) · Hubble", C_TEAL),
        ("L4", "Security & Mesh", "Istio(mTLS/Canary/CB) · Cilium L7 · Kyverno · Falco · Keycloak", C_PURPLE),
        ("L3", "Orchestration", "Kubernetes v1.31(kubeadm) · HPA/PDB · Quota · etcd/Velero", C_BLUE),
        ("L2", "CNI & Runtime", "Cilium eBPF(kube-proxy 대체) · containerd 2.x · gVisor(runsc)", C_TEAL),
        ("L1", "Infra & IaC", "Tart VM(14대) · Terraform(3모듈) · Bash(36스크립트) · SSoT", C_AMBER),
    ]
    for i, (lv, name, tools, col) in enumerate(layers):
        ly = 1.84 + i * 0.72
        add_rect(s6, 0.5, ly, 0.58, 0.62, col, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.12)
        add_text(s6, 0.5, ly + 0.14, 0.58, 0.34, lv, size=11, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
        card = add_rect(s6, 1.14, ly, 5.56, 0.62, C_WHITE, border_color=col, border_pt=1.0, radius=0.08)
        add_text(s6, 1.24, ly + 0.04, 5.40, 0.24, name, size=10, bold=True, color=col)
        add_text(s6, 1.24, ly + 0.29, 5.40, 0.28, tools, size=8.8, color=C_NAVY)

    # Right: Why NOT Better/Enterprise Stack? (5 Trade-off visual cards)
    add_text(s6, 6.96, 1.48, 5.8, 0.30, "⚖️ 더 좋은(엔터프라이즈) 스택을 쓰지 못한 이유 & 얻은 점", size=12, bold=True, color=C_NAVY)
    tradeoffs = [
        ("AWS EKS / GKE", "Tart + kubeadm", "6클러스터 상시 과금(월 수백만원) 제약 → 비용 0원 무제한 파괴/재구축 + Control Plane 내부 직접 체득"),
        ("Ansible", "Bash 멱등성 라이브러리", "동적 DHCP VM 14대 규모에서 인벤토리 오버헤드 제거·즉각 제어 (※ 100대+ 확장 시 Ansible 전환 인지)"),
        ("Datadog / SaaS APM", "Prom + Loki + 자체 UI", "유료 라이선스 제약 → 오픈소스 통합 충돌(BUG-008) 해결 및 Cache-Aside 대시보드 직접 구현"),
        ("MetalLB / Cloud LB", "NodePort + IP Drift 복구", "macOS softnet L2 BGP/고정IP 제약 → 재부팅 IP 변경 시 인증서·정적파드·CNI 자동 복구 직접 설계"),
        ("HashiCorp Vault HA", "Sealed Secrets + RBAC", "128GB 메모리 예산 최적화 → GitOps 친화적 경량 암호화로 'Git 평문 시크릿 금지' 원칙 달성"),
    ]
    for i, (ideal, actual, reason) in enumerate(tradeoffs):
        ty = 1.84 + i * 1.02
        add_rect(s6, 6.96, ty, 5.87, 0.92, C_WHITE, border_color=C_BORDER, radius=0.08)
        add_pill(s6, 7.08, ty + 0.10, 1.80, 0.26, C_AMBER_BG, f"대안: {ideal}", C_AMBER, size=8.3)
        add_arrow(s6, 8.94, ty + 0.14, 0.24, 0.18, C_MUTED, "right")
        add_pill(s6, 9.24, ty + 0.10, 2.15, 0.26, C_BLUE_BG, f"선택: {actual}", C_BLUE, size=8.3)
        add_text(s6, 7.08, ty + 0.42, 5.65, 0.46, reason, size=8.8, color=C_NAVY, line_spacing=1.18)

    # =======================================================================
    # SLIDE 7: 시나리오 A & B 도해 (원클릭 17단계 프로비저닝 & IP Drift 복구)
    # =======================================================================
    s7 = slides[6]
    add_header(s7, "06 · SCENARIO A & B",
               "시나리오 A·B 도해: 17단계 원클릭 구축 & IP Drift 자동 복구",
               "인프라 생성(Day-0/1)부터 재부팅 후 DHCP IP 변경 복구(Day-2)까지 완전 자동화 파이프라인", 7)

    # Top Section: Scenario A Chevron Pipeline
    add_text(s7, 0.5, 1.48, 12.2, 0.30, "🚀 시나리오 A: Zero-to-Cluster 17단계 자동 프로비저닝 (clusters.json → 6 Clusters)", size=12, bold=True, color=C_BLUE)
    chev_a = [
        ("Phase 01", "Tart VM 복제\nsoftnet · IP 폴링", C_NAVY),
        ("Phase 02~04", "OS · containerd\nkubeadm (골든 스킵)", C_AMBER),
        ("Phase 05~06", "kubeadm init ×4\nCilium eBPF + Hubble", C_BLUE),
        ("Phase 07~09", "Prom · Grafana · Loki\nJenkins · ArgoCD", C_TEAL),
        ("Phase 10~17", "Zero-Trust · HPA · Istio\nSealed · DR · Harbor", C_INDIGO),
    ]
    for i, (t, b, col) in enumerate(chev_a):
        add_chevron(s7, 0.5 + i * 2.48, 1.88, 2.52, 1.25, col, t, b, title_size=11, body_size=9.2)

    # Speedup Callout Pill
    add_pill(s7, 2.90, 3.24, 7.5, 0.34, C_GREEN_BG,
             "⚡ Golden Image(k8s-golden) 사전 베이킹 적용 시 Phase 02~04 스킵 → 전체 구축 시간 45~60분 → 15~20분 (67% 단축)",
             C_GREEN, size=9.5)

    # Divider
    add_rect(s7, 0.5, 3.74, 12.333, 0.015, C_BORDER, shape_type=MSO_SHAPE.RECTANGLE)

    # Bottom Section: Scenario B DHCP IP Drift 4-Step Recovery Flow
    add_text(s7, 0.5, 3.88, 12.2, 0.30, "🔧 시나리오 B: VM 재부팅 후 DHCP IP Drift 4중 장애 자동 복구 (fix-cluster-ip-drift.sh)", size=12, bold=True, color=C_RED)

    b_trigger = add_rect(s7, 0.5, 4.30, 2.15, 2.38, C_RED_BG, border_color=C_RED, border_pt=1.4, radius=0.08)
    add_box_text(b_trigger, title="🔴 장애 트리거\nVM 재부팅 IP 변경",
                 body="• TLS SAN 불일치\n• Static Pod 옛 IP\n• Worker NotReady\n• Cilium CNI 다운",
                 title_size=10, body_size=9, title_color=C_RED, body_color=C_NAVY, valign=MSO_ANCHOR.MIDDLE)

    add_arrow(s7, 2.71, 5.32, 0.28, 0.28, C_RED, "right")

    steps_b = [
        ("① PKI SAN 재생성", "openssl x509 검증\n--service-cidr 포함\napiserver.crt 갱신", C_BLUE),
        ("② 정적 파드 재기동", "control-plane .conf\nIP 치환 + manifests\n이동/복귀 리로드", C_INDIGO),
        ("③ Worker 복구", "worker kubelet.conf\n새 master IP 치환\n+ kubelet 재시작", C_TEAL),
        ("④ Cilium 패치", "KUBERNETES_SERVICE\n_HOST 환경변수 패치\n+ DaemonSet 롤아웃", C_PURPLE),
    ]
    for i, (t, b, col) in enumerate(steps_b):
        sx = 3.06 + i * 2.08
        card = add_rect(s7, sx, 4.30, 1.92, 2.38, C_WHITE, border_color=col, border_pt=1.4, radius=0.08)
        add_rect(s7, sx, 4.30, 1.92, 0.38, col, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
        add_text(s7, sx + 0.06, 4.36, 1.80, 0.26, t, size=9.5, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
        add_text(s7, sx + 0.10, 4.82, 1.72, 1.75, b, size=9, color=C_NAVY, line_spacing=1.28)
        if i < 3:
            add_arrow(s7, sx + 1.95, 5.35, 0.10, 0.22, col, "right")

    add_arrow(s7, 11.28, 5.32, 0.24, 0.28, C_GREEN, "right")
    b_ok = add_rect(s7, 11.56, 4.30, 1.27, 2.38, C_GREEN_BG, border_color=C_GREEN, border_pt=1.5, radius=0.08)
    add_box_text(b_ok, title="🟢 복구 완료",
                 body="수 분 내\n전체 노드\nReady &\n무손실 복구",
                 title_size=10, body_size=9, title_color=C_GREEN, body_color=C_NAVY,
                 align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # =======================================================================
    # SLIDE 8: 시나리오 C 도해 (Zero-Trust L7 + Istio mTLS + 카나리 + CB)
    # =======================================================================
    s8 = slides[7]
    add_header(s8, "07 · SCENARIO C — NETWORK & MESH",
               "시나리오 C 도해: Zero-Trust L7 + Istio mTLS + 카나리 + 서킷브레이커",
               "dev 클러스터 6개 데모 앱 간 트래픽을 Cilium eBPF(L3~L7)와 Istio Envoy로 이중 제어·관측", 8)

    # Main Topology Canvas
    add_rect(s8, 0.5, 1.48, 12.333, 4.25, C_WHITE, border_color=C_BORDER, radius=0.06)

    # Node 1: Client
    n1 = add_rect(s8, 0.72, 2.85, 1.35, 1.25, C_NAVY, radius=0.10)
    add_box_text(n1, title="Client / k6", body="외부 요청\nHTTP/NodePort", title_size=10.5, body_size=8.8,
                 title_color=C_WHITE, body_color=C_LIGHT_TXT, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
    add_arrow(s8, 2.13, 3.34, 0.34, 0.26, C_BLUE, "right")

    # Node 2: nginx-web
    n2 = add_rect(s8, 2.53, 2.75, 1.55, 1.45, C_BLUE_BG, border_color=C_BLUE, border_pt=1.6, radius=0.10)
    add_box_text(n2, title="nginx-web", body="Frontend Proxy\nHPA: 3→10 Pod\nPDB 보호", title_size=10.5, body_size=8.8,
                 title_color=C_BLUE, body_color=C_NAVY, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # Gate 1+2: Cilium L7 + Istio mTLS Control Gate
    add_arrow(s8, 4.14, 3.34, 0.28, 0.26, C_TEAL, "right")
    gate = add_rect(s8, 4.48, 1.72, 2.55, 3.72, C_TEAL_BG, border_color=C_TEAL, border_pt=1.8, radius=0.08)
    add_rect(s8, 4.48, 1.72, 2.55, 0.38, C_TEAL, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    add_text(s8, 4.54, 1.78, 2.43, 0.28, "🛡 이중 보안 & 트래픽 게이트", size=10, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)

    g1 = add_rect(s8, 4.62, 2.22, 2.27, 0.90, C_WHITE, border_color=C_TEAL, radius=0.08)
    add_box_text(g1, title="① Cilium L7 필터", body="HTTP GET만 허용\nPOST/DELETE → 403 DROP", title_size=9.5, body_size=8.5, title_color=C_TEAL, body_color=C_NAVY)

    g2 = add_rect(s8, 4.62, 3.24, 2.27, 0.90, C_WHITE, border_color=C_INDIGO, radius=0.08)
    add_box_text(g2, title="② Istio STRICT mTLS", body="PeerAuthentication\nPod 간 자동 TLS 암호화", title_size=9.5, body_size=8.5, title_color=C_INDIGO, body_color=C_NAVY)

    g3 = add_rect(s8, 4.62, 4.26, 2.27, 1.02, C_WHITE, border_color=C_PURPLE, radius=0.08)
    add_box_text(g3, title="③ 카나리 + 서킷브레이커", body="VirtualService 80% / 20%\n연속 5xx 3회 → 30s 격리", title_size=9.5, body_size=8.5, title_color=C_PURPLE, body_color=C_NAVY)

    # Canary Split Arrows to httpbin v1 / v2
    add_arrow(s8, 7.10, 2.55, 0.42, 0.24, C_INDIGO, "right")
    add_text(s8, 7.06, 2.26, 0.55, 0.25, "80%", size=9, bold=True, color=C_INDIGO, align=PP_ALIGN.CENTER)
    add_arrow(s8, 7.10, 4.20, 0.42, 0.24, C_PURPLE, "right")
    add_text(s8, 7.06, 3.92, 0.55, 0.25, "20%", size=9, bold=True, color=C_PURPLE, align=PP_ALIGN.CENTER)

    v1 = add_rect(s8, 7.58, 2.02, 1.85, 1.32, C_INDIGO_BG, border_color=C_INDIGO, border_pt=1.5, radius=0.08)
    add_box_text(v1, title="httpbin v1 (Stable)", body="80% 트래픽 처리\nHPA: 2→6 Pod", title_size=10, body_size=8.8,
                 title_color=C_INDIGO, body_color=C_NAVY, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    v2 = add_rect(s8, 7.58, 3.68, 1.85, 1.32, C_PURPLE_BG, border_color=C_PURPLE, border_pt=1.5, radius=0.08)
    add_box_text(v2, title="httpbin v2 (Canary)", body="20% 신규 버전 검증\n이상 시 즉시 격리", title_size=10, body_size=8.8,
                 title_color=C_PURPLE, body_color=C_NAVY, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # Backend Services (4 Whitelisted Data/Auth Stores)
    add_arrow(s8, 9.50, 3.34, 0.34, 0.26, C_AMBER, "right")
    backends = [
        ("Redis (:6379)", "인메모리 캐시 · HPA 1→4", C_RED),
        ("PostgreSQL (:5432)", "관계형 DB · HPA 1→4", C_BLUE),
        ("RabbitMQ (:5672)", "비동기 MQ · HPA 1→3", C_AMBER),
        ("Keycloak (:8080)", "OAuth2 / OIDC SSO 인증", C_GREEN),
    ]
    for i, (bn, bd, col) in enumerate(backends):
        by = 1.72 + i * 0.96
        bc = add_rect(s8, 9.90, by, 2.72, 0.84, C_WHITE, border_color=col, border_pt=1.3, radius=0.08)
        add_rect(s8, 9.90, by, 0.08, 0.84, col, shape_type=MSO_SHAPE.RECTANGLE)
        add_text(s8, 10.06, by + 0.08, 2.48, 0.28, bn, size=10, bold=True, color=col)
        add_text(s8, 10.06, by + 0.38, 2.48, 0.36, bd, size=8.5, color=C_MUTED)

    # Bottom Hubble Observability Strip
    hub = add_rect(s8, 0.5, 5.90, 12.333, 1.04, C_NAVY, border_color=C_TEAL, border_pt=1.4, radius=0.08)
    add_text(s8, 0.72, 6.00, 11.8, 0.30,
             "👁 Hubble eBPF 실시간 네트워크 관측성 & Zero-Trust 검증",
             size=11, bold=True, color=RGBColor(0x5E, 0xEA, 0xD4))
    add_text(s8, 0.72, 6.34, 11.8, 0.50,
             "• Default-Deny 정책 기반 10개 화이트리스트(Ingress + Egress 양방향)로 최소 권한 통신 강제\n"
             "• 모든 FORWARDED / DROPPED 패킷을 Hubble이 10초 주기로 수집 → SRE Dashboard Traffic SVG 토폴로지 맵에 실시간 시각화",
             size=9.5, color=C_WHITE, line_spacing=1.22)

    # =======================================================================
    # SLIDE 9: 시나리오 D & F 도해 (k6 HPA 스케일링 & Cache-Aside 대시보드)
    # =======================================================================
    s9 = slides[8]
    add_header(s9, "08 · SCENARIO D & F — SCALING & SRE DASHBOARD",
               "시나리오 D·F 도해: k6 HPA 연쇄 스케일링 & <10ms SRE 대시보드",
               "부하 테스트 → 자동 확장 → 성능 정량 분석 루프(좌)와 수집/조회 분리 Cache-Aside 아키텍처(우)", 9)

    # Left Panel: Scenario D (k6 -> HPA -> PDB -> LoadAnalysis)
    add_rect(s9, 0.5, 1.48, 6.00, 5.46, C_WHITE, border_color=C_BLUE, border_pt=1.3, radius=0.08)
    add_rect(s9, 0.5, 1.48, 6.00, 0.42, C_BLUE, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    add_text(s9, 0.66, 1.55, 5.68, 0.30, "📈 시나리오 D: k6 부하 주입 → HPA 연쇄 오토스케일링", size=11, bold=True, color=C_WHITE)

    d_steps = [
        ("1. k6 부하 주입 (TestingPage)", "16개 시나리오 (HTTP · Scaling · Cascade · CPU/Mem · 10~200 VU)", C_AMBER, C_AMBER_BG),
        ("2. metrics-server (15초 주기)", "dev 클러스터 Pod CPU/메모리 사용률 실시간 수집", C_TEAL, C_TEAL_BG),
        ("3. HPA 자동 확장 (CPU 50%)", "nginx 3→10 · httpbin 2→6 · redis 1→4 · pg 1→4 · mq 1→3\n(scaleUp 15s/2개 · scaleDown 60s/1개 안정화 튜닝)", C_BLUE, C_BLUE_BG),
        ("4. PDB 가용성 보장 & 정량 분석", "6개 서비스 minAvailable 보호 + LoadAnalysisPage\n(스케일업 지연 · 피크 레플리카 · p95/p99 · Pod당 RPS)", C_GREEN, C_GREEN_BG),
    ]
    for i, (t, b, col, bg) in enumerate(d_steps):
        dy = 2.04 + i * 1.18
        box = add_rect(s9, 0.72, dy, 5.56, 0.94, bg, border_color=col, border_pt=1.2, radius=0.08)
        add_box_text(box, title=t, body=b, title_size=10, body_size=8.8, title_color=col, body_color=C_NAVY)
        if i < 3:
            add_arrow(s9, 3.36, dy + 0.96, 0.28, 0.20, col, "down")

    # Right Panel: Scenario F (Cache-Aside Architecture)
    add_rect(s9, 6.83, 1.48, 6.00, 5.46, C_WHITE, border_color=C_TEAL, border_pt=1.3, radius=0.08)
    add_rect(s9, 6.83, 1.48, 6.00, 0.42, C_TEAL, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    add_text(s9, 6.99, 1.55, 5.68, 0.30, "⚡ 시나리오 F: 수집(Write)↔조회(Read) 분리 SRE 대시보드", size=11, bold=True, color=C_WHITE)

    # Top: 10~14 VMs + SSH Pool
    f1 = add_rect(s9, 7.05, 2.04, 5.56, 0.76, C_NAVY, radius=0.08)
    add_box_text(f1, title="10~14 Tart VMs  ◀──▶  SSH Connection Pool (상시 연결 유지)",
                 body="tart list · SSH CPU/MEM/Disk · kubectl nodes/pods · Hubble CLI",
                 title_size=9.8, body_size=8.5, title_color=RGBColor(0x5E, 0xEA, 0xD4), body_color=C_WHITE, align=PP_ALIGN.CENTER)
    add_arrow(s9, 9.69, 2.83, 0.28, 0.22, C_TEAL, "down")

    # Middle: 4 Async Collectors
    f2 = add_rect(s9, 7.05, 3.08, 5.56, 1.38, C_TEAL_BG, border_color=C_TEAL, border_pt=1.2, radius=0.08)
    add_text(s9, 7.18, 3.14, 5.30, 0.26, "4개 비동기 백그라운드 수집기 (Promise.allSettled — 부분 장애 격리)", size=9.5, bold=True, color=C_TEAL)
    cols_4 = [
        ("Main (5s)", "VM·리소스\n노드·파드"),
        ("Scaling (5s)", "HPA 360pt\n30분 버퍼"),
        ("Traffic (10s)", "Hubble\n최근 200플로우"),
        ("Services (30s)", "Service &\nEndpoint"),
    ]
    for idx, (ct, cb) in enumerate(cols_4):
        cc = add_rect(s9, 7.16 + idx * 1.35, 3.46, 1.26, 0.88, C_WHITE, border_color=C_TEAL, radius=0.08)
        add_box_text(cc, title=ct, body=cb, title_size=8.8, body_size=8.2,
                     title_color=C_NAVY, body_color=C_MUTED, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, pad_x=0.04, pad_y=0.04)
    add_arrow(s9, 9.69, 4.49, 0.28, 0.22, C_BLUE, "down")

    # Cache + REST API (<10ms)
    f3 = add_rect(s9, 7.05, 4.74, 5.56, 0.78, C_BLUE_BG, border_color=C_BLUE, border_pt=1.4, radius=0.08)
    add_box_text(f3, title="In-Memory Cache  ──▶  Express REST API (11+ Endpoints)",
                 body="요청 시 실시간 SSH 제거 → 캐시 즉시 반환 (< 10ms 응답 달성)",
                 title_size=9.8, body_size=8.8, title_color=C_BLUE, body_color=C_NAVY, align=PP_ALIGN.CENTER)
    add_arrow(s9, 9.69, 5.55, 0.28, 0.22, C_INDIGO, "down")

    # React 6 Pages
    f4 = add_rect(s9, 7.05, 5.80, 5.56, 0.96, C_INDIGO_BG, border_color=C_INDIGO, border_pt=1.2, radius=0.08)
    add_box_text(f4, title="React 19 + TypeScript + Recharts (6개 SRE 운영 페이지)",
                 body="Overview · ClusterDetail · Testing(k6) · Traffic(SVG) · Scaling · LoadAnalysis",
                 title_size=9.8, body_size=8.8, title_color=C_INDIGO, body_color=C_NAVY, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    # =======================================================================
    # SLIDE 10: 시나리오 E 도해 (Jenkins 7단계 CI + ArgoCD GitOps CD)
    # =======================================================================
    s10 = slides[9]
    add_header(s10, "09 · SCENARIO E — CI/CD & GITOPS",
               "시나리오 E 도해: Jenkins 7단계 CI + ArgoCD GitOps CD",
               "platform-worker2 전담 파이프라인으로 검증·보안스캔·선언적 자가복구(Self-Heal)까지 자동화", 10)

    # Track 1: Jenkins 7-Stage CI
    add_rect(s10, 0.5, 1.50, 12.333, 2.22, C_WHITE, border_color=C_BLUE, border_pt=1.3, radius=0.08)
    add_pill(s10, 0.68, 1.62, 5.0, 0.30, C_BLUE,
             "TRACK 1 · Jenkins CI (platform-worker2 · K8s 동적 빌드 에이전트 Pod)", C_WHITE, size=9.5)

    j_stages = [
        ("1. Validate", "YAML 문법\n매니페스트 검증", C_NAVY),
        ("2. Security", "시크릿 탐지\n리소스·태그 검사", C_RED),
        ("3. Deploy", "Harbor 이미지\n클러스터 배포", C_BLUE),
        ("4. Rollout", "Deployment\n롤아웃 상태 확인", C_INDIGO),
        ("5. Health", "Readiness &\nLiveness 점검", C_TEAL),
        ("6. Integration", "6개 서비스\n상호 연결 테스트", C_PURPLE),
        ("7. Smoke", "L7 GET/POST\n정책 최종 검증", C_GREEN),
    ]
    for i, (st, sb, col) in enumerate(j_stages):
        add_chevron(s10, 0.64 + i * 1.72, 2.08, 1.74, 1.42, col, st, sb, title_size=9.5, body_size=8.3)

    # Connector Arrow down
    add_arrow(s10, 6.48, 3.78, 0.38, 0.32, C_INDIGO, "down")

    # Track 2: ArgoCD GitOps CD + Security Ecosystem
    add_rect(s10, 0.5, 4.16, 12.333, 2.74, C_WHITE, border_color=C_TEAL, border_pt=1.3, radius=0.08)
    add_pill(s10, 0.68, 4.28, 5.0, 0.30, C_TEAL,
             "TRACK 2 · ArgoCD GitOps CD & 공급망 보안 (Supply Chain Security)", C_WHITE, size=9.5)

    g_nodes = [
        ("Git Repository\n(Single Source of Truth)", "• 매니페스트 & Helm Values\n• Sealed Secrets 암호화 커밋\n  (평문 시크릿 원천 차단)", C_NAVY, C_WHITE, C_LIGHT_TXT),
        ("ArgoCD Controller\n(platform-worker2)", "• Auto-Sync: Git 변경 자동 반영\n• Self-Heal: 수동 수정 자동 원복\n• Prune: 삭제 리소스 자동 정리", C_TEAL_BG, C_TEAL, C_NAVY),
        ("Harbor & Trivy\n(이미지 공급망 보안)", "• 프라이빗 컨테이너 레지스트리\n• Trivy CRITICAL CVE 스캔\n• 이미지 Digest(@sha256) 고정", C_INDIGO_BG, C_INDIGO, C_NAVY),
        ("Target Clusters\n(dev → staging → prod)", "• OPA Gatekeeper / Kyverno\n  Admission 정책 강제\n• Falco 런타임 이상 행위 탐지", C_GREEN_BG, C_GREEN, C_NAVY),
    ]
    for i, (gt, gb, bg, tc, bc) in enumerate(g_nodes):
        gx = 0.68 + i * 3.04
        card = add_rect(s10, gx, 4.74, 2.82, 1.96, bg, border_color=C_BLUE if bg == C_NAVY else tc, border_pt=1.4, radius=0.08)
        add_box_text(card, title=gt, body=gb, title_size=10, body_size=8.8, title_color=tc, body_color=bc, pad_x=0.12, pad_y=0.10)
        if i < 3:
            add_arrow(s10, gx + 2.85, 5.58, 0.16, 0.24, C_TEAL, "right")

    # =======================================================================
    # SLIDE 11: 실전 트러블슈팅 ① (네트워크 & 부트스트랩)
    # =======================================================================
    s11 = slides[10]
    add_header(s11, "10 · TROUBLESHOOTING (1/2)",
               "실전 트러블슈팅 ① — 네트워크 · CNI 부트스트랩 · 프로비저닝",
               "증상(🔴) → 근본 원인(🔍) → 해결(🟢) → 재발 방지 및 배운 점(💡) 구조화 분석", 11)

    # Column Headers
    cols_ts = [
        (0.50, 2.55, "🔴 증상 (Symptom)", C_RED),
        (3.22, 3.15, "🔍 근본 원인 (Root Cause)", C_AMBER),
        (6.54, 3.25, "🟢 해결 (Resolution)", C_GREEN),
        (9.96, 2.87, "💡 교훈 (Lesson Learned)", C_BLUE),
    ]
    for cx, cw, ct, col in cols_ts:
        add_pill(s11, cx, 1.48, cw, 0.34, col, ct, C_WHITE, size=9.5)

    ts1_rows = [
        (
            "① DHCP IP Drift\n클러스터 4중 붕괴",
            "재부팅 시 TLS 인증서 에러,\nCoreDNS 실패, Worker\nNotReady, Cilium 다운",
            "boot.sh가 --service-cidr 누락\n→ SAN에 10.97.0.1 빠짐 +\nStatic Pod·kubelet·Cilium이\n옛 master IP 유지",
            "fix-cluster-ip-drift.sh 구현\n① SAN 검증·재생성 ② 정적파드\n재기동 ③ kubelet 갱신\n④ Cilium env 패치 자동화",
            "kubeadm 제어평면 결합 지점\n(PKI·StaticPod·CNI)을\nDay-2 자동 복구로 체득"
        ),
        (
            "② Cilium 부트스트랩\n순환의존성 (BUG-004)",
            "kube-proxy 제거 후 Cilium\n설치 시 10.96.0.1:443\n타임아웃 CrashLoopBackOff",
            "kube-proxy가 없어 ClusterIP를\nCilium이 라우팅해야 하는데,\nCilium 자신이 ClusterIP로\nAPI 서버 접속 시도 (닭과 달걀)",
            "Helm 설치 시\nk8sServiceHost=<MASTER_IP>\nk8sServicePort=6443 명시\n→ ClusterIP 우회 직접 연결",
            "CNI와 kube-proxy 간\n부트스트랩 계층 의존성 파악\n동적 IP 주입 파이프라인화"
        ),
        (
            "③ CKS 클러스터 빌드\nDNS & GPG 키링 버그",
            "prod-cdn.packages.k8s.io\n해석 실패 + 재실행 시\nNO_PUBKEY 서명 검증 실패",
            "① systemd-resolved가 CDN\nCNAME 응답 거부\n② gpg --dearmor -o가 기존 빈\n파일 덮어쓰기 거부(2>/dev/null 은폐)",
            "① resolved.conf.d 공개 DNS\n(8.8.8.8/1.1.1.1) 고정 주입\n② 키링 rm -f 선행 +\n2>/dev/null 제거(에러 표면화)",
            "에러 은폐(2>/dev/null) 금지\n모든 설치 단계의 재실행\n멱등성(Idempotency) 확보"
        ),
    ]
    for r_i, (tag, sym, cause, fix, lesson) in enumerate(ts1_rows):
        ry = 1.94 + r_i * 1.68
        vals = [
            (0.50, 2.55, f"{tag}\n{sym}", C_RED_BG, C_RED),
            (3.22, 3.15, cause, C_AMBER_BG, C_AMBER),
            (6.54, 3.25, fix, C_GREEN_BG, C_GREEN),
            (9.96, 2.87, lesson, C_BLUE_BG, C_BLUE),
        ]
        for idx, (vx, vw, vtxt, vbg, vcol) in enumerate(vals):
            box = add_rect(s11, vx, ry, vw, 1.52, vbg, border_color=vcol, border_pt=1.1, radius=0.08)
            if idx == 0:
                lines = vtxt.split("\n")
                add_box_text(box, title="\n".join(lines[:2]), body="\n".join(lines[2:]),
                             title_size=9.5, body_size=8.6, title_color=C_RED, body_color=C_NAVY, valign=MSO_ANCHOR.MIDDLE)
            else:
                add_box_text(box, body=vtxt, body_size=8.8, body_color=C_NAVY, valign=MSO_ANCHOR.MIDDLE)
            if idx < 3:
                add_arrow(s11, vx + vw + 0.02, ry + 0.64, 0.13, 0.24, C_MUTED, "right")

    # =======================================================================
    # SLIDE 12: 실전 트러블슈팅 ② (복합 장애 & 런타임)
    # =======================================================================
    s12 = slides[11]
    add_header(s12, "11 · TROUBLESHOOTING (2/2)",
               "실전 트러블슈팅 ② — Keycloak 3중 복합 장애 · Grafana · gVisor v3",
               "네트워크 정책 · 서비스 메시 · 앱 Breaking Change가 중첩된 복합 장애를 9단계 계층 격리로 해결", 12)

    # Top Hero Diagram: Keycloak 3-Cause Convergence Diagram
    add_rect(s12, 0.5, 1.48, 12.333, 2.95, C_WHITE, border_color=C_RED, border_pt=1.4, radius=0.08)
    add_pill(s12, 0.68, 1.58, 5.8, 0.30, C_RED,
             "🔥 CASE ④ · Keycloak CrashLoopBackOff (40회+ 재시작 · 3중 복합 원인 규명)", C_WHITE, size=9.5)

    kc_causes = [
        ("원인 A · Cilium Egress 누락", "default-deny가 Egress를 DNS만 허용\nPostgres Ingress만 열고 Keycloak TCP 5432 Egress 누락", C_RED),
        ("원인 B · Istio STRICT mTLS 충돌", "STRICT mTLS + Postgres DISABLE 조합 충돌\nPlain TCP vs mTLS 불일치로 Connection reset", C_AMBER),
        ("원인 C · Keycloak 26.x 포트 변경", "v26부터 Health Endpoint가 8080 → 9000 이동\n정상 기동 앱을 Liveness Probe가 강제 종료", C_PURPLE),
    ]
    for i, (ct, cb, col) in enumerate(kc_causes):
        ky = 1.98 + i * 0.78
        box = add_rect(s12, 0.68, ky, 4.95, 0.70, C_SLATE_BG, border_color=col, border_pt=1.2, radius=0.08)
        add_text(s12, 0.80, ky + 0.04, 4.72, 0.24, ct, size=9.2, bold=True, color=col)
        add_text(s12, 0.80, ky + 0.28, 4.72, 0.38, cb, size=8.2, color=C_NAVY, line_spacing=1.12)

    add_arrow(s12, 5.74, 2.96, 0.36, 0.32, C_BLUE, "right")

    # Middle Diagnosis Box
    diag = add_rect(s12, 6.18, 1.98, 3.05, 2.26, C_BLUE_BG, border_color=C_BLUE, border_pt=1.4, radius=0.08)
    add_box_text(diag, title="🔎 9단계 계층 격리 진단",
                 body="1. JDBC 에러 확인\n2. psql DB 정상 확인\n3. CoreDNS nslookup 정상\n4. Istio Sidecar 제거 테스트\n5. pg_isready → PORT CLOSED\n6. Cilium Egress 정책 추가\n7. Probe 9000 + 태그 26.1 고정",
                 title_size=9.8, body_size=8.4, title_color=C_BLUE, body_color=C_NAVY, valign=MSO_ANCHOR.MIDDLE)

    add_arrow(s12, 9.30, 2.96, 0.36, 0.32, C_GREEN, "right")

    # Right Result Box
    res = add_rect(s12, 9.74, 1.98, 2.90, 2.26, C_GREEN_BG, border_color=C_GREEN, border_pt=1.6, radius=0.08)
    add_box_text(res, title="🟢 완전 정상화",
                 body="• keycloak 1/1 Running (0 재시작)\n• 11.297s 기동 · HTTP 302\n• allow-keycloak-egress.yaml\n  설치 스크립트 영구 반영\n\n💡 Zero-Trust는 Ingress +\n   Egress 양방향 대칭 설계 필수",
                 title_size=10, body_size=8.6, title_color=C_GREEN, body_color=C_NAVY, valign=MSO_ANCHOR.MIDDLE)

    # Bottom 2 Cards: Grafana BUG-008 & gVisor containerd 2.x v3
    b_cards = [
        ("⑤ Grafana CrashLoopBackOff (BUG-008 · Helm 충돌)",
         "🔴 kube-prometheus-stack과 loki-stack 두 차트가 모두 isDefault: true 프로비저닝 → 조직당 1개 제약 위반(Exit 1, 9시간 크래시)",
         "🟢 Loki ConfigMap isDefault: false 패치 + Helm values 명시 → 3/3 Running 복구 (다중 차트 통합 시 기본값 충돌 사전 검증 체계화)",
         C_AMBER),
        ("⑥ gVisor(runsc) · containerd 2.x (config v3) 미인식",
         "🔴 cks 노드(containerd 2.2.1 · config version=3)에서 runsc install이 구버전 v2 경로(grpc.v1.cri)에 등록 → Pod ContainerCreating 멈춤",
         "🟢 config.toml에 v3 스탠자(io.containerd.cri.v1.runtime...runtimes.runsc) 직접 주입 → gVisor 샌드박스 Pod 정상 기동 실측",
         C_PURPLE),
    ]
    for i, (bt, b_red, b_grn, col) in enumerate(b_cards):
        bx = 0.5 + i * 6.26
        add_rect(s12, bx, 4.58, 6.07, 2.38, C_WHITE, border_color=col, border_pt=1.3, radius=0.08)
        add_rect(s12, bx, 4.58, 6.07, 0.38, col, shape_type=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
        add_text(s12, bx + 0.12, 4.64, 5.83, 0.28, bt, size=10, bold=True, color=C_WHITE)
        r_box = add_rect(s12, bx + 0.14, 5.06, 5.79, 0.80, C_RED_BG, radius=0.08)
        add_box_text(r_box, body=b_red, body_size=8.6, body_color=C_NAVY, valign=MSO_ANCHOR.MIDDLE)
        g_box = add_rect(s12, bx + 0.14, 5.96, 5.79, 0.88, C_GREEN_BG, radius=0.08)
        add_box_text(g_box, body=b_grn, body_size=8.6, body_color=C_NAVY, valign=MSO_ANCHOR.MIDDLE)

    # =======================================================================
    # SLIDE 13: 배운 아키텍처 원칙 (톺아보기) & 습득 역량 맵
    # =======================================================================
    s13 = slides[12]
    add_header(s13, "12 · LESSONS & ACQUIRED SKILLS",
               "프로젝트를 톺아보며 체득한 4대 아키텍처 원칙 & 습득 역량",
               "단순 도구 사용을 넘어 '왜 분리해야 하는가'에 대한 구조적 설계 원칙과 CNCF 실측 역량 확보", 13)

    # Top: 4 Architectural Separation Diagrams (2x2)
    principles = [
        ("원칙 1 · 관제(Platform) ↔ 비즈니스(Workload) 분리",
         "Platform (관제)", "Dev/Stg/Prod (서비스)",
         "모니터링·CI/CD가 장애 대상과 같은 클러스터에 있으면 장애 시 관측·복구 불가 → 물리적 클러스터 분리로 관제 독립성 확보",
         C_BLUE),
        ("원칙 2 · 수집(Write/Polling) ↔ 조회(Read/API) 분리",
         "Async Collectors", "Cache API (<10ms)",
         "요청마다 10 VM SSH 접속 시 10~30초 지연 + 연쇄 실패 → 백그라운드 수집과 캐시 조회 분리(CQRS/Cache-Aside)로 장애 격리",
         C_TEAL),
        ("원칙 3 · 선언형(Declarative) ↔ 명령형(Imperative) 분리",
         "Terraform / Helm", "Bash Day-2 Ops",
         "상태·의존성 관리는 선언형(TF/ArgoCD)으로, 단계별 디버깅·노드 드레인·IP Drift 복구는 명령형 스크립트로 역할 분담",
         C_INDIGO),
        ("원칙 4 · Ingress ↔ Egress 양방향 Zero-Trust",
         "Default Deny", "양방향 Whitelist",
         "Keycloak 3중 장애를 통해 체득: 수신(Ingress)만 열면 통신 실패. DNS(:53) 포함 송신(Egress)까지 대칭 설계해야 완성",
         C_PURPLE),
    ]
    for i, (pt, left_lbl, right_lbl, desc, col) in enumerate(principles):
        px = 0.5 + (i % 2) * 6.26
        py = 1.48 + (i // 2) * 1.92
        add_rect(s13, px, py, 6.07, 1.76, C_WHITE, border_color=col, border_pt=1.3, radius=0.08)
        add_text(s13, px + 0.16, py + 0.10, 5.75, 0.28, pt, size=10.5, bold=True, color=col)
        # Mini visual separation diagram inside card
        add_pill(s13, px + 0.20, py + 0.44, 2.35, 0.34, col, left_lbl, C_WHITE, size=9)
        add_text(s13, px + 2.62, py + 0.44, 0.80, 0.34, "◀  분리  ▶", size=8.5, bold=True, color=C_MUTED, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
        add_pill(s13, px + 3.48, py + 0.44, 2.35, 0.34, C_NAVY, right_lbl, C_WHITE, size=9)
        add_text(s13, px + 0.16, py + 0.88, 5.75, 0.80, desc, size=8.9, color=C_NAVY, line_spacing=1.22)

    # Bottom: CNCF 5종 실측 랩 & 6대 직무 역량 바
    comp = add_rect(s13, 0.5, 5.42, 12.333, 1.52, C_NAVY, border_color=C_BLUE, border_pt=1.2, radius=0.08)
    add_text(s13, 0.72, 5.52, 11.9, 0.30,
             "🎓 습득 역량 검증 — CNCF 5종 실측 랩(110문서 · 791 실측 캡처) & 21개 오픈소스 심화 문서(156문서)",
             size=10.8, bold=True, color=RGBColor(0x60, 0xA5, 0xFA))
    badges = [
        ("KCNA · KCSA", "클라우드 네이티브\n& 보안 이론 실측", C_BLUE),
        ("CKA · CKAD", "클러스터 운영·PKI\n앱 배포·트러블슈팅", C_TEAL),
        ("CKS (seclab)", "Falco · Kyverno\ngVisor · Trivy · mTLS", C_PURPLE),
        ("IaC & GitOps", "Terraform · Bash\nJenkins · ArgoCD", C_INDIGO),
        ("Performance", "k6 16시나리오\nHPA/PDB 정량 튜닝", C_AMBER),
        ("SRE Tooling", "React · Express\nSSH Pool · Cache", C_GREEN),
    ]
    for i, (bt, bb, col) in enumerate(badges):
        bx = 0.72 + i * 2.00
        bc = add_rect(s13, bx, 5.90, 1.88, 0.90, C_NAVY_MID, border_color=col, border_pt=1.2, radius=0.08)
        add_box_text(bc, title=bt, body=bb, title_size=9.5, body_size=8.0,
                     title_color=C_WHITE, body_color=C_LIGHT_TXT, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, pad_x=0.05, pad_y=0.04)

    # =======================================================================
    # SLIDE 14: 끝장 (Closing · STAR 자소서 요약 & Contact)
    # =======================================================================
    s14 = slides[13]
    set_bg(s14, C_NAVY)
    add_rect(s14, 0, 0, 13.333, 0.10, C_BLUE, shape_type=MSO_SHAPE.RECTANGLE)

    add_pill(s14, 0.75, 0.55, 4.2, 0.34, RGBColor(0x1D, 0x4E, 0xD8),
             "SUMMARY · STAR IMPACT & CLOSING", C_WHITE, size=9.5)

    add_text(s14, 0.75, 1.05, 11.8, 0.85,
             "문제를 코드로 재현하고, 관측으로 증명하는\nDevOps / SRE 엔지니어입니다.",
             size=30, bold=True, color=C_WHITE, line_spacing=1.15)

    # 4 STAR Impact Cards (자소서 / 면접 핵심 수치)
    stars = [
        ("67% 단축", "인프라 자동화 & 골든 이미지",
         "S/T: 10~14 VM 수동 구축 1~2시간·오류\nA: SSoT + 17단계 IaC + k8s-golden\nR: 45~60분 → 15~20분 원클릭 구축", C_BLUE),
        ("3중 원인 해결", "Keycloak 복합 장애 규명",
         "S/T: dev Keycloak 40회+ CrashLoop\nA: 9단계 계층 격리 진단·패치\nR: Egress+mTLS+v26포트 해결(11.3s)", C_RED),
        ("무손실 복구", "Day-2 IP Drift 자동화",
         "S/T: 재부팅 DHCP 변경 시 4중 붕괴\nA: SAN·정적파드·kubelet·Cilium 자동화\nR: 수 분 내 멀티클러스터 자동 복구", C_TEAL),
        ("< 10ms 응답", "SRE 대시보드 성능 최적화",
         "S/T: 10 VM 실시간 SSH 시 10~30초 지연\nA: SSH Pool + 4수집기 + Cache-Aside\nR: API <10ms + 16 k6 시나리오 검증", C_GREEN),
    ]
    for i, (metric, title, body, col) in enumerate(stars):
        sx = 0.75 + i * 3.00
        card = add_rect(s14, sx, 2.30, 2.82, 3.15, C_NAVY_MID, border_color=col, border_pt=1.5, radius=0.08)
        add_rect(s14, sx, 2.30, 2.82, 0.10, col, shape_type=MSO_SHAPE.RECTANGLE)
        add_text(s14, sx + 0.16, 2.52, 2.50, 0.45, metric, size=22, bold=True, color=col)
        add_text(s14, sx + 0.16, 3.02, 2.50, 0.35, title, size=10.5, bold=True, color=C_WHITE)
        add_text(s14, sx + 0.16, 3.45, 2.50, 1.85, body, size=9.0, color=RGBColor(0xCB, 0xD5, 0xE1), line_spacing=1.32)

    # Bottom Contact / Thank You Banner
    c_end = add_rect(s14, 0.75, 5.82, 11.833, 1.15, RGBColor(0x1E, 0x29, 0x3B), border_color=C_BLUE, border_pt=1.2, radius=0.08)
    add_text(s14, 1.00, 5.96, 5.5, 0.42, "Thank You for Reading!", size=18, bold=True, color=C_WHITE)
    add_text(s14, 1.00, 6.44, 5.5, 0.35, "상세 기술 문서 및 코드: portfolio/README.md 참고", size=10, color=C_LIGHT_TXT)

    add_pill(s14, 6.95, 6.02, 2.65, 0.38, C_BLUE, "GitHub Repository ↗", C_WHITE, size=10, url=GITHUB_URL)
    add_pill(s14, 9.75, 6.02, 2.60, 0.38, C_TEAL, f"✉ {EMAIL_STR}", C_WHITE, size=9.5)
    add_text(s14, 6.95, 6.48, 5.40, 0.32, "https://github.com/iamywl/IaC_apple_sillicon",
             size=9.5, color=RGBColor(0x93, 0xC5, 0xFD), align=PP_ALIGN.RIGHT, url=GITHUB_URL)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(output_path))
    print(f"Successfully generated: {output_path} ({len(prs.slides)} slides)")


if __name__ == "__main__":
    out = Path("/Users/ywlee/sideproejct/IaC_apple_sillicon/portfolio/IaC_Apple_Silicon_Portfolio.pptx")
    build_presentation(out)
