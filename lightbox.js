// Lightbox shared by every page: tap an image to view it large; tap the image to zoom, ← → or swipe to step through the page's images.
(function () {
  const css = `
.lbx-zoomable{cursor:zoom-in}
.lbx{position:fixed;inset:0;z-index:1000;background:#000;display:none;flex-direction:column;
  padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}
.lbx.open{display:flex}
.lbx-bar{flex-shrink:0;display:flex;align-items:center;gap:8px;padding:8px 12px;color:#fff;font:14px/1.4 -apple-system,"Segoe UI","Noto Sans TC",sans-serif}
.lbx-count{flex:1;opacity:.8}
.lbx button{font:inherit;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);
  border-radius:8px;padding:6px 12px;cursor:pointer;min-width:40px;min-height:36px}
.lbx button:hover{background:rgba(255,255,255,.22)}
.lbx-stage{flex:1;min-height:0;overflow:auto;display:flex;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y pinch-zoom}
.lbx-stage img{display:block;flex:none;margin:auto;width:var(--fit-w);height:var(--fit-h);max-width:none;max-height:none;object-fit:contain;cursor:zoom-in;background:#fff;user-select:none;-webkit-user-drag:none}
.lbx.zoom .lbx-stage img{max-width:none;max-height:none;width:var(--zw);height:auto;cursor:zoom-out}
.lbx-cap{flex-shrink:0;color:#ddd;font:13px/1.5 -apple-system,"Segoe UI","Noto Sans TC",sans-serif;padding:8px 16px 12px;max-height:22vh;overflow:auto;text-align:center}
.lbx-cap:empty{display:none}
.lbx-nav{position:absolute;top:50%;transform:translateY(-50%);font-size:22px!important;padding:10px 14px!important;background:rgba(0,0,0,.45)!important}
.lbx-prev{left:10px}.lbx-next{right:10px}
.lbx.single .lbx-nav{display:none}
@media (max-width:600px){.lbx-nav{display:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const box = document.createElement("div");
  box.className = "lbx"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "放大檢視圖片");
  box.innerHTML = `<div class="lbx-bar"><span class="lbx-count"></span><button class="lbx-z" type="button" title="放大／縮小（點圖片也可以）">放大</button><button class="lbx-x" type="button" aria-label="關閉">✕</button></div>
<div class="lbx-stage"><img alt=""></div><div class="lbx-cap"></div>
<button class="lbx-nav lbx-prev" type="button" aria-label="上一張">‹</button><button class="lbx-nav lbx-next" type="button" aria-label="下一張">›</button>`;
  document.body.appendChild(box);
  const stage = box.querySelector(".lbx-stage"), big = stage.querySelector("img");
  const cap = box.querySelector(".lbx-cap"), count = box.querySelector(".lbx-count"), zbtn = box.querySelector(".lbx-z");
  let list = [], idx = 0, lastFocus = null;

  const usable = img => img.closest("main, .modal") && !img.closest(".lbx") && img.offsetParent !== null;
  const mark = () => document.querySelectorAll("img").forEach(i => { if (!i.closest(".lbx")) i.classList.add("lbx-zoomable"); });
  mark(); new MutationObserver(mark).observe(document.body, {childList: true, subtree: true});

  function caption(img) {
    const fig = img.closest("figure");
    const fc = fig && fig.querySelector("figcaption");
    const label = img.parentElement && img.parentElement.querySelector(":scope > b");
    const qcard = img.closest(".q");
    const qid = qcard && qcard.querySelector(".qid");
    return [label && label.textContent, fc ? fc.textContent : (qid ? qid.textContent + "　" : "") + (img.alt || "")].filter(Boolean).join("：").trim();
  }
  // Size against the actual stage, after toolbar/caption layout, rather than
  // percentage heights in an auto-sized flex container.
  function fitImage() {
    if (!big.naturalWidth || !big.naturalHeight) return;
    const scale = Math.min(1, stage.clientWidth / big.naturalWidth, stage.clientHeight / big.naturalHeight);
    box.style.setProperty("--fit-w", Math.max(1, big.naturalWidth * scale) + "px");
    box.style.setProperty("--fit-h", Math.max(1, big.naturalHeight * scale) + "px");
  }
  big.addEventListener("load", fitImage);
  new ResizeObserver(fitImage).observe(stage);
  function setZoom(on) {
    box.classList.toggle("zoom", on);
    zbtn.textContent = on ? "縮小" : "放大";
    if (on) {
      const w = Math.max(big.naturalWidth * 2, stage.clientWidth * 2);
      box.style.setProperty("--zw", w + "px");
    }
  }
  function show(i) {
    idx = (i + list.length) % list.length;
    const img = list[idx];
    setZoom(false);
    big.src = img.currentSrc || img.src; big.alt = img.alt || "";
    cap.textContent = caption(img);
    count.textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : "";
    box.classList.toggle("single", list.length < 2);
    stage.scrollTop = stage.scrollLeft = 0;
    requestAnimationFrame(fitImage);
  }
  function open(img) {
    list = [...document.querySelectorAll("img")].filter(usable);
    if (!list.includes(img)) list = [img];
    lastFocus = document.activeElement;
    box.classList.add("open"); document.documentElement.style.overflow = "hidden";
    show(list.indexOf(img)); box.querySelector(".lbx-x").focus();
  }
  function close() {
    box.classList.remove("open"); setZoom(false); document.documentElement.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("click", e => {
    const img = e.target.closest && e.target.closest("img");
    if (!img || img.closest(".lbx") || !usable(img)) return;
    e.preventDefault(); e.stopPropagation(); open(img);
  }, true);

  big.addEventListener("click", e => {
    e.stopPropagation();
    const zooming = !box.classList.contains("zoom");
    const r = big.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    setZoom(zooming);
    if (zooming) requestAnimationFrame(() => {
      stage.scrollLeft = fx * big.offsetWidth - stage.clientWidth / 2;
      stage.scrollTop = fy * big.offsetHeight - stage.clientHeight / 2;
    });
  });
  zbtn.onclick = () => setZoom(!box.classList.contains("zoom"));
  box.querySelector(".lbx-x").onclick = close;
  box.querySelector(".lbx-prev").onclick = () => show(idx - 1);
  box.querySelector(".lbx-next").onclick = () => show(idx + 1);
  stage.addEventListener("click", e => { if (e.target === stage) close(); });

  document.addEventListener("keydown", e => {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    else if (e.key === "ArrowLeft" && list.length > 1) show(idx - 1);
    else if (e.key === "ArrowRight" && list.length > 1) show(idx + 1);
  }, true);

  // Swipe left/right to step (only when not zoomed, one finger).
  let sx = null, sy = null;
  stage.addEventListener("touchstart", e => { if (e.touches.length === 1 && !box.classList.contains("zoom")) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } else sx = null; }, {passive: true});
  stage.addEventListener("touchend", e => {
    if (sx === null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(idx + (dx < 0 ? 1 : -1));
  }, {passive: true});
})();
