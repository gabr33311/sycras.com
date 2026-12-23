/** Each client keeps the same soft colour for their initials (picked from the name). */
const AVATAR = ["#2f6bff", "#7c4dff", "#0e9f9e", "#d97a00", "#e0457b", "#16a34a"];

export function avatarColor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR[Math.abs(h) % AVATAR.length]!;
}

/** Average days between finished visits (needs 2+), from newest-first start times. */
export function visitRhythm(starts: string[]): number | null {
  if (starts.length < 2) return null;
  const t = starts.map((s) => new Date(s).getTime()).sort((a, b) => a - b);
  return Math.round((t.at(-1)! - t[0]!) / (t.length - 1) / 86400000);
}
