// Load every note before the shared application starts (search and the source index need all of them).
(async function () {
  async function json(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(path + ": HTTP " + response.status);
    return response.json();
  }
  try {
    const catalog = await json("data/catalog.json");
    const entries = await Promise.all(catalog.themes.map(async ([key]) => [key, await json("data/notes/" + key + ".json")]));
    window.NB = { ...catalog, notes: Object.fromEntries(entries) };
    if (window.NOTE_THEME) {
      const title = catalog.themes.find(([key]) => key === window.NOTE_THEME)?.[1];
      if (!title) throw new Error("Unknown topic");
      document.title = title + "｜內視鏡筆記";
    }
    const script = document.createElement("script");
    script.src = "app.js";
    script.onerror = () => { document.getElementById("main").textContent = "筆記載入失敗，請重新整理重試。"; };
    document.body.appendChild(script);
  } catch (error) {
    console.error(error);
    document.getElementById("main").textContent = "筆記載入失敗，請重新整理重試。";
  }
})();
