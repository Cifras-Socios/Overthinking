export function toISOString(date: Date): string {
  return date.toISOString();
}

export function isExpired(date: Date): boolean {
  return date.getTime() < Date.now();
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
