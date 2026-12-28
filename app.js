const NB = window.NB;
const TITLE = Object.fromEntries(NB.themes);
// standalone explainer pages linked from a theme's note
const SUBPAGES = {sel: [["sel.html", "SEL 判讀：lipoma、異位胰臟與 EUS 起源層"]], iee_ai: [["rdi.html", "RDI 紅色雙色成像：原理與真實影像"], ["paris.html", "Paris classification：表淺病灶分型與 LST 對應"], ["nice.html", "NICE 與 JNET：NBI 下的大腸病灶分類"], ["kudo.html", "Kudo pit pattern：放大染色下的 pit 分型"]], polyp_dx: [["paris.html", "Paris classification：表淺病灶分型與 LST 對應"], ["nice.html", "NICE 與 JNET：NBI 下的大腸病灶分類"], ["kudo.html", "Kudo pit pattern：放大染色下的 pit 分型"]], t1crc: [["nice.html", "NICE 與 JNET：NBI 下的大腸病灶分類"], ["kudo.html", "Kudo pit pattern：放大染色下的 pit 分型"]]};
for (const key of ["esd_general", "polypectomy", "sel"]) (SUBPAGES[key] ||= []).push(["notes/dmi.html", "DMI 深層腸壁損傷：Sydney 分型、target sign 與處置"]);
SUBPAGES.dmi = [["notes/esd_general.html", "ESD／傷口關閉"], ["notes/polypectomy.html", "息肉切除"]];
for (const [k, href, t] of [
  ["iee_ai", "notes/gastric_early.html", "早期胃癌：VS classification 與 MESDA-G（放大 NBI 判斷胃癌）"],
  ["gastric_early", "oral.html#egc", "口試準備：EGC 判讀（Paris、VS、深度、eCura）"],
  ["barrett", "oral.html#be", "口試準備：Barrett 判讀（Prague、Seattle、監測）"],
  ["polyp_dx", "oral.html#polyp", "口試準備：大腸息肉判讀與監測間隔"],
  ["polypectomy", "oral.html#polyp", "口試準備：大腸息肉切除方式與監測間隔"],
  ["reprocess", "oral.html#reprocess", "口試準備：清潔與消毒的口述步驟"],
  ["reprocess", "oral.html#setup", "口試準備：開機裝鏡與卸鏡"],
]) (SUBPAGES[k] ||= []).push([href, t]);

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let view = "notes";

// Heading levels for note sections: "3｜…" = H2, "3a｜…" = H3 (child of 3);
// two or more consecutive sections sharing a text prefix ("組織取得 1｜…", "病人選擇｜…")
// get a synthesized H2 group heading with the members as H3. x.level overrides.
function noteHeads(secs){
  const pre = h => { const m = /^([^｜]{1,16})｜(.*)$/.exec(h); return m ? {p: m[1].trim(), rest: m[2]} : null; };
  const grp = x => { const q = pre(x.h); if (!q || /^\d+[a-z]?$/.test(q.p)) return null; const m = /^(.*?)\s*(\d+)$/.exec(q.p); return m && m[1] ? {key: m[1], text: m[2] + "｜" + q.rest} : {key: q.p, text: q.rest}; };
  return secs.map((x, i) => {
    if (x.level) return {level: x.level, text: x.h};
    const q = pre(x.h);
    if (q && /^\d+[a-z]$/.test(q.p)) return {level: 3, text: x.h};
    const g = grp(x);
    if (g) {
      const same = y => y && !y.collapsible && grp(y)?.key === g.key;
      if (same(secs[i - 1]) || same(secs[i + 1])) return {level: 3, text: g.text, group: same(secs[i - 1]) ? null : g.key};
    }
    return {level: 2, text: x.h};
  });
}

