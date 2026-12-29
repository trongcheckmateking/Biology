import { normalizeText } from "./normalize.ts";

// Local search guard, not a clinical classifier. Keep the fallback instructions
// visible in the library even if none of these phrases are recognized.
const warningSigns = [
  /\b(?:dau (?:that |tuc |o |vung )?nguc|tuc nguc|kho tho|khong tho (?:duoc|noi)|meo (?:mieng|mat)|liet nua nguoi|yeu (?:mot |nua )?(?:ben |canh )?(?:tay|nguoi)|noi (?:kho|diu|ngong)|kho noi|ngung tho|bat tinh)\b/,
  /\b(?:chest (?:pain|tightness|pressure)|pain in (?:my |the )?chest|shortness of breath|short of breath|trouble breathing|can(?:not| t) breathe|(?:face|mouth) (?:is )?(?:suddenly )?droop\w*|slurred speech|(?:difficulty|trouble) speaking|(?:arm|side) (?:is )?(?:suddenly )?weak|can(?:not| t) speak)\b/,
  /胸痛|胸口(?:疼|痛)|胸闷|呼吸困[难難]|喘不[过過]气|口角歪斜|嘴歪|(?:手臂|一侧肢体)[无無]力|[说說][话話]不清|言[语語]不清|失去意识/,
  /боль в груд|болит груд|сдавлени[ея] в груди|одышк|трудно дышать|не могу дышать|перекосило лицо|перекос лица|ослабла рука|нарушилась речь|невнятная речь|потеря сознания/,
];
const current =
  /\b(?:toi|minh|dang|vua|dot ngot|hien tai|bay gio|hom nay|i|my|now|suddenly|today|he|she)\b|我|突然|现在|у меня|сеичас|внезапно/u;
const general =
  /^(?:vi sao|tai sao|tim hieu|co che|nguyen nhan|trieu chung cua|tien su|what is|what causes|why does|history of|什么是|为什么|что такое|почему) | la gi$|^什么是|^为什么|既往史|в анамнезе/;

export function needsUrgentHelp(query: string) {
  // A symptom that just resolved ("vừa hết", "không còn") can still be urgent.
  // Do not suppress a second, positive sign after a negated one.
  const text = normalizeText(query)
    .replace(
      /\b(?:khong|chua) (?:bi )?(?:dau (?:that )?nguc|kho tho|noi kho|meo mieng)\b/g,
      " ",
    )
    .replace(
      /\b(?:no|without|do not have|don t have) (?:chest pain|shortness of breath|trouble breathing)\b/g,
      " ",
    )
    .replace(
      /(?:没有|沒有|无)(?:胸痛|呼吸困难)|нет (?:боли в груди|одышки)/g,
      " ",
    );
  if (general.test(text) && !current.test(text)) return false;
  return warningSigns.some((pattern) => pattern.test(text));
}

// No query text is interpolated into the HTML or sent to third parties.
export const callHelp =
  '<a href="tel:115">Gọi 115 tại Việt Nam</a><span>Ở nơi khác, gọi số cấp cứu địa phương.</span>';
export const urgentHelp =
  '<div class="medicalNotice urgent" role="alert" tabindex="-1"><strong>Nếu đang có dấu hiệu cấp cứu, hãy gọi ngay</strong><div class="callHelp">' +
  callHelp +
  '</div><p>Đau ngực, khó thở hoặc đột ngột méo miệng, yếu tay, nói khó có thể cần cấp cứu. Đừng chờ kết quả tìm kiếm. Dấu hiệu đột quỵ dù vừa hết vẫn cần được cấp cứu.</p><div class="helpSources"><a href="https://www.cdc.gov/heart-disease/about/heart-attack.html" target="_blank" rel="noopener noreferrer">CDC · Dấu hiệu nhồi máu cơ tim</a><a href="https://yte.daklak.gov.vn/ASPX/TinTuc_ChiTiet.aspx?iDV=36&amp;id=180188" target="_blank" rel="noopener noreferrer">Dấu hiệu đột quỵ · Y tế Đắk Lắk</a></div></div>';
