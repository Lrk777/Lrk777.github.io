/* Portfolio front end: renders everything from data.json (rebuilt weekly from GitHub). */
const $ = (s, r = document) => r.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};
const fmtDate = iso => iso ? new Date(iso).toLocaleDateString("en-CA", {year: "numeric", month: "short", day: "numeric"}) : "";
const ago = iso => {
  if (!iso) return "";
  const d = Math.round((Date.now() - new Date(iso)) / 864e5);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 30 ? d + " days ago" : d < 365 ? Math.round(d / 30) + " mo ago" : Math.round(d / 365) + " yr ago";
};
let D, cat = "all", skill = null, query = "";

const liveLabel = p => p.live_label || ((p.live || "").includes("github.io") ? "Live dashboard" : "Project site");

function shotEl(p, cls = "shot") {
  return p.shot ? h("div", {class: cls}, h("img", {src: p.shot, alt: "", loading: "lazy"})) : h("div", {class: cls + " ph", "aria-hidden": "true"}, p.stat);
}
function tags(p) {
  return h("div", {class: "tagrow"}, p.live ? h("span", {class: "tag live"}, "● " + liveLabel(p)) : null,
    ...p.cats.map(c => h("span", {class: "tag"}, D.categories[c])));
}
function card(p, big) {
  return h("button", {class: "card", type: "button", onclick: () => openProject(p.slug), "aria-label": p.title + ": open details"},
    big ? shotEl(p) : null,
    h("div", {class: "card-body"}, tags(p), h("h3", {}, p.title), h("p", {class: "q"}, p.question),
      h("div", {class: "big"}, h("b", {}, p.stat), h("span", {}, p.stat_label))));
}

function renderHero() {
  $("#name").textContent = D.name; $("#role").textContent = D.role; $("#headline").textContent = D.headline; $("#status").textContent = D.status;
  for (const id of ["#cta-linkedin", "#li2"]) $(id).href = D.linkedin;
  for (const id of ["#cta-github", "#gh2"]) $(id).href = "https://github.com/" + D.github_user;
  $("#mail").href = "mailto:" + D.email;
  const interns = D.experience.filter(e => /intern/i.test(e.role)).length;
  const stats = [[D.projects.length, "projects on real data"], [D.projects.filter(p => (p.live || "").includes("github.io")).length, "live dashboards and apps"],
    [interns, "data, AI and operations internships"], [D.repo_count || D.projects.filter(p => p.repo).length, "public repos on GitHub"]];
  $("#stats").replaceChildren(...stats.map(([n, l]) => h("div", {class: "stat"}, h("b", {}, String(n)), h("span", {}, l))));
  const act = D.activity && D.activity.length ? D.activity : D.projects.filter(p => p.repo).slice(0, 5).map(p => ({name: p.repo, url: p.code, updated: p.updated}));
  $("#activity").replaceChildren(...act.map(a => h("li", {}, h("a", {href: a.url}, a.name), a.updated ? h("time", {datetime: a.updated}, ago(a.updated)) : null)));
  $("#refresh").textContent = "Refreshed from GitHub every week" + (D.built ? " · last update " + fmtDate(D.built) : "");
}

