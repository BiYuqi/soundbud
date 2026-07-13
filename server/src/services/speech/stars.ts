export type Stars = 0 | 1 | 2 | 3;

export function mapStars(score: number): Stars {
  if (score >= 85) return 3;
  if (score >= 70) return 2;
  if (score >= 50) return 1;
  return 0;
}
