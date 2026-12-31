// Apply preferences before paint, including on the static reading pages.
(() => {
  const key = "bioroots.view.v1";
  const choices = {
    theme: ["system", "light", "dark"],
    accent: ["green", "blue", "purple", "amber"],
    size: ["normal", "large", "larger"],
    font: ["serif", "sans"],
    motion: ["system", "reduce"],
    lock: ["10", "5", "1"],
    backgroundLock: ["off", "on"],
  };
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  function read() {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  }
  function apply(input) {
    for (const [name, values] of Object.entries(choices))
      root.dataset[name] = values.includes(input[name])
        ? input[name]
        : values[0];
    root.dataset.mode =
      root.dataset.theme === "system"
        ? system.matches
          ? "dark"
          : "light"
        : root.dataset.theme;
    root.style.colorScheme = root.dataset.mode;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        root.dataset.mode === "dark" ? "#000000" : "#ffffff",
      );
    document.dispatchEvent(new Event("appearancechange"));
  }
  apply(read());
  system.addEventListener("change", () => apply(root.dataset));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) apply(read());
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) apply(read());
  });
  document.addEventListener("preferences", ({ detail }) => {
    apply(
      detail.reset
        ? { lock: root.dataset.lock, backgroundLock: root.dataset.backgroundLock }
        : { ...root.dataset, ...detail },
    );
    const values = Object.fromEntries(
      Object.keys(choices).map((k) => [k, root.dataset[k]]),
    );
    try {
      localStorage.setItem(key, JSON.stringify(values));
    } catch {
      document.dispatchEvent(new Event("appearanceunsaved"));
    }
  });
})();
