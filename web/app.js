/* Lavanya Kumar portfolio. Everything renders from data.json, which GitHub Actions rebuilds every week. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};
const svg = d => h("span", {html: `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`}).firstChild;
const ICON = {
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  pipe: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 10v4M17 10v4"/>',
  spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  in: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  gh: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M7 17L17 7M8 7h9v9"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  check: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'
};
const fmtDate = iso => iso ? new Date(iso).toLocaleDateString("en-CA", {year: "numeric", month: "short", day: "numeric"}) : "";
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let D;

/* anonymous visit and event counts (GoatCounter: no cookies, no personal data) */
function analytics() {
  const code = D.analytics && D.analytics.goatcounter; if (!code) return;
  const s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  document.head.append(s);
}
function track(name, title) {
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({path: name, title: title || name, event: true}); } catch (e) {}
}

function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 1800); }
const liveLabel = p => p.live_label || ((p.live || "").includes("github.io") ? "Live dashboard" : "Project site");

/* ---------- background constellation ---------- */
function network(words) {
  const c = $("#net"), x = c.getContext("2d");
  let W, H, dpr, nodes = [], mouse = {x: -999, y: -999};
  const col = () => getComputedStyle(document.documentElement).getPropertyValue("--net").trim();
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, W * H / 16000));
    nodes = Array.from({length: n}, (_, i) => ({x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
      w: i < words.length * 1.4 ? words[i % words.length] : null, r: Math.random() * 1.4 + .8}));
  }
  let scrollY0 = scrollY;
  function frame() {
    const rgb = col(), dy = (scrollY - scrollY0) * .15; scrollY0 = scrollY;
    x.clearRect(0, 0, W, H);
    for (const p of nodes) {
      p.x += p.vx; p.y += p.vy - dy;
      const mx = p.x - mouse.x, my = p.y - mouse.y, md = Math.hypot(mx, my);
      if (md < 140) { p.x += mx / md * .9; p.y += my / md * .9; }
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) { x.strokeStyle = `rgba(${rgb},${(1 - d / 130) * .22})`; x.lineWidth = 1; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
    }
    x.font = "11px JetBrains Mono, monospace";
    for (const p of nodes) {
      x.fillStyle = `rgba(${rgb},${p.w ? .6 : .4})`; x.beginPath(); x.arc(p.x, p.y, p.w ? 2.4 : p.r, 0, 7); x.fill();
      if (p.w) { x.fillStyle = `rgba(${rgb},.32)`; x.fillText(p.w, p.x + 7, p.y + 4); }
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  addEventListener("resize", size); addEventListener("pointermove", e => { mouse = {x: e.clientX, y: e.clientY}; });
  size(); frame();
}

/* ---------- small effects ---------- */
function typer(words) {
  const el = $("#typed"); let w = 0, i = 0, del = false;
  if (reduce) { el.textContent = words[0]; return; }
  (function tick() {
    const s = words[w]; el.textContent = s.slice(0, i);
    if (!del && i++ === s.length) { del = true; return setTimeout(tick, 1600); }
    if (del && i-- === 0) { del = false; w = (w + 1) % words.length; i = 0; }
    setTimeout(tick, del ? 40 : 85);
  })();
}
function countUp(el, txt) {
  const m = txt.match(/^([^\d]*)([\d,.]+)(.*)$/);
  if (!m || reduce) { el.textContent = txt; return; }
  const target = parseFloat(m[2].replace(/,/g, "")), dec = (m[2].split(".")[1] || "").length, comma = m[2].includes(",");
  const t0 = performance.now(), dur = 1500;
  (function step(t) {
    const k = Math.min(1, (t - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
    let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString("en-CA", {minimumFractionDigits: dec, maximumFractionDigits: dec});
    el.textContent = m[1] + s + m[3]; if (k < 1) requestAnimationFrame(step);
  })(t0);
}
function interactions(root = document) {
  $$(".spot", root).forEach(el => el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect(); el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
  }));
  if (reduce || matchMedia("(hover: none)").matches) return;
  $$(".tilt", root).forEach(el => {
    const base = getComputedStyle(el).transform === "none" ? "" : el.classList.contains("doc") ? "rotate(-4deg) " : "";
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `${base}perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
  $$(".magnet", root).forEach(el => {
    el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}
function reveals() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    if (e.target.dataset.count) countUp(e.target.querySelector("b"), e.target.dataset.count);
    io.unobserve(e.target);
  }), {threshold: .15, rootMargin: "0px 0px -40px 0px"});
  $$(".reveal,.title,.stat,.doc").forEach(el => io.observe(el));
}

/* ---------- hero ---------- */
function renderHero() {
  const [first, ...rest] = D.name.split(" ");
  $("#first").textContent = first; $("#last").textContent = rest.join(" ");
  $("#loc").textContent = D.location; $("#school").textContent = D.education.degree.replace("Bachelor of", "B.") + " · York";
  $("#lede").textContent = D.headline + " " + D.status + ".";
  $("#top-gh").href = "https://github.com/" + D.github_user;
  $("#top-gh").addEventListener("click", () => track("click-github", "GitHub (top bar)"));
  if (D.resume) for (const id of ["#cta-resume", "#top-resume"]) {
    const a = $(id); a.hidden = false; a.href = D.resume; a.setAttribute("download", "Lavanya_Kumar_Resume.pdf");
    a.addEventListener("click", () => track("resume-download", "Resume download"));
  }
  typer(D.typed_roles);
  const box = $("#id-in");
  if (D.photo) box.append(h("img", {src: D.photo, alt: "Photo of " + D.name}));
  else {
    const pins = D.projects.filter(p => p.featured);
    box.append(h("div", {class: "port"},
      h("small", {}, "Data portrait"),
      h("div", {class: "mono-big"}, "LK"),
      h("div", {}, h("b", {style: "font:700 18px var(--head)"}, D.role)),
      h("div", {class: "kpi"}, ...pins.slice(0, 2).map(p => h("div", {}, h("b", {}, p.stat), h("span", {}, p.title)))),
      h("div", {class: "kpi"}, ...pins.slice(2, 4).map(p => h("div", {}, h("b", {}, p.stat), h("span", {}, p.title))))));
  }
  $("#cap1").textContent = D.card_label[0]; $("#cap2").textContent = D.card_label[1];
  $("#avail").replaceChildren(...D.availability.map(a => h("i", {}, a)));
  $("#stats").replaceChildren(...D.stats.map(s => h("div", {class: "stat spot", "data-count": s.value}, h("b", {}, s.value), h("span", {}, s.label))));
}

/* ---------- about + terminal ---------- */
const BOLD = ["Karan Surgicals", "data analyst intern", "data engineer intern", "AI automation intern", "IT help desk at York", "Data Science program"];
function bolden(text) {
  const re = new RegExp("(" + BOLD.map(b => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g");
  return text.split(re).map(part => BOLD.includes(part) ? h("b", {}, part) : part);
}
function renderAbout() {
  $("#about-title").textContent = D.about_title;
  $("#story").replaceChildren(...D.about.map(t => h("p", {}, ...bolden(t))), h("p", {}, h("b", {}, "What I like: "), D.likes), h("p", {}, h("b", {}, "What I don't: "), D.dislikes));
  $("#focus").replaceChildren(...D.focus.map(f => h("div", {class: "fcard spot reveal"}, h("div", {class: "ic"}, svg(ICON[f.icon])), h("h3", {}, f.title), h("p", {}, f.text))));
  terminal();
}
function terminal() {
  const out = $("#term-out"), user = D.github_user.toLowerCase();
  $("#term-host").textContent = `${user}@portfolio:~`;
  const pins = D.projects.filter(p => p.featured);
  const cmds = {
    about: () => [[`${D.name}`, "hl"], `${D.role}, ${D.location}.`, `${D.education.degree}, ${D.education.school}. ${D.education.when}.`, D.headline],
    skills: () => D.skill_groups.map(g => [`${g.name.padEnd(22)} ${g.skills.join(", ")}`]),
    projects: () => [["Pinned:", "hl"], ...pins.map((p, i) => `  0${i + 1}  ${p.title.padEnd(26)} ${p.stat} ${p.stat_label}`), [`+ ${D.projects.length - pins.length} more. Type: open <number>`, "dim"]],
    experience: () => D.experience.map(e => `${e.when.padEnd(20)} ${e.role}, ${e.org.split(",")[0]}`),
    education: () => [`${D.education.degree}`, `${D.education.school} · ${D.education.when}`],
    contact: () => [`email     ${D.email}`, `linkedin  ${D.linkedin}`, `github    https://github.com/${D.github_user}`],
    sql: () => [["SELECT title, stat FROM projects WHERE featured ORDER BY 1;", "dim"], ...pins.slice().sort((a, b) => a.title.localeCompare(b.title)).map(p => `| ${p.title.padEnd(26)} | ${p.stat.padStart(6)} |`), [`(${pins.length} rows)`, "ok"]],
    theme: () => { $("#theme").click(); return [["Theme switched.", "ok"]]; },
    resume: () => { if (!D.resume) return [["Resume coming soon.", "dim"]]; track("resume-download", "Resume download"); open(D.resume, "_blank"); return [["Opening my resume (PDF)…", "ok"]]; },
    help: () => [["Commands: " + Object.keys(cmds).concat("open <n>").join("  "), "dim"]],
    clear: () => { out.replaceChildren(); return []; }
  };
  function run(raw, echo = true) {
    const q = raw.trim().toLowerCase(); if (!q) return;
    if (echo) out.append(h("div", {class: "cmd"}, raw));
    track("terminal-" + q.split(/\s+/)[0], "Terminal: " + q.split(/\s+/)[0]);
    let lines;
    const m = q.match(/^open\s+0?(\d+)$/);
    if (m) { const p = D.projects[+m[1] - 1]; lines = p ? [[`Opening ${p.title}…`, "ok"]] : [["No project with that number.", "dim"]]; if (p) setTimeout(() => openProject(p.slug), 250); }
    else lines = cmds[q] ? cmds[q]() : [[`command not found: ${q}. Try "help".`, "dim"]];
    for (const l of lines) { const [t, c] = Array.isArray(l) ? l : [l]; out.append(h("div", {class: c || ""}, t)); }
    out.scrollTop = out.scrollHeight;
  }
  $("#term-form").addEventListener("submit", e => { e.preventDefault(); run($("#term-q").value); $("#term-q").value = ""; });
  $("#term-chips").replaceChildren(...["about", "skills", "projects", "experience", "sql", "resume", "contact", "theme", "clear"].map(c => h("button", {type: "button", onclick: () => run(c)}, c)));
  run("about");
}

/* ---------- pipeline ---------- */
let stage = 0;
function renderPipeline() {
  const P = D.pipeline || []; if (!P.length) { $("#pipeline").remove(); return; }
  $("#pipe").replaceChildren(h("span", {class: "wire", "aria-hidden": "true"}), ...P.map((s, i) => h("button", {class: "stage", type: "button", "aria-pressed": String(i === stage), onclick: () => { stage = i; renderPipeline(); }},
    h("span", {class: "k"}, String(i + 1).padStart(2, "0")), h("div", {class: "node"}, svg(ICON[s.icon] || ICON.tool)), h("b", {}, s.step), h("span", {}, s.line))));
  const s = P[stage];
  $("#pipe-detail").replaceChildren(
    h("div", {}, h("span", {class: "num"}, `Step ${stage + 1} of ${P.length}`), h("h3", {}, s.step), h("p", {style: "margin:0 0 14px;color:var(--ink2)"}, s.line), h("div", {class: "tags"}, ...s.tools.map(t => h("span", {class: "tag"}, t)))),
    h("ul", {}, ...s.proof.map(x => h("li", {}, x))));
}
let autoStage = null;
function pipelineAuto() {
  const el = $("#pipe"); if (!el || reduce) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    clearInterval(autoStage);
    if (e.isIntersecting) autoStage = setInterval(() => { stage = (stage + 1) % D.pipeline.length; renderPipeline(); }, 3200);
  }), {threshold: .4});
  io.observe(el);
  el.addEventListener("pointerdown", () => { clearInterval(autoStage); io.disconnect(); }, {once: true});
}