function matches(p) {
  if (cat !== "all" && !p.cats.includes(cat)) return false;
  if (skill && !p.skills.includes(skill)) return false;
  if (!query) return true;
  const hay = [p.title, p.question, p.summary, p.stat_label, ...p.skills, ...p.stack, ...p.points].join(" ").toLowerCase();
  return query.split(/\s+/).every(w => hay.includes(w));
}
function renderWork() {
  $("#featured").replaceChildren(...D.projects.filter(p => p.featured).map(p => card(p, true)));
  const counts = {all: D.projects.length};
  D.projects.forEach(p => p.cats.forEach(c => counts[c] = (counts[c] || 0) + 1));
  $("#filters").replaceChildren(...[["all", "All projects"], ...Object.entries(D.categories)].map(([k, label]) =>
    h("button", {class: "chip", type: "button", "aria-pressed": String(cat === k), onclick: () => { cat = k; renderWork(); }}, `${label} (${counts[k] || 0})`)));
  const list = D.projects.filter(matches);
  $("#grid").replaceChildren(...list.map(p => card(p, false)));
  $("#empty").hidden = list.length > 0;
  const as = $("#active-skill");
  as.hidden = !skill;
  if (skill) as.replaceChildren("Showing projects that use ", h("b", {}, skill), ".", h("button", {class: "linkbtn", type: "button", onclick: () => { skill = null; renderWork(); renderSkills(); }}, "Clear"));
  const nw = D.new_repos || [];
  $("#new-wrap").hidden = !nw.length;
  $("#new").replaceChildren(...nw.map(r => h("a", {class: "card", href: r.homepage || r.url},
    h("div", {class: "card-body"}, h("div", {class: "tagrow"}, h("span", {class: "tag live"}, "New"), r.language ? h("span", {class: "tag"}, r.language) : null),
      h("h3", {}, r.name.replace(/-/g, " ")), h("p", {class: "q"}, r.description || "Recently published on GitHub."),
      h("div", {class: "big"}, h("span", {}, "Added " + fmtDate(r.created)))))));
}

function evidence(s) {
  return {projects: D.projects.filter(p => p.skills.includes(s)), jobs: D.experience.filter(e => e.skills.includes(s))};
}
function renderSkills() {
  $("#skill-groups").replaceChildren(...D.skill_groups.map(g => h("div", {class: "sgroup"}, h("h3", {}, g.name),
    ...g.skills.flatMap(s => {
      const ev = evidence(s), on = skill === s, n = ev.projects.length + ev.jobs.length;
      const btn = h("button", {class: "skill", type: "button", "aria-pressed": String(on), "aria-expanded": String(on), onclick: () => { skill = on ? null : s; renderSkills(); renderWork(); }},
        h("span", {}, s), h("span", {class: "n", title: `${ev.projects.length} projects, ${ev.jobs.length} jobs`}, `${n} proof${n === 1 ? "" : "s"}`));
      if (!on) return [btn];
      return [btn, h("div", {class: "evidence"},
        ev.jobs.length ? h("div", {}, "Used at: ", ev.jobs.map(j => j.org.split(",")[0]).join(", ")) : null,
        ev.projects.length ? h("div", {}, "Projects: ", ...ev.projects.flatMap((p, i) => [i ? ", " : "", h("a", {href: "#p/" + p.slug}, p.title)])) : null,
        ev.projects.length ? h("button", {class: "linkbtn", type: "button", onclick: () => { $("#projects").scrollIntoView(); }}, "Show these projects") : null)];
    }))));
  $("#learning").textContent = "Learning now: " + D.learning.join(", ");
}

function renderRest() {
  $("#timeline").replaceChildren(...D.experience.map(e => h("li", {class: "job"},
    h("div", {class: "job-head"}, h("h3", {}, e.role, " · ", h("span", {class: "org"}, e.org)), h("time", {}, e.when)),
    h("p", {}, e.summary), e.points.length ? h("ul", {}, ...e.points.map(x => h("li", {}, x))) : null)));
  $("#edu").replaceChildren(h("div", {}, h("p", {class: "eyebrow"}, "Education"), h("b", {}, D.education.degree), h("div", {}, D.education.school)), h("time", {}, D.education.when));
  $("#story").replaceChildren(...D.about.map(t => h("p", {}, t)));
  $("#likes").textContent = D.likes; $("#dislikes").textContent = D.dislikes;
  $("#reflect").replaceChildren(...D.reflections.map(r => h("div", {}, h("b", {}, r.title), h("p", {}, r.text))));
  $("#contact-status").textContent = D.status + ". Happy to walk you through any project.";
  $("#foot").textContent = `© ${new Date().getFullYear()} ${D.name} · ${D.location} · This site rebuilds itself from GitHub every week.`;
}