function noteBody(n){
  const li = p => `<li>${esc(p.text)}</li>`;
  // table.marks: [[term, class], …] wraps each term in a colored tag after escaping; the terms stay in the note JSON
  const marked = (t, html) => {
    if (!(t.marks || []).length) return html;
    const cls = new Map(t.marks.map(([w, c]) => [esc(w), c]));
    const re = new RegExp([...cls.keys()].sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
    return html.replace(re, w => `<span class="mk mk-${esc(cls.get(w))}">${w}</span>`);
  };
  const tbl = t => `<div class="tw"><table class="gtab ntab"><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map(c => `<td>${marked(t, esc(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${t.note ? `<p class="nnote">${esc(t.note)}</p>` : ""}`;
  const heads = noteHeads(n.sections);
  return (n.abbr && !n.sections.some(x => x.glossary) ? `<p class="nabbr">縮寫：${esc(n.abbr)}</p>` : "")
    + n.sections.map((x, i) => {
      const body = `${(x.links || []).map(l => `<p class="subpage"><a href="${esc(l.href)}">${esc(l.text)}</a></p>`).join("")}${(x.figs || []).map(g => `<figure class="nfig"><img loading="lazy" src="${esc(g.src)}" alt="${esc(g.cap)}"${g.maxw ? ` style="max-width:${Number(g.maxw)}px;margin:0 auto"` : ""}><figcaption>${esc(g.cap)}</figcaption></figure>`).join("")}${(x.refs || []).map(r => `<p class="nref">${esc(r.text)}${r.link ? ` <a href="${esc(r.link.href)}" target="_blank" rel="noopener">${esc(r.link.text)}</a>` : ""}</p>`).join("")}${x.table ? tbl(x.table) : ""}${(x.points || []).length ? `<ul class="npts">${x.points.map(li).join("")}</ul>` : ""}`;
      if (x.collapsible) return `<details class="note-glossary" id="s${i}"><summary>${esc(x.h)}</summary>${body}</details>`;
      const hd = heads[i];
      return (hd.group ? `<h3 class="nh nh2">${esc(hd.group)}</h3>` : "")
        + (hd.level === 3 ? `<div class="nsub" id="s${i}"><h4 class="nh nh3">${esc(hd.text)}</h4>${body}</div>` : `<h3 class="nh nh2" id="s${i}">${esc(hd.text)}</h3>${body}`);
    }).join("")
    + ((n.traps || []).length ? `<h3 class="nh nh2" id="traps">易錯陷阱</h3><ul class="npts ntraps">${n.traps.map(li).join("")}</ul>` : "")
    + ((n.remarks || []).length ? `<h3 class="nh nh2" id="remarks">查證註記</h3><ul class="npts">${n.remarks.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : "")
    + ((n.sources || []).length ? `<div class="gl" id="sources">指引與文獻：${n.sources.map(x => x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}（${esc(x.org)}, ${esc(x.year)}）</a>` : `${esc(x.title)}（${esc(x.org)}, ${esc(x.year)}）`).join("；")}</div>` : "")
    + (n.guidelines?.length ? `<div class="gl">引用：${n.guidelines.map(g => `<span class="tag">${esc(g)}</span>`).join("")}</div>` : "");
}

const PENDING = "句尾標「待查證」的，是還沒有核對到指引或文獻原文的說法。";

function renderNote(k){
  const n = NB.notes[k];
  $("#main").innerHTML = `<article class="tcard">
    <h2 class="note-h1">${esc(TITLE[k])}</h2>
    <div class="tsum">${esc(n.frame || n.summary)}</div>
    <div class="tbody">
      <p class="notice">${PENDING}</p>
      ${(SUBPAGES[k] || []).map(([href, t]) => `<p class="subpage">延伸閱讀：<a href="${href}">${esc(t)}</a></p>`).join("")}
      ${noteBody(n)}
    </div></article>`;
}

// Each note has one home category (the first that lists it); later categories only link to it.
function renderNotes(){
  const seen = new Set();
  const groups = Object.keys(NB.labels).map(t => {
    const keys = (NB.topicThemes[t] || []).filter(k => NB.notes[k]);
    const own = keys.filter(k => !seen.has(k)), also = keys.filter(k => seen.has(k));
    own.forEach(k => seen.add(k));
    return { t, own, also };
  });
  const link = k => `<a class="note-link" href="notes/${esc(k)}.html">${esc(TITLE[k])}</a>`;
  $("#main").innerHTML = `<div class="split">
    <div class="side" aria-label="分類">${groups.map(g => `<button data-jump="cat-${esc(g.t)}"><span>${esc(NB.labels[g.t])}</span><span class="cnt">${g.own.length + g.also.length}</span></button>`).join("")}</div>
    <div>${groups.map(g => `<section id="cat-${esc(g.t)}" class="cat"><h2 class="nh nh2">${esc(NB.labels[g.t])}</h2>
      ${g.own.map(k => { const n = NB.notes[k]; return `<article class="tcard"><h3>${link(k)}</h3><p class="tsum">${esc((n.frame || n.summary || "").split("\n")[0])}</p></article>`; }).join("")}
      ${g.also.length ? `<p class="also">也相關：${g.also.map(link).join("、")}</p>` : ""}</section>`).join("")}</div></div>`;
}

function renderRefs(){
  const m = new Map();
  for (const [k] of NB.themes) for (const s of NB.notes[k].sources || []) {
    const id = s.url || s.title;
    if (!m.has(id)) m.set(id, { ...s, keys: new Set() });
    m.get(id).keys.add(k);
  }
  const rows = [...m.values()].sort((a, b) => String(b.year).localeCompare(String(a.year)) || a.title.localeCompare(b.title));
  $("#main").innerHTML = `<p class="notice">各篇筆記引用的指引與文獻，共 ${rows.length} 筆，新的在前。</p>
  <div class="tw"><table class="gtab"><thead><tr><th>年</th><th>文獻</th><th>用在哪篇筆記</th></tr></thead><tbody>
  ${rows.map(r => `<tr><td>${esc(r.year)}</td><td>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>` : esc(r.title)}<div class="sub">${esc(r.org)}</div></td><td>${[...r.keys].map(k => `<a href="notes/${esc(k)}.html">${esc(TITLE[k])}</a>`).join("<br>")}</td></tr>`).join("")}</tbody></table></div>`;
}

// Full-text index: one entry per paragraph, point or table row, with the anchor it lives under.
let INDEX = null;
const fold = s => String(s).normalize("NFKC").toLowerCase();
function buildIndex(){
  const out = [];
  for (const [k] of NB.themes) {
    const n = NB.notes[k];
    const add = (at, h, text) => { if (text) out.push({ k, at, h, text, f: fold(text) }); };
    add("", "", TITLE[k]); add("", "摘要", n.frame || n.summary);
    (n.sections || []).forEach((x, i) => {
      add("s" + i, x.h, x.h);
      for (const p of x.points || []) add("s" + i, x.h, p.text);
      for (const g of x.figs || []) add("s" + i, x.h, g.cap);
      for (const r of x.refs || []) add("s" + i, x.h, r.text);
      if (x.table) { for (const r of x.table.rows) add("s" + i, x.h, r.filter(Boolean).join("｜")); add("s" + i, x.h, x.table.note); }
    });
    for (const p of n.traps || []) add("traps", "易錯陷阱", p.text);
    for (const t of n.remarks || []) add("remarks", "查證註記", t);
  }
  return out;
}
function snippet(text, words){
  const f = fold(text), same = f.length === text.length;
  const hit = same ? Math.max(0, Math.min(...words.map(w => f.indexOf(w)).filter(i => i >= 0))) : 0;
  const a = Math.max(0, hit - 40), cut = text.slice(a, a + 170);
  let html = (a ? "…" : "") + esc(cut) + (a + 170 < text.length ? "…" : "");
  for (const w of words) html = html.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), x => `\u0001${x}\u0002`);
  return html.replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
}
function renderSearch(term){
  INDEX ||= buildIndex();
  const words = fold(term).split(/\s+/).filter(Boolean);
  const by = new Map();
  for (const e of INDEX) if (words.every(w => e.f.includes(w))) { if (!by.has(e.k)) by.set(e.k, []); by.get(e.k).push(e); }
  // Notes whose title matches come first, then the ones with the most matching paragraphs.
  const list = [...by].sort((a, b) => (b[1][0].at === "" && b[1][0].h === "") - (a[1][0].at === "" && a[1][0].h === "") || b[1].length - a[1].length);
  $("#main").innerHTML = `<p class="notice">「${esc(term)}」：${list.length} 篇筆記</p>${list.map(([k, es]) => `<article class="tcard"><h3><a class="note-link" href="notes/${esc(k)}.html">${esc(TITLE[k])}</a></h3>
    <ul class="npts hits">${es.filter(e => e.h).slice(0, 5).map(e => `<li><a href="notes/${esc(k)}.html${e.at ? "#" + e.at : ""}">${esc(e.h)}</a><div>${snippet(e.text, words)}</div></li>`).join("")}</ul>
    ${es.filter(e => e.h).length > 5 ? `<p class="also">這篇另有 ${es.filter(e => e.h).length - 5} 處</p>` : ""}</article>`).join("") || '<div class="empty">沒有符合的筆記</div>'}`;
}

function render(){
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.v === view));
  $('#tabs button[data-v="search"]').hidden = view !== "search";
  if (view === "note") renderNote(window.NOTE_THEME);
  else if (view === "refs") renderRefs();
  else if (view === "search") renderSearch($("#q").value.trim());
  else renderNotes();
}
function jump(){
  const el = /^#[\w-]+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
  if (!el) return;
  if (el.tagName === "DETAILS") el.open = true;
  el.scrollIntoView({ block: "start" });
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-v],[data-jump]");
  if (!t) return;
  if (t.dataset.jump) { document.getElementById(t.dataset.jump)?.scrollIntoView({ block: "start" }); return; }
  if (t.dataset.v === "search") return;
  if (window.NOTE_THEME) { location.href = "index.html" + (t.dataset.v === "refs" ? "#refs" : ""); return; }
  view = t.dataset.v; $("#q").value = "";
  history.replaceState(null, "", location.pathname + (view === "refs" ? "#refs" : ""));
  render(); window.scrollTo(0, 0);
});
const home = window.NOTE_THEME ? "note" : "notes";
let timer;
$("#q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => {
  if ($("#q").value.trim()) view = "search"; else if (view === "search") view = home; else return;
  render(); window.scrollTo(0, 0);
}, 200); });
window.addEventListener("hashchange", () => { if (!window.NOTE_THEME && location.hash === "#refs") { view = "refs"; render(); } else jump(); });

$("#stats").textContent = `${NB.themes.length} 篇筆記`;
view = home;
if (!window.NOTE_THEME && location.hash === "#refs") view = "refs"; // old #quiz, #plan … links fall back to the note list
render(); jump();
