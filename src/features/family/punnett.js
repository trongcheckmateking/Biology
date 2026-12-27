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
