const icons = [
  [
    "#28614b",
    "#dfeddb",
    '<path d="M10 35Q17 19 29 9M17 24Q9 4 35 4Q35 29 17 24M20 20L19 13M24 15L30 15M12 30Q12 18 3 17Q1 28 12 30M14 29Q23 24 29 31Q20 37 14 29"/>',
  ],
  [
    "#915024",
    "#f7e7cf",
    '<path d="M19 18C0 -8 -2 17 10 21C-1 31 16 41 19 24L19 18M21 18C40 -8 42 17 30 21C41 31 24 41 21 24L21 18M20 14Q17 5 14 6M20 14Q23 5 26 6M20 14V30M6 11L19 21L10 21M34 11L21 21L30 21M17 24L10 30M23 24L30 30"/><circle cx="8" cy="16" r="1.5"/><circle cx="32" cy="16" r="1.5"/>',
  ],
  [
    "#a14644",
    "#f8e1db",
    '<path d="M15 6L15 13Q6 12 7 23T15 33L25 36Q35 37 33 23L30 15Q26 12 23 19M17 15C15 12 17 6 23 6S30 8 29 13M20 6V3M24 6V3M27 7L29 4M22 16Q21 10 34 11L33 16Q24 15 22 24Q20 20 18 18L13 18M22 24Q24 26 25 34M23 27L29 25M15 12L9 8L7 12L11 15M11 22L17 21L15 29"/>',
  ],
  [
    "#526b98",
    "#e6ecf8",
    '<path d="M10 4C9 24 29 16 29 36M30 4C31 24 11 16 11 36M11 9H29M14 14H26M14 26H26M12 31H28M10 4H30M10 36H30"/>',
  ],
  [
    "#2e7166",
    "#dceee9",
    '<circle cx="20" cy="20" r="16"/><path d="M5 15L11 15L16 23L23 24L23 27L18 35L15 30L15 24M12 6L14 12L21 13L23 9L30 8M36 19L31 17L26 19L27 25L31 26L32 30"/>',
  ],
  [
    "#874b73",
    "#f4e3ec",
    '<path d="M20 9C20 1 9 3 10 11Q2 12 6 21Q0 28 11 31Q15 39 20 33ZM20 9C20 1 31 3 30 11Q38 12 34 21Q40 28 29 31Q25 39 20 33M10 11Q10 16 15 16M30 11Q30 16 25 16M6 21Q12 20 11 25M34 21Q28 20 29 25M11 31Q10 27 15 26Q18 24 16 21M29 31Q30 27 25 26Q22 24 24 21"/>',
  ],
  [
    "#846128",
    "#f4ebd2",
    '<path d="M4 18H36L35 22H5ZM6 22Q8 30 15 32L14 35H26L25 32Q32 30 34 22M19 18L30 5C34 1 39 7 35 10L25 18M12 18Q3 14 4 6Q15 7 16 18M16 18Q12 9 20 3Q24 10 16 18M15 32H25"/>',
  ],
  [
    "#366589",
    "#dfecf2",
    '<path d="M10 4L5 6V13A9 9 0 0 0 23 13V6L18 4M14 22V26A8 8 0 0 0 30 26V21M10 4V8M18 4V8"/><circle cx="30" cy="16" r="5"/><circle cx="30" cy="16" r="2"/>',
  ],
  [
    "#555d89",
    "#e7e6f4",
    '<path d="M7 35H34M10 35L12 31H26C39 31 37 10 24 11M13 25H24M11 18L19 5L25 9L17 22ZM19 5L21 2L27 6L25 9M14 21L12 24M24 15C32 16 31 26 25 26"/><circle cx="24" cy="13" r="3"/>',
  ],
];
icons.push([
  "#337565",
  "#e1efe1",
  '<circle cx="19" cy="8" r="5"/><circle cx="9" cy="31" r="5"/><circle cx="31" cy="31" r="5"/><path d="M19 13v6M9 26v-7h22v7"/>',
]);
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12H20M13 5L20 12L13 19"/></svg>';
const chev =
  '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6L15 12L9 18"/></svg>';

const mark = (i) =>
  '<span class="mark" style="--tint:' +
  icons[i][1] +
  ";--color:" +
  icons[i][0] +
  '"><svg viewBox="0 0 40 40" aria-hidden="true">' +
  icons[i][2] +
  "</svg></span>";
const outbound =
  '<svg aria-hidden="true" class="out" viewBox="0 0 16 16"><path d="M3 13L13 3M4 3H13V12"/></svg>';
export { mark, arrow, chev, outbound };
export const block = (href, title, desc, context = "") =>
  '<a href="' +
  href +
  '"><div>' +
  (context ? '<div class="eyebrow">' + context + "</div>" : "") +
  "<h2>" +
  title +
  "</h2><p>" +
  desc +
  "</p></div>" +
  arrow +
  "</a>";
export function external([text, url]) {
  return (
    '<a class="textlink" href="' +
    url +
    '" target="_blank" rel="noopener noreferrer">' +
    text +
    " " +
    outbound +
    "</a>"
  );
}
