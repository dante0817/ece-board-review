export class MathMockItemTimer {
  private readonly totals = new Map<string, number>();
  private currentId: string | null = null;
  private lastChange: number;

  constructor(startedAt: number, private readonly deadline: number, viewedTimeMs: Record<string, number> = {}) {
    this.lastChange = startedAt;
    for (const [id, elapsed] of Object.entries(viewedTimeMs)) this.totals.set(id, elapsed);
  }

  show(questionId: string | null, now: number) {
    const at = Math.max(this.lastChange, Math.min(now, this.deadline));
    if (at >= this.deadline) questionId = null;
    if (questionId === this.currentId) return;
    if (this.currentId !== null) {
      const elapsed = at - this.lastChange;
      this.totals.set(this.currentId, (this.totals.get(this.currentId) ?? 0) + elapsed);
    }
    this.currentId = questionId;
    this.lastChange = at;
    if (questionId !== null && !this.totals.has(questionId)) this.totals.set(questionId, 0);
  }

  viewedTime(questionId: string): number | null {
    return this.totals.get(questionId) ?? null;
  }

  snapshot(now: number): Record<string, number> {
    const totals = Object.fromEntries(this.totals);
    if (this.currentId !== null) {
      totals[this.currentId] += Math.max(0, Math.min(now, this.deadline) - this.lastChange);
    }
    return totals;
  }
}