/* ---------- projects ---------- */
const catLabel = p => p.cats.map(c => D.categories[c]).join(" · ");
function pinCard(p, i) {
  const img = h("div", {class: "img"}, p.shot ? h("img", {src: p.shot, alt: `Screenshot of the ${p.title} ${liveLabel(p).toLowerCase()}`, loading: "lazy"}) : h("div", {class: "ph"}, p.stat),
    h("span", {class: "plus"}, svg(ICON.plus)));
  return h("button", {class: "pcard spot reveal" + (i === 0 ? " hero-card" : ""), type: "button", onclick: () => openProject(p.slug), "aria-label": `Open case study: ${p.title}`},
    img,
    h("div", {class: "pbody"}, h("span", {class: "num"}, String(i + 1).padStart(2, "0")), h("h3", {}, p.title), h("p", {}, p.question),
      h("div", {class: "big"}, h("b", {}, p.stat), h("span", {}, p.stat_label)),
      h("span", {class: "kind"}, catLabel(p)),
      h("div", {class: "tags"}, p.live ? h("span", {class: "tag live"}, "● " + liveLabel(p)) : null, ...p.stack.slice(0, 3).map(s => h("span", {class: "tag"}, s)))));
}
let cat = "all";
function renderProjects() {
  const pins = D.projects.filter(p => p.featured), rest = D.projects.filter(p => !p.featured && p.tier !== "archive");
  $("#proj-sub").textContent = `${pins.length} pinned projects and ${rest.length} more, all on real data. Open any project to see the question, how I answered it and what I found.`;
  $("#pinned").replaceChildren(...pins.map(pinCard));
  const counts = {all: rest.length}; rest.forEach(p => p.cats.forEach(c => counts[c] = (counts[c] || 0) + 1));
  $("#filters").replaceChildren(...[["all", "All"], ...Object.entries(D.categories)].filter(([k]) => counts[k]).map(([k, l]) =>
    h("button", {class: "chip", type: "button", "aria-pressed": String(cat === k), onclick: () => { cat = k; renderList(); $$("#filters .chip").forEach(b => b.setAttribute("aria-pressed", String(b.textContent.startsWith(k === "all" ? "All" : D.categories[k])))); }}, `${l} (${counts[k]})`)));
  renderList();
  const nw = D.new_repos || [];
  $("#new-wrap").hidden = !nw.length;
  $("#new").replaceChildren(...nw.map(r => h("a", {href: r.homepage || r.url, class: "spot"},
    h("span", {class: "tag live"}, "New · " + fmtDate(r.created)), h("h4", {style: "font:700 17px var(--head);margin:10px 0 4px"}, r.name.replace(/-/g, " ")),
    h("p", {style: "margin:0;color:var(--muted);font-size:14px"}, r.description || "Recently published on GitHub."))));
}
let showArchive = false;
function renderList() {
  const all = D.projects.filter(p => !p.featured && (cat === "all" || p.cats.includes(cat)));
  const archived = all.filter(p => p.tier === "archive"), rest = showArchive ? all : all.filter(p => p.tier !== "archive");
  const t = $("#arch-toggle");
  t.hidden = !archived.length;
  t.textContent = showArchive ? "Hide smaller coursework projects" : `Show ${archived.length} smaller coursework project${archived.length === 1 ? "" : "s"}`;
  t.onclick = () => { showArchive = !showArchive; renderList(); };
  $("#plist").replaceChildren(...rest.map(p => h("li", {class: "prow", tabindex: "0", role: "button", "aria-label": `Open ${p.title}`,
    onclick: () => openProject(p.slug), onkeydown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProject(p.slug); } }},
    h("span", {class: "n"}, String(D.projects.indexOf(p) + 1).padStart(2, "0")),
    h("div", {}, h("h4", {}, p.title), h("p", {class: "q"}, p.question)),
    h("div", {class: "st"}, h("b", {}, p.stat), h("span", {}, p.stat_label)),
    h("span", {class: "go"}, svg(ICON.arrow)))));
}

