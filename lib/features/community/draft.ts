// Private to this browser's in-memory editor. Never serialize this identity into
// feed DTOs, URLs, storage, analytics or mutation payloads.
export class DraftIdentity {
  #owner: string | null = null;
  check(current: string | null): "expired" | "initial" | "same" | "changed" {
    if (!current) return "expired";
    const previous = this.#owner;
    this.#owner = current;
    return previous === null ? "initial" : previous === current ? "same" : "changed";
  }
}
