export function genKey(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  return "PR_" + Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function generateLicenseKey(serverId: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const seg = () => Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  const region = (serverId.split("-")[2] || "XX").toUpperCase();
  const year = String(new Date().getFullYear()).slice(2);
  return `LCN-${region}${year}-${seg()}-${seg()}`;
}

export function isExpiringSoon(endDate: string): boolean {
  const end = new Date(endDate);
  const diff = end.getTime() - Date.now();
  return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
}

export function isExpired(endDate: string): boolean {
  return new Date(endDate).getTime() < Date.now();
}
