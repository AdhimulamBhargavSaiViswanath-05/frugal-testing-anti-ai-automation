#!/usr/bin/env python3
"""
Generate one question-specific GitHub reference PDF inside each assessment folder.

Run this script from the repository root:
    python scripts/generate_github_reference_pdfs.py

Requirements:
    pip install reportlab

The PDFs are built from each question's assessment-evidence README.md, plus
repository metadata and direct GitHub links. The original Markdown files are
not modified.
"""

from pathlib import Path
import json
import re
import sys
from xml.sax.saxutils import escape

try:
    from reportlab.lib import colors
    from reportlab.lib.enums import TA_CENTER, TA_LEFT
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.platypus import (
        SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
        HRFlowable, KeepTogether
    )
except ImportError:
    print("Missing dependency. Install it with: python -m pip install reportlab")
    sys.exit(1)


REPO_OWNER = "AdhimulamBhargavSaiViswanath-05"
REPO_NAME = "frugal-testing-anti-ai-automation"
REPO_URL = f"https://github.com/{REPO_OWNER}/{REPO_NAME}"
BRANCH = "main"

QUESTIONS = [
    {
        "folder": "Q1 - UI Race Conditions & Visual Regression",
        "title": "Q1 – UI Race Conditions & Multi-Modal Visual Regression",
        "slug": "q1",
        "source_readme": "src/q1/README.md",
        "test_file": "tests/q1/q1-ui.spec.ts",
        "config_file": "config/playwright.q1.config.ts",
        "command": "npm run test:q1",
        "live_url": "http://127.0.0.1:3001/",
        "files": [
            "src/q1/mock-server/server.ts",
            "src/q1/helpers/dom-polling.ts",
            "src/q1/helpers/click-interaction.ts",
            "src/q1/helpers/circuit-breaker.ts",
            "src/q1/app/app.js",
            "tests/q1/q1-ui.spec.ts",
            "tests/q1/click-interaction.spec.ts",
            "tests/q1/baselines/cart-fallback-chromium.png",
        ],
    },
    {
        "folder": "Q2 - Cryptographic API Chaining & Idempotency",
        "title": "Q2 – Cryptographic API Chaining & Idempotency Testing",
        "slug": "q2",
        "source_readme": "src/q2/README.md",
        "test_file": "tests/q2/q2-idempotency.spec.ts",
        "config_file": "config/playwright.q2.config.ts",
        "command": "npm run test:q2",
        "live_url": "http://127.0.0.1:3002/",
        "files": [
            "src/q2/mock-server/server.ts",
            "src/q2/helpers/idempotency.ts",
            "tests/q2/q2-idempotency.spec.ts",
        ],
    },
    {
        "folder": "Q3 - Shadow DOM & Accessibility Prompting",
        "title": "Q3 – Dynamic Shadow DOM Pathfinding & Semantic Prompting",
        "slug": "q3",
        "source_readme": "src/q3/README.md",
        "test_file": "tests/q3/q3-shadow-dom.spec.ts",
        "config_file": "config/playwright.q3.config.ts",
        "command": "npm run test:q3",
        "live_url": "http://127.0.0.1:3003/",
        "files": [
            "src/q3/fixture-server/server.ts",
            "src/q3/fixtures/",
            "src/q3/helpers/shadow-pathfinder.ts",
            "src/q3/prompts/accessibility-system-prompt.md",
            "tests/q3/q3-shadow-dom.spec.ts",
        ],
    },
]


def github_file_url(path: str) -> str:
    from urllib.parse import quote
    is_directory = path.endswith("/")
    clean_path = path.rstrip("/")
    encoded = "/".join(quote(part) for part in clean_path.split("/"))
    route = "tree" if is_directory else "blob"
    return f"{REPO_URL}/{route}/{BRANCH}/{encoded}"


def read_text(path: Path) -> str:
    if not path.exists():
        return ""
    return path.read_text(encoding="utf-8", errors="replace")


