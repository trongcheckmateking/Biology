// Only illustrative data is shipped. All family input stays in the browser.
const $ = (id) => document.getElementById(id);
function label(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function dates(p) {
  return p.died
    ? (p.year ?? "…") + " – " + p.died
    : p.year
      ? String(p.year)
      : "";
}

export { $, label, dates };
