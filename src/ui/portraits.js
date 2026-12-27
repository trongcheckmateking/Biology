// Stylised portraits use only a palette index and a haircut, never a photo or a medical attribute.
function portrait(style = 0, colour = 0) {
  const [cloth, paper, hair, skin] = [
    ["#207c76", "#d6eee6", "#323441", "#ffd7b2"],
    ["#bf6051", "#f9e1d3", "#492f2d", "#ffc8a1"],
    ["#445f94", "#dce7f8", "#2b303c", "#e5a17a"],
    ["#b87c2d", "#fff0c4", "#432b26", "#f0b58b"],
    ["#916495", "#f3e3f4", "#47332b", "#f9cda5"],
    ["#457850", "#e4ecd0", "#4a3732", "#ffdaac"],
  ][colour % 6];
  const gray = style === 4 || style === 5;
  const h = gray ? "#777977" : hair;
  const cuts = [
    "M18 39Q9 10 38 11Q66 7 62 39L56 33L53 24Q42 32 24 28Z",
    "M18 40Q11 5 41 10Q66 9 62 42L55 34L47 24Q41 33 24 34Z",
    "M18 39Q9 36 15 27Q10 16 22 16Q27 4 37 11Q47 1 54 14Q68 10 65 25Q70 33 61 39L54 29Q47 33 41 25Q33 33 24 28Z",
    "M18 39Q12 10 40 11Q66 10 62 39L56 34L53 28L52 33H29L28 27L26 33H23Z",
    "M18 38Q9 14 34 12Q51 4 61 19Q65 26 61 39L55 34L53 24Q41 19 26 25L24 34Z",
    "M17 41Q7 12 37 11Q66 8 62 40L56 33Q44 30 39 22Q33 29 23 33Z",
  ];
  return `<svg class="portrait" viewBox="0 0 80 80" aria-hidden="true">
 <circle cx="40" cy="40" r="39" fill="${paper}"/>
 <g fill="${h}">${style === 5 ? '<circle cx="41" cy="13" r="11"/>' : style === 1 ? '<rect x="15" y="15" width="50" height="51" rx="20"/>' : style === 3 ? '<circle cx="18" cy="45" r="9"/><circle cx="62" cy="45" r="9"/>' : ""}</g>
 <path d="M11 67Q13 54 39 53Q64 53 69 67Q40 92 11 67" fill="${cloth}"/>
 <path d="m28 55 12 7 12-7-4 12-8-4-8 4" fill="#fff5db"/>
 <path d="M34 50H46V57L40 62L34 57Z" fill="${skin}"/>
 <g fill="${skin}"><circle cx="20" cy="40" r="6"/><circle cx="60" cy="40" r="6"/><rect x="20" y="15" width="40" height="41" rx="19"/></g>
 <path d="${cuts[style]}" fill="${h}"/>
 <g stroke="#58382f" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M36 48Q40 51 44 48M39 42l-1 2h2"/>${gray ? '<circle cx="31" cy="39" r="6"/><circle cx="49" cy="39" r="6"/><path d="M37 38h6M24 39l-4-2M56 39l4-2"/>' : '<path d="M28 35q3-2 6-1M46 34q3-1 6 1"/>'}</g>
 <g class="eyes" fill="#332c2b"><ellipse cx="31" cy="39" rx="1.9" ry="2.45"/><ellipse cx="49" cy="39" rx="1.9" ry="2.45"/></g>
 <path d="M25 45h5m20 0h5" stroke="#e78474" stroke-width="2.8" stroke-linecap="round" opacity=".63"/>
 <circle cx="40" cy="70" r="1.5" fill="white"/>
 </svg>`;
}

export { portrait };
