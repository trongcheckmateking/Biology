let assets;
export function portableAsset(name) {
  assets ??= JSON.parse(document.getElementById("bioroots-assets").textContent);
  return assets[name];
}
