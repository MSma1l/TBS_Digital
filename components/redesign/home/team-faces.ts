/** The prototype's monogram gradients, handed out to team members in order. */
export const FACE_COLORS: { c1: string; c2: string }[] = [
  { c1: "#5b86f5", c2: "#1d43b3" },
  { c1: "#e5505f", c2: "#9c1526" },
  { c1: "#4a505e", c2: "#111318" },
  { c1: "#2f8a63", c2: "#0b4a33" },
  { c1: "#f08a3c", c2: "#b0430a" },
];

export function faceColors(i: number) {
  return FACE_COLORS[i % FACE_COLORS.length];
}

/** "Ivan Turcan" → "IT", "Maxim" → "M". */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}
