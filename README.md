# lrk777.github.io

Lavanya Kumar's portfolio: [lrk777.github.io](https://lrk777.github.io/)

## How it updates

A GitHub Actions workflow (`.github/workflows/site.yml`) rebuilds the site every Monday, on every push, and on demand:

1. `shots.py` takes fresh screenshots of every live dashboard.
2. `build.py` reads `data/portfolio.json`, pulls the public repos on github.com/Lrk777, adds last-updated dates, and lists any repo created after the launch date under **New on GitHub**.
3. The `site/` folder is published to GitHub Pages.

## Adding or editing a project

Edit `data/portfolio.json` (projects, experience, skills) and commit. The site rebuilds in about two minutes. A new public repo shows up on its own the next Monday; add it to `projects` to give it a full write-up.

## Run locally

```
python build.py
python -m http.server -d site 8000
```