def markdown_to_story(markdown: str, styles):
    """Convert the useful README headings, paragraphs, lists and code to PDF flowables."""
    story = []
    in_code = False
    code_lines = []
    paragraph_lines = []

    def flush_paragraph():
        if paragraph_lines:
            text = " ".join(line.strip() for line in paragraph_lines).strip()
            if text:
                # Keep inline code readable and escape all remaining markup.
                text = re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", escape(text))
                text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
                story.append(Paragraph(text, styles["BodyTextCustom"]))
                story.append(Spacer(1, 3))
            paragraph_lines.clear()

    for raw in markdown.splitlines():
        line = raw.rstrip()
        if line.strip().startswith("```"):
            if in_code:
                code_text = "\n".join(code_lines)
                story.append(Paragraph(
                    escape(code_text).replace("\n", "<br/>"),
                    styles["CodeCustom"]
                ))
                story.append(Spacer(1, 5))
                code_lines.clear()
                in_code = False
            else:
                flush_paragraph()
                in_code = True
            continue

        if in_code:
            code_lines.append(line)
            continue

        if not line.strip():
            flush_paragraph()
            continue

        heading = re.match(r"^(#{1,3})\s+(.+)$", line)
        if heading:
            flush_paragraph()
            level = len(heading.group(1))
            style = styles["Heading1Custom"] if level == 1 else styles["Heading2Custom"]
            story.append(Paragraph(escape(heading.group(2)), style))
            story.append(Spacer(1, 3))
            continue

        bullet = re.match(r"^\s*[-*]\s+(.+)$", line)
        numbered = re.match(r"^\s*\d+\.\s+(.+)$", line)
        if bullet or numbered:
            flush_paragraph()
            item = bullet.group(1) if bullet else numbered.group(1)
            item = re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", escape(item))
            story.append(Paragraph("• " + item, styles["BodyTextCustom"]))
            continue

        if line.strip() == "---":
            flush_paragraph()
            story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#D7DEE8")))
            story.append(Spacer(1, 5))
            continue

        paragraph_lines.append(line)

    flush_paragraph()
    if in_code and code_lines:
        story.append(Paragraph(
            escape("\n".join(code_lines)).replace("\n", "<br/>"),
            styles["CodeCustom"]
        ))
    return story


def make_styles():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="TitleCustom", parent=styles["Title"], fontName="Helvetica-Bold",
        fontSize=19, leading=23, textColor=colors.HexColor("#142B4A"),
        alignment=TA_LEFT, spaceAfter=8
    ))
    styles.add(ParagraphStyle(
        name="SubtitleCustom", parent=styles["Normal"], fontName="Helvetica",
        fontSize=9, leading=13, textColor=colors.HexColor("#536579"),
        spaceAfter=8
    ))
    styles.add(ParagraphStyle(
        name="Heading1Custom", parent=styles["Heading1"], fontSize=13,
        leading=16, textColor=colors.HexColor("#163A63"), spaceBefore=9,
        spaceAfter=5
    ))
    styles.add(ParagraphStyle(
        name="Heading2Custom", parent=styles["Heading2"], fontSize=10.5,
        leading=13, textColor=colors.HexColor("#24527A"), spaceBefore=7,
        spaceAfter=4
    ))
    styles.add(ParagraphStyle(
        name="BodyTextCustom", parent=styles["BodyText"], fontName="Helvetica",
        fontSize=8.6, leading=12.2, textColor=colors.HexColor("#263445"),
        spaceAfter=2
    ))
    styles.add(ParagraphStyle(
        name="CodeCustom", parent=styles["Code"], fontName="Courier",
        fontSize=7.4, leading=10, backColor=colors.HexColor("#F2F5F8"),
        borderColor=colors.HexColor("#DCE3EA"), borderWidth=0.4,
        borderPadding=6, leftIndent=5, rightIndent=5, spaceBefore=3,
        spaceAfter=5
    ))
    styles.add(ParagraphStyle(
        name="SmallCustom", parent=styles["Normal"], fontSize=7.5,
        leading=10, textColor=colors.HexColor("#536579")
    ))
    return styles


def link_paragraph(label: str, url: str, style):
    safe_label = escape(label)
    safe_url = escape(url, {'"': '&quot;'})
    return Paragraph(
        f'<link href="{safe_url}" color="#1264A3">{safe_label}</link>',
        style
    )


