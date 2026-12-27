export async function portrait(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw Error("Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB.");
  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    img.src = url;
    await img.decode();
    const size = Math.min(img.naturalHeight, img.naturalWidth);
    if (!size) throw Error();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(256, size);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#f5f2e9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      img,
      (img.naturalWidth - size) / 2,
      (img.naturalHeight - size) / 2,
      size,
      size,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return canvas.toDataURL("image/jpeg", 0.86);
  } catch {
    throw Error("Không đọc được ảnh. Hãy thử tệp khác.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
