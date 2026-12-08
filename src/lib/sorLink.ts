const HUB_UTM = "utm_source=myproduct_hub&utm_medium=referral";

export function withHubUtm(url: string): string {
  const hashIndex = url.indexOf("#");
  const base = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : url.slice(hashIndex);
  const separator = base.includes("?") ? "&" : "?";

  return `${base}${separator}${HUB_UTM}${hash}`;
}