def build_pdf(root: Path, question: dict):
    evidence_dir = root / "assessment-evidence" / question["folder"]
    evidence_readme = evidence_dir / "README.md"
    source_readme = root / question["source_readme"]

    if not evidence_readme.exists():
        raise FileNotFoundError(f"Missing question evidence README: {evidence_readme}")

    output_path = evidence_dir / f"GitHub Repository Reference - {question['slug'].upper()}.pdf"
    styles = make_styles()

    doc = SimpleDocTemplate(
        str(output_path), pagesize=A4,
        rightMargin=17*mm, leftMargin=17*mm,
        topMargin=15*mm, bottomMargin=16*mm,
        title=f"GitHub Repository Reference – {question['slug'].upper()}",
        author="Adhimulam Bhargav Sai Viswanath",
        subject=question["title"],
    )

    story = []
    story.append(Paragraph("GITHUB REPOSITORY REFERENCE", styles["TitleCustom"]))
    story.append(Paragraph(escape(question["title"]), styles["SubtitleCustom"]))
    story.append(Paragraph(
        "Prepared as a repository navigation and implementation reference for the "
        "corresponding assessment question. This document provides direct links to the "
        "public source repository and summarizes the question-specific README.",
        styles["BodyTextCustom"]
    ))
    story.append(Spacer(1, 8))

    metadata = [
        [Paragraph("<b>Repository</b>", styles["BodyTextCustom"]),
         link_paragraph(REPO_NAME, REPO_URL, styles["BodyTextCustom"])],
        [Paragraph("<b>Owner</b>", styles["BodyTextCustom"]),
         Paragraph(escape(REPO_OWNER), styles["BodyTextCustom"])],
        [Paragraph("<b>Branch</b>", styles["BodyTextCustom"]),
         Paragraph(BRANCH, styles["BodyTextCustom"])],
        [Paragraph("<b>Question test command</b>", styles["BodyTextCustom"]),
         Paragraph(f"<font name='Courier'>{escape(question['command'])}</font>", styles["BodyTextCustom"])],
        [Paragraph("<b>Local fixture URL</b>", styles["BodyTextCustom"]),
         Paragraph(f"<font name='Courier'>{escape(question['live_url'])}</font>", styles["BodyTextCustom"])],
    ]
    table = Table(metadata, colWidths=[43*mm, 130*mm], hAlign="LEFT")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#EEF3F8")),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#D6DFE8")),
        ("INNERGRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#D6DFE8")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    story.append(table)
    story.append(Spacer(1, 10))

    story.append(Paragraph("Direct GitHub links", styles["Heading1Custom"]))
    link_rows = [
        ("Repository home", REPO_URL),
        ("Question evidence README", github_file_url(
            f"assessment-evidence/{question['folder']}/README.md")),
        ("Question source README", github_file_url(question["source_readme"])),
        ("Main Playwright test", github_file_url(question["test_file"])),
        ("Playwright configuration", github_file_url(question["config_file"])),
    ]
    for label, url in link_rows:
        story.append(Paragraph(
            f"• <b>{escape(label)}:</b> " +
            f'<link href="{escape(url, {chr(34): "&quot;"})}" color="#1264A3">{escape(url)}</link>',
            styles["BodyTextCustom"]
        ))

    story.append(Paragraph("Question-specific source files", styles["Heading1Custom"]))
    for file_path in question["files"]:
        url = github_file_url(file_path)
        story.append(Paragraph(
            f'• <link href="{escape(url, {chr(34): "&quot;"})}" color="#1264A3">'
            f'{escape(file_path)}</link>',
            styles["BodyTextCustom"]
        ))

    story.append(Paragraph("Question implementation notes", styles["Heading1Custom"]))
    source_text = read_text(source_readme)
    if source_text:
        story.extend(markdown_to_story(source_text, styles))
    else:
        story.append(Paragraph(
            "The source README was not found locally when this PDF was generated.",
            styles["BodyTextCustom"]
        ))

    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#D7DEE8")))
    story.append(Paragraph(
        "Note: The local URLs refer to controlled local fixtures/mock servers and are not "
        "publicly hosted Frugal Testing production endpoints. Start the corresponding local "
        "fixture before opening the URL. GitHub links point to the repository's main branch.",
        styles["SmallCustom"]
    ))
    story.append(Paragraph(
        "Generated from the local assessment-evidence README and repository file map. "
        "No source files or README files are modified by this script.",
        styles["SmallCustom"]
    ))

    doc.build(story)
    return output_path


def main():
    root = Path(__file__).resolve().parent.parent
    if not (root / ".git").exists() and not (root / "package.json").exists():
        print("Could not identify the repository root. Place this script in the repository's scripts/ folder.")
        sys.exit(1)

    created = []
    for question in QUESTIONS:
        path = build_pdf(root, question)
        created.append(path)
        print(f"Created: {path.relative_to(root)}")

    print(f"\nDone. Generated {len(created)} question-specific PDFs.")
    print("Each PDF is saved directly inside its corresponding assessment-evidence question folder.")


if __name__ == "__main__":
    main()