/* project details */
const modal = $("#modal");
function openProject(slug) {
  const p = D.projects.find(x => x.slug === slug); if (!p) return;
  $("#m-body").replaceChildren(p.shot ? shotEl(p, "m-shot") : null, h("div", {class: "m-body"}, tags(p), h("h2", {id: "m-title"}, p.title),
    h("p", {class: "q"}, h("b", {}, "The question: "), p.question),
    h("div", {class: "big"}, h("b", {}, p.stat), h("span", {}, p.stat_label)),
    h("p", {}, p.summary), p.points.length ? h("ul", {}, ...p.points.map(x => h("li", {}, x))) : null,
    h("div", {class: "tagrow"}, ...p.stack.map(s => h("span", {class: "tag"}, s))),
    h("div", {class: "m-links"}, p.live ? h("a", {class: "btn primary", href: p.live}, "Open " + liveLabel(p).toLowerCase()) : null,
      p.code ? h("a", {class: "btn", href: p.code}, "View the code") : null),
    p.updated ? h("p", {class: "refresh"}, "Last updated on GitHub " + fmtDate(p.updated)) : null));
  if (location.hash !== "#p/" + slug) history.replaceState(null, "", "#p/" + slug);
  if (!modal.open) modal.showModal();
}
modal.addEventListener("close", () => { if (location.hash.startsWith("#p/")) history.replaceState(null, "", location.pathname); });
modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
$("#m-close").addEventListener("click", () => modal.close());
addEventListener("hashchange", () => { const m = location.hash.match(/^#p\/(.+)$/); if (m) openProject(m[1]); });

/* search palette (Cmd/Ctrl + K) */
const pal = $("#palette"); let pItems = [], pSel = 0;
function paletteItems() {
  return [...D.projects.map(p => ({label: p.title, kind: "Project", go: () => openProject(p.slug)})),
    ...D.skill_groups.flatMap(g => g.skills).map(s => ({label: s, kind: "Skill", go: () => { skill = s; renderSkills(); renderWork(); $("#skills").scrollIntoView(); }})),
    ...[["Work", "#work"], ["Skills", "#skills"], ["Experience", "#experience"], ["About", "#about"], ["Contact", "#contact"]].map(([l, id]) => ({label: l, kind: "Section", go: () => $(id).scrollIntoView()}))];
}
function renderPalette() {
  const q = $("#pq").value.toLowerCase().trim();
  pItems = paletteItems().filter(i => !q || i.label.toLowerCase().includes(q)).slice(0, 12);
  pSel = Math.min(pSel, Math.max(0, pItems.length - 1));
  $("#pres").replaceChildren(...pItems.map((i, n) => h("li", {role: "option", "aria-selected": String(n === pSel), onclick: () => choose(n)}, i.label, h("span", {}, i.kind))));
}
function choose(n) { const i = pItems[n]; if (!i) return; pal.close(); i.go(); }
function openPalette() { $("#pq").value = ""; pSel = 0; renderPalette(); pal.showModal(); $("#pq").focus(); }
$("#open-palette").addEventListener("click", openPalette);
$("#pq").addEventListener("input", () => { pSel = 0; renderPalette(); });
$("#pq").addEventListener("keydown", e => {
  if (e.key === "ArrowDown") { pSel = Math.min(pSel + 1, pItems.length - 1); renderPalette(); e.preventDefault(); }
  if (e.key === "ArrowUp") { pSel = Math.max(pSel - 1, 0); renderPalette(); e.preventDefault(); }
  if (e.key === "Enter") { choose(pSel); e.preventDefault(); }
});
pal.addEventListener("click", e => { if (e.target === pal) pal.close(); });
addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : openPalette(); } });

/* theme */
$("#theme").addEventListener("click", () => {
  const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = cur === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
});

$("#q").addEventListener("input", e => { query = e.target.value.toLowerCase().trim(); renderWork(); });

const load = u => fetch(u, {cache: "no-cache"}).then(r => { if (!r.ok) throw r.status; return r.json(); });
load("data.json").catch(() => load("data/portfolio.json")).then(d => {
  d.projects.forEach(p => { if (p.code === undefined) p.code = p.repo ? `https://github.com/${d.github_user}/${p.repo}` : null; });
  D = d; renderHero(); renderWork(); renderSkills(); renderRest();
  const m = location.hash.match(/^#p\/(.+)$/); if (m) openProject(m[1]);
});
