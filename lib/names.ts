export function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function namesMatchIgnoringCaseAndSpace(a: string, b: string): boolean {
  return normalizeName(a) === normalizeName(b);
}

function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const grid = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i += 1) grid[i][0] = i;
  for (let j = 0; j < cols; j += 1) grid[0][j] = j;
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      grid[i][j] = Math.min(grid[i - 1][j] + 1, grid[i][j - 1] + 1, grid[i - 1][j - 1] + cost);
    }
  }
  return grid[a.length][b.length];
}

export function nameCompare(fileName: string, evidenceName: string): "match" | "possible-mismatch" | "mismatch" {
  if (namesMatchIgnoringCaseAndSpace(fileName, evidenceName)) return "match";
  const a = normalizeName(fileName);
  const b = normalizeName(evidenceName);
  const distance = levenshtein(a, b);
  if (distance > 0 && distance <= 2) return "possible-mismatch";
  return "mismatch";
}
