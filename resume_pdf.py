"""Print resume/resume.html to site/resume/Lavanya_Kumar_Resume.pdf (one Letter page).

Runs in the weekly build, so the PDF always matches the resume source in this repo.
Usage: python resume_pdf.py
"""

from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "resume" / "resume.html"
OUT = ROOT / "site" / "resume" / "Lavanya_Kumar_Resume.pdf"


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(SRC.as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.pdf(path=str(OUT), format="Letter", print_background=True, prefer_css_page_size=True)
        browser.close()
    print(f"resume PDF written: {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
