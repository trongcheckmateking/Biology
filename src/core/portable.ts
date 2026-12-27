let assets: Record<string, string> | undefined;
export function portableAsset(name: string): string {
  if (!assets) {
    const raw = document.getElementById("bioroots-assets")?.textContent;
    if (!raw) throw Error("Missing offline assets");
    assets = JSON.parse(raw) as Record<string, string>;
  }
  if (!Object.hasOwn(assets, name)) throw Error("Missing asset " + name);
  return assets[name];
}
