// Public result positions only, scoped to this tab's module lifetime. No account,
// draft, storage or backend state. Bound retained searches to avoid unbounded growth.
export class ResultsScrollMemory {
  private positions = new Map<string, number>();
  get(query: string) { return this.positions.get(query) ?? 0; }
  set(query: string, top: number) {
    this.positions.delete(query);
    this.positions.set(query, Math.max(0, top));
    if (this.positions.size > 20) this.positions.delete(this.positions.keys().next().value!);
  }
}