function archFlow(steps) {
  return h("ol", {class: "arch"}, ...steps.map((s, i) => h("li", {style: `animation-delay:${i * .08}s`},
    h("span", {class: "k"}, s.stage), h("b", {}, s.what), h("span", {class: "t"}, s.tools.join(" · ")))));
}

/* ---------- project modal ---------- */
const modal = $("#modal");
function openProject(slug) {
  const p = D.projects.find(x => x.slug === slug); if (!p) return;
  $("#m-body").replaceChildren(...[
    p.shot ? h("div", {class: "m-img"}, h("img", {src: p.shot, alt: `Screenshot of ${p.title}`})) : null,
    h("div", {class: "m-b"},
      h("span", {class: "num"}, catLabel(p)), h("h2", {id: "m-title"}, p.title),
      h("div", {class: "big"}, h("b", {}, p.stat), h("span", {}, p.stat_label)),
      p.arch ? [h("h4", {}, "Architecture"), archFlow(p.arch)] : null,
      p.impact || p.governance ? h("div", {class: "m-cards"},
        p.impact ? h("div", {}, h("b", {}, "Why it matters"), h("p", {}, p.impact)) : null,
        p.governance ? h("div", {}, h("b", {}, "Governance & data quality"), h("p", {}, p.governance)) : null) : null,
      h("div", {class: "m-grid"},
        h("div", {}, h("h4", {}, "The question"), h("p", {}, p.question), h("h4", {}, "What I did"), h("p", {}, p.summary),
          p.points.length ? [h("h4", {}, "What I found"), h("ul", {}, ...p.points.map(x => h("li", {}, x)))] : null,
          p.talk ? [h("h4", {}, "Ask me about"), h("ul", {class: "talk"}, ...p.talk.map(x => h("li", {}, x)))] : null),
        h("div", {}, h("h4", {}, "Stack"), h("div", {class: "tags"}, ...p.stack.map(s => h("span", {class: "tag"}, s))),
          h("h4", {}, "Skills shown"), h("div", {class: "tags"}, ...p.skills.map(s => h("span", {class: "tag"}, s))),
          h("h4", {}, "Links"), h("div", {class: "btns"},
            p.live ? h("a", {class: "btn primary", href: p.live, target: "_blank", rel: "noopener", onclick: () => track("live-" + p.slug, "Opened live: " + p.title)}, "Open " + liveLabel(p).toLowerCase()) : null,
            p.code ? h("a", {class: "btn ghost", href: p.code, target: "_blank", rel: "noopener", onclick: () => track("code-" + p.slug, "Opened code: " + p.title)}, "View the code") : null),
          p.updated ? h("p", {style: "font:12px var(--mono);color:var(--muted);margin-top:8px"}, "Last updated on GitHub " + fmtDate(p.updated)) : null)))].filter(Boolean));
  if (!modal.open) track("project-" + slug, "Project: " + p.title);
  if (location.hash !== "#p/" + slug) history.replaceState(null, "", "#p/" + slug);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.addEventListener("close", () => { if (location.hash.startsWith("#p/")) history.replaceState(null, "", location.pathname); });
modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
$("#m-close").addEventListener("click", () => modal.close());
addEventListener("hashchange", () => { const m = location.hash.match(/^#p\/(.+)$/); if (m) openProject(m[1]); });

/* ---------- experience timeline ---------- */
function renderJobs() {
  const minor = D.experience.filter(e => e.minor);
  $("#also").replaceChildren(...(minor.length ? [h("b", {}, "Also: "), ...minor.flatMap((e, i) => [i ? " · " : "", h("span", {}, `${e.role}, ${e.org} (${e.when})`)])] : []));
  $("#jobs").replaceChildren(...D.experience.filter(e => !e.minor).map(e => h("article", {class: "job reveal"},
    h("div", {}, h("div", {class: "when"}, e.when), h("div", {class: "org"}, e.org)),
    h("div", {}, h("h3", {}, e.role), h("p", {}, e.summary), e.points.length ? h("ul", {}, ...e.points.map(x => h("li", {}, x))) : null,
      h("div", {class: "tags"}, ...e.skills.map(s => h("span", {class: "tag"}, s)))))));
}
function timelineScroll() {
  const tl = $("#tl"), r = tl.getBoundingClientRect(), mid = innerHeight * .6;
  const k = Math.max(0, Math.min(1, (mid - r.top) / r.height));
  $("#tl-fill").style.height = k * 100 + "%";
  $$(".job").forEach(j => j.classList.toggle("lit", j.getBoundingClientRect().top + 40 < mid));
}

/* ---------- case study ---------- */
function renderCase() {
  const c = D.case_study, p = D.projects.find(x => x.slug === c.slug);
  const years = [["FW23/24", 96.4], ["FW24/25", 95.3], ["FW25/26", 95.1], ["FW26/27", 95.1]];
  $("#doc").replaceChildren(
    h("div", {class: "dh"}, h("span", {}, "CASE STUDY"), h("span", {}, "LRK777 · 2026")),
    h("h4", {}, p.title), h("p", {class: "ds"}, "Program rules checked automatically, by calendar year (first full build)"),
    h("div", {class: "bars"}, ...years.map(([y, v], i) => h("i", {title: `${y}: ${v}%`, style: `height:${v}%;transition-delay:${i * .15}s`}, h("em", {}, v + "%")))),
    h("div", {style: "display:flex;justify-content:space-between;font:10px var(--mono);color:#8a88a6"}, ...years.map(([y]) => h("span", {}, y))),
    h("div", {class: "dl"}), h("div", {class: "dl s"}), h("div", {class: "dl"}), h("div", {class: "dl t"}),
    h("span", {class: "stamp"}, "LIVE"));
  $("#case-title").textContent = c.title;
  $("#case-badges").replaceChildren(...c.badges.map(b => h("span", {}, b)));
  $("#case-text").textContent = c.text; $("#case-note").textContent = c.note;
  $("#case-open").href = p.live; $("#case-code").href = p.code || "#";
  $("#parts").replaceChildren(...c.parts.map((x, i) => {
    const b = h("button", {class: "part", type: "button", "aria-expanded": String(i === 0)}, h("i", {}, String(i + 1).padStart(2, "0")), h("div", {}, h("b", {}, x.label), h("span", {}, x.text)));
    b.addEventListener("click", () => $$("#parts .part").forEach(o => o.setAttribute("aria-expanded", String(o === b && b.getAttribute("aria-expanded") !== "true"))));
    return b;
  }));
}

/* ---------- role fit ---------- */
const FIT = {strong: "Strong proof", working: "Working proof", learning: "Learning next"};
function renderFit() {
  const F = D.role_fit || []; if (!F.length) { $("#fit")?.remove(); return; }
  $("#fit-grid").replaceChildren(...F.map(f => h("div", {class: "fitrow spot reveal " + f.status},
    h("div", {}, h("b", {}, f.need), h("span", {class: "pill " + f.status}, FIT[f.status])),
    h("p", {}, f.proof))));
}

/* ---------- skills ---------- */
let skill = null;
const GROUP_ICON = ["code", "pipe", "spark", "chart"];
function renderSkills() {
  $("#tools").replaceChildren(...D.skill_groups.map((g, gi) => {
    const box = h("div", {class: "tgroup spot reveal in"}, h("h3", {}, h("span", {class: "ic"}, svg(ICON[GROUP_ICON[gi] || "tool"])), g.name));
    for (const s of g.skills) {
      const proj = D.projects.filter(p => p.skills.includes(s)), jobs = D.experience.filter(e => e.skills.includes(s)), n = proj.length + jobs.length;
      box.append(h("button", {class: "sk", type: "button", "aria-pressed": String(skill === s), onclick: () => { skill = skill === s ? null : s; renderSkills(); interactions($("#tools")); }}, s, h("em", {}, String(n))));
    }
    if (skill && g.skills.includes(skill)) {
      const proj = D.projects.filter(p => p.skills.includes(skill)), jobs = D.experience.filter(e => e.skills.includes(skill));
      box.append(h("div", {class: "ev"},
        jobs.length ? h("div", {}, h("b", {}, "Used at: "), jobs.map(j => j.org.split(",")[0]).join(", ")) : null,
        proj.length ? h("div", {}, h("b", {}, "Projects: "), ...proj.flatMap((p, i) => [i ? ", " : "", h("a", {href: "#p/" + p.slug}, p.title)])) : null));
    }
    return box;
  }));
  $("#learning").textContent = D.learning.length ? "On my learning plan next: " + D.learning.join(", ") + "." : "";
  $("#learning").hidden = !D.learning.length;
}

/* ---------- education, reflections, contact ---------- */
function renderRest() {
  $("#edu-main").replaceChildren(h("span", {class: "when"}, D.education.when), h("h3", {}, D.education.degree), h("span", {class: "org"}, D.education.school),
    h("p", {}, "I started in engineering, switched when York introduced the Data Science program, and haven't looked back. My coursework, research and projects all point the same way: real data, a clear question, and a recommendation someone can act on."));
  $("#edu-side").replaceChildren(...[h("h4", {}, "Interests"), h("p", {}, D.interests), D.learning.length ? h("h4", {}, "On my learning plan next") : null, D.learning.length ? h("p", {}, D.learning.join(", ")) : null].filter(Boolean));
  $("#reflect").replaceChildren(...D.reflections.map(r => h("div", {class: "rcard spot reveal"}, h("b", {}, r.title), h("p", {}, r.text))));
  const X = D.reflection_extra;
  if (X && !$(".beforeafter")) {
    $("#reflect").before(h("p", {class: "sub reflect-intro"}, X.intro));
    $("#reflect").after(
      h("p", {class: "takeaway"}, X.example),
      h("div", {class: "beforeafter"}, h("div", {}, h("small", {}, "How I used to write it"), h("p", {}, X.before)), h("div", {class: "now"}, h("small", {}, "How I write it now"), h("p", {}, X.after))),
      h("p", {class: "takeaway"}, h("b", {}, "What I'm taking with me: "), X.takeaway));
  }
  $("#contact-text").textContent = `${D.status}. Based in ${D.location}. Happy to walk you through any project.`;
  const copy = (v, label) => h("button", {class: "act", type: "button", onclick: e => { e.preventDefault(); navigator.clipboard?.writeText(v).then(() => toast(label + " copied")); }}, "Copy");
  const li = D.linkedin.replace(/\/$/, "").split("/").pop();
  $("#ccards").replaceChildren(
    h("a", {class: "cc", href: "mailto:" + D.email, onclick: () => track("click-email", "Email")}, h("span", {class: "ic"}, svg(ICON.mail)), h("div", {}, h("small", {}, "Email"), h("b", {}, D.email)), copy(D.email, "Email")),
    h("a", {class: "cc", href: D.linkedin, target: "_blank", rel: "noopener", onclick: () => track("click-linkedin", "LinkedIn")}, h("span", {class: "ic"}, svg(ICON.in)), h("div", {}, h("small", {}, "LinkedIn"), h("b", {}, D.name)), h("span", {class: "act"}, "↗")),
    h("a", {class: "cc", href: "https://github.com/" + D.github_user, target: "_blank", rel: "noopener", onclick: () => track("click-github", "GitHub")}, h("span", {class: "ic"}, svg(ICON.gh)), h("div", {}, h("small", {}, "GitHub"), h("b", {}, D.github_user)), h("span", {class: "act"}, "↗")),
    D.resume
      ? h("a", {class: "cc", href: D.resume, download: "Lavanya_Kumar_Resume.pdf", onclick: () => track("resume-download", "Resume download")}, h("span", {class: "ic"}, svg(ICON.doc)), h("div", {}, h("small", {}, "Resume"), h("b", {}, "Download my resume (PDF)")), h("span", {class: "act"}, "↓"))
      : h("a", {class: "cc", href: `mailto:${D.email}?subject=${encodeURIComponent("Resume request: " + D.name)}`}, h("span", {class: "ic"}, svg(ICON.doc)), h("div", {}, h("small", {}, "Resume"), h("b", {}, "Request my resume")), h("span", {class: "act"}, "✉")));
  $("#foot").textContent = `© ${new Date().getFullYear()} ${D.name} · Rebuilt from GitHub every week${D.built ? " · last update " + fmtDate(D.built) : ""}${D.analytics ? " · Visits are counted anonymously, without cookies" : ""}`;
}

/* ---------- nav dots, progress ---------- */
function navDots() {
  const secs = $$("main section[data-label]");
  $("#dots").replaceChildren(...secs.map(s => h("a", {href: "#" + s.id, "aria-label": s.dataset.label}, h("i"), h("span", {}, s.dataset.label))));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$("#dots a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), {rootMargin: "-45% 0px -50% 0px"});
  secs.forEach(s => io.observe(s));
}
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#bar").style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  timelineScroll();
}

$("#theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
});

const load = u => fetch(u, {cache: "no-cache"}).then(r => { if (!r.ok) throw r.status; return r.json(); });
load("data.json").catch(() => Promise.all([load("data/portfolio.json"), load("data/site.json")]).then(([a, b]) => Object.assign(a, b))).then(d => {
  d.projects.forEach(p => { if (p.code === undefined) p.code = p.repo ? `https://github.com/${d.github_user}/${p.repo}` : null; });
  D = d;
  renderHero(); renderAbout(); renderPipeline(); pipelineAuto(); renderFit(); renderProjects(); renderJobs(); renderCase(); renderSkills(); renderRest();
  navDots(); reveals(); interactions(); analytics();
  const words = [...new Set(["SQL", "Python", "ETL", "dbt", ...D.projects.flatMap(p => p.stack)])].filter(w => w && w.length < 18).slice(0, 26);
  network(words);
  addEventListener("scroll", onScroll, {passive: true}); onScroll();
  const m = location.hash.match(/^#p\/(.+)$/); if (m) openProject(m[1]);
});
