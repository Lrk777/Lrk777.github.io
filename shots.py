"""Take a fresh screenshot of every live dashboard into site/shots (run weekly in GitHub Actions).

Needs: pip install playwright && playwright install --with-deps chromium
A dashboard that fails to load is skipped; the site then shows its text card instead.
"""

from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "site" / "shots"


def main() -> None:
    projects = json.loads((ROOT / "data" / "portfolio.json").read_text(encoding="utf-8"))["projects"]
    targets = [p for p in projects if (p.get("live") or "").startswith("https://lrk777.github.io/")]
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 800}, device_scale_factor=1.5)
        for p in targets:
            try:
                page.goto(p["live"], wait_until="networkidle", timeout=45000)
                page.wait_for_timeout(1500)
                page.screenshot(path=str(OUT / f"{p['slug']}.jpg"), type="jpeg", quality=82)
                print("shot", p["slug"])
            except Exception as exc:
                print("skipped", p["slug"], exc)
        browser.close()


if __name__ == "__main__":
    main()
