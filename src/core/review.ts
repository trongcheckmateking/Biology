export interface Review {
  reviewer: string | null;
  date: string | null;
}
export const reviewText = (info: Review) =>
  info.reviewer && info.date
    ? "Người rà soát " +
      info.reviewer +
      " · " +
      info.date.split("-").reverse().join("/")
    : "Chưa có xác nhận rà soát độc lập";
export function reportUrl({ id, title }: { id: string; title: string }) {
  const url = new URL(
    "https://github.com/trongcheckmateking/Biology/issues/new",
  );
  url.searchParams.set("title", "[Nội dung] " + title);
  url.searchParams.set(
    "body",
    [
      "Chủ đề " + title + " (#t/" + id + ")",
      "",
      "Đoạn hoặc chi tiết cần sửa",
      "",
      "Nguồn đề nghị đối chiếu",
      "",
      "Vui lòng không ghi thông tin cá nhân, dữ liệu gia phả hoặc hồ sơ sức khỏe.",
    ].join("\n"),
  );
  return url.href;
}
