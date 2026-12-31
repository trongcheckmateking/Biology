import { $ } from "./family-elements.js";
function cross() {
  const a = $("geneA").value,
    b = $("geneB").value,
    counts = { AA: 0, Aa: 0, aa: 0 },
    table = $("punnett");
  table.replaceChildren();
  for (const x of ["", ...a]) {
    const row = table.insertRow();
    for (const y of ["", ...b]) {
      const pair = [x, y].sort().join("");
      if (x && y) counts[pair]++;
      const cell = document.createElement(x && y ? "td" : "th");
      cell.textContent = pair;
      row.append(cell);
    }
  }
  $("outcomes").textContent = Object.entries(counts)
    .map(([k, n]) => k + " " + n * 25 + "%")
    .join(" · ");
}
$("geneA").onchange = $("geneB").onchange = cross;
cross();
if (location.hash === "#bang-lai") {
  $("alleles").open = true;
  $("alleles").scrollIntoView({ block: "start" });
}
import { abo, genotypes } from "./abo.js";
function groups() {
  const results = abo($("aboFirst").value, $("aboSecond").value);
  $("aboOutcome").replaceChildren(
    ...Object.entries(results).map(([key, value]) => {
      const row = document.createElement("div");
      const bar = document.createElement("progress");
      bar.max = 100;
      bar.value = value;
      bar.setAttribute("aria-label", key);
      row.append(key, bar, value + "%");
      return row;
    }),
  );
}
for (const [id, initial] of [
  ["aboFirst", "AO"],
  ["aboSecond", "BO"],
]) {
  for (const g of genotypes) $(id).add(new Option(g, g));
  $(id).value = initial;
  $(id).onchange = groups;
}
groups();
