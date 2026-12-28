// Run before every push: node tools/check-content.cjs
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.resolve(__dirname, ".."), read = p => fs.readFileSync(path.join(root, p), "utf8");
const catalog = JSON.parse(read("data/catalog.json")), themes = new Set(catalog.themes.map(([key]) => key));
function assert(ok, message) { if (!ok) throw new Error(message); }
const mapped = new Set();
for (const topic of Object.keys(catalog.labels)) {
  const related = catalog.topicThemes?.[topic];
  assert(Array.isArray(related) && related.length > 0, "Missing topic mapping " + topic);
  for (const key of related) { assert(themes.has(key), "Unknown mapped theme " + key); mapped.add(key); }
}
for (const key of themes) assert(mapped.has(key), "Unmapped theme " + key);
const local = new Set();
const useLocal = (from, ref) => { if (!/^(https?:|#|mailto:)/.test(ref)) local.add([from, ref.split("#")[0]].join("\n")); };
const css = read("app.css");
for (const [key] of catalog.themes) {
  const text = read("data/notes/" + key + ".json"), note = JSON.parse(text);
  assert(note.frame || note.summary, key + ": missing summary");
  assert(read("notes/" + key + ".html").includes('window.NOTE_THEME="' + key + '"'), key + ": wrong page theme");
  const texts = [...(note.traps || []).map(t => t.text), ...(note.remarks || [])];
  for (const s of note.sections || []) {
    assert(s.h, key + ": section without heading");
    if (s.table) for (const row of s.table.rows) assert(row.length === s.table.head.length, key + ": table columns");
    if (s.table?.marks) for (const m of s.table.marks) assert(Array.isArray(m) && m.length === 2 && m[0] && css.includes(".mk-" + m[1] + "{"), key + ": table mark");
    texts.push(...(s.points || []).map(p => p.text));
    for (const f of s.figs || []) { assert(f.src?.startsWith("img/") && f.cap, key + ": invalid figure"); useLocal(key, f.src); }
    for (const r of s.refs || []) { assert(!r.link || (r.link.text && /^https:\/\//.test(r.link.href)), key + ": invalid reference"); texts.push(r.text); }
    for (const l of s.links || []) useLocal(key, l.href);
  }
  for (const t of texts) assert(typeof t === "string" && t.trim(), key + ": empty text");
}
for (const page of fs.readdirSync(root).filter(f => f.endsWith(".html"))) {
  const html = read(page);
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) useLocal(page, m[1]);
}
for (const x of local) { const [from, ref] = x.split("\n"); assert(!ref || fs.existsSync(path.join(root, ref)), from + ": missing file " + ref); }
for (const name of ["app.js", "loader.js", "lightbox.js"]) new vm.Script(read(name), { filename: name });
console.log(catalog.themes.length + " notes, " + local.size + " local links and images: OK");
