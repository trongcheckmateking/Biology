// Conventional ABO inheritance, using genotypes rather than inferring alleles
// from family records. Equal alleles represent separate transmissions.
export const genotypes = ["AA", "AO", "BB", "BO", "AB", "OO"];
export function abo(a, b) {
  if (!genotypes.includes(a) || !genotypes.includes(b)) throw new Error("ABO");
  const results = { A: 0, B: 0, AB: 0, O: 0 };
  for (const x of a)
    for (const y of b) {
      const phenotype = x === y || y === "O" ? x : x === "O" ? y : "AB";
      results[phenotype] += 25;
    }
  return results;
}
