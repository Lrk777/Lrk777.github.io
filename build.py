"""Build the portfolio site into ./site.

1. Reads the curated content in data/portfolio.json.
2. Pulls Lavanya's public GitHub repos (GITHUB_TOKEN optional) and merges them:
   curated projects get last-updated dates and stars; any new public repo that isn't
   curated or excluded is listed automatically under "New on GitHub".
3. Notes which dashboard screenshots exist in site/shots (made by shots.py).
4. Writes site/data.json and copies the web files.

If GitHub can't be reached, the site still builds from the curated content.
Usage: python build.py
"""

from __future__ import annotations

import json
import os
import shutil
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"
WEB = ROOT / "web"


def fetch_repos(user: str) -> list[dict]:
    url = f"https://api.github.com/users/{user}/repos?per_page=100&type=owner&sort=pushed"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "portfolio-build"}
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=20) as r:
            data = json.load(r)
        return data if isinstance(data, list) else []
    except Exception as exc:  # network down, rate limit: build from curated content only
        print(f"GitHub API unavailable ({exc}); building without live repo data")
        return []


def main() -> None:
    p = json.loads((ROOT / "data" / "portfolio.json").read_text(encoding="utf-8"))
    site = ROOT / "data" / "site.json"
    if site.exists():
        p.update({k: v for k, v in json.loads(site.read_text(encoding="utf-8")).items() if not k.startswith("_")})
    repos = [r for r in fetch_repos(p["github_user"]) if not r.get("private") and not r.get("fork")]
    by_name = {r["name"]: r for r in repos}
    excluded = set(p.get("exclude_repos", []))

    curated = {pr["repo"] for pr in p["projects"] if pr.get("repo")}
    for pr in p["projects"]:
        r = by_name.get(pr.get("repo") or "")
        pr["updated"] = (r or {}).get("pushed_at")
        pr["stars"] = (r or {}).get("stargazers_count", 0)
        pr["code"] = f"https://github.com/{p['github_user']}/{pr['repo']}" if pr.get("repo") else None
        shot = SITE / "shots" / f"{pr['slug']}.jpg"
        pr["shot"] = f"shots/{shot.name}" if shot.exists() else None

    skip = excluded | curated
    p["new_repos"] = [
        {"name": r["name"], "description": r.get("description") or "", "url": r["html_url"],
         "homepage": r.get("homepage") or None, "language": r.get("language"), "topics": r.get("topics", []),
         "created": r.get("created_at"), "updated": r.get("pushed_at")}
        for r in repos if r["name"] not in skip and not r.get("archived")
        and (r.get("created_at") or "") >= p.get("new_since", "")
    ]
    shown = [r for r in repos if r["name"] not in excluded]
    p["activity"] = [{"name": r["name"], "url": r["html_url"], "updated": r.get("pushed_at")} for r in shown][:5]
    p["repo_count"] = len(shown) or None
    p["built"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    p.pop("exclude_repos", None)
    p.pop("new_since", None)

    SITE.mkdir(exist_ok=True)
    for f in WEB.iterdir():
        shutil.copy(f, SITE / f.name)
    # Cache-bust: browsers must never pair a new page with an old cached script or stylesheet.
    ver = p["built"].replace("-", "").replace(":", "")
    page = SITE / "index.html"
    page.write_text(page.read_text(encoding="utf-8").replace('href="styles.css"', f'href="styles.css?v={ver}"')
                    .replace('src="app.js"', f'src="app.js?v={ver}"'), encoding="utf-8")
    (SITE / "data.json").write_text(json.dumps(p, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"built site: {len(p['projects'])} curated projects, {len(p['new_repos'])} new from GitHub, "
          f"{sum(1 for x in p['projects'] if x['shot'])} screenshots")


if __name__ == "__main__":
    main()
