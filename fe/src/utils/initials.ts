export function initials(name: string): string {
  const [first = '', ...rest] = name.trim().split(/ +/);
  const last = rest.at(-1);
  const letters = last ? first.charAt(0) + last.charAt(0) : first.slice(0, 2);
  return letters.toUpperCase();
}
