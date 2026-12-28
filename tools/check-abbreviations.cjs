const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const cat=JSON.parse(read('data/catalog.json')),audit=JSON.parse(read('tools/abbreviations.json'));
const assert=(x,m)=>{if(!x)throw Error(m)};
assert(audit.notes.length===cat.themes.length,'Every canonical note needs abbreviation review');
const notes={};let total=0;
for(const [key] of cat.themes){
 const n=JSON.parse(read('data/notes/'+key+'.json'));notes[key]=n;
 const g=n.sections.filter(s=>s.glossary);assert(g.length===1,key+': missing or duplicate glossary');
 assert(g[0].collapsible,key+': glossary must be a native disclosure');
 const rows=g[0].table.rows,tokens=rows.map(r=>r[0]);
 assert(tokens.length===new Set(tokens).size,key+': duplicate term');
 for(const r of rows)assert(r.length===3&&/[A-Za-z]{3}/.test(r[1])&&/[\u4e00-\u9fff]/.test(r[2]),key+': needs English and Chinese for '+r[0]);
 for(const item of (n.abbr||'').split('｜').filter(Boolean))assert(tokens.some(t=>item.startsWith(t+' ')),key+': declared term missing from glossary: '+item);
 const entry=audit.notes.find(x=>x.key===key);assert(entry&&JSON.stringify(tokens)===JSON.stringify(entry.terms),key+': stale audit');total+=tokens.length;
}
// These meanings differ across pages; a global replacement would silently teach the wrong term.
for(const [key,term,expected] of [
 ['achalasia','DES','distal esophageal spasm'],['antithrombotic','DES','drug-eluting stent'],
 ['achalasia','CD','crural diaphragm'],['ibd_endo','CD',"Crohn's disease"],
 ['achalasia','DL','distal latency'],['gastric_early','DL','demarcation line'],
 ['adr_quality','APC','adenomas per colonoscopy'],['ugib','APC','argon plasma coagulation'],
 ['capsule','PEG','polyethylene glycol'],['nutrition','PEG','percutaneous endoscopic gastrostomy'],
 ['sedation','MI','myocardial infarction'],['ce_eus','MI','mechanical index'],
 ['panc_cyst','BD','branch duct'],['t1crc','BD','tumor budding grade'],
 ['biliary_stent','SEMS','self-expandable metal stent']]){
 const rows=notes[key].sections.find(s=>s.glossary).table.rows;
 assert(rows.some(r=>r[0]===term&&r[1]===expected),key+': wrong contextual meaning for '+term);
}
for(const s of audit.standalone){const html=read(s.path);assert(html.includes('class="abbreviation-glossary"'),s.path+': missing glossary');for(const t of s.terms)assert(html.includes('<td>'+t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</td>'),s.path+': missing '+t)}
assert(total===audit.canonicalDefinitions,'Stale definition count');
console.log(audit.notes.length+' notes, '+total+' per-page definitions, '+audit.standalone.length+' standalone pages; contextual meanings: OK');
