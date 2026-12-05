import { describe, it, expect } from "vitest";
import { resourceSearchSchema } from "@/lib/features/discovery/schemas";

describe("resourceSearchSchema", () => {
  it("accepts empty params", () => {
    const result = resourceSearchSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBeUndefined();
      expect(result.data.category).toBeUndefined();
    }
  });

  it("accepts valid search query", () => {
    const result = resourceSearchSchema.safeParse({ q: "internship" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe("internship");
    }
  });

  it("trims whitespace from query", () => {
    const result = resourceSearchSchema.safeParse({ q: "  hello  " });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe("hello");
    }
  });

  it("rejects query over 100 chars by catching to undefined", () => {
    const longQuery = "a".repeat(101);
    const result = resourceSearchSchema.safeParse({ q: longQuery });
    // .catch(undefined) means invalid input becomes undefined, not a failure
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBeUndefined();
    }
  });

  it("accepts valid category", () => {
    const result = resourceSearchSchema.safeParse({ category: "job-board" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.category).toBe("job-board");
    }
  });

  it("rejects invalid category by catching to undefined", () => {
    const result = resourceSearchSchema.safeParse({ category: "invalid" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.category).toBeUndefined();
    }
  });

  it("accepts all valid categories", () => {
    const valid = ["job-board", "preparation", "guide", "networking"];
    for (const cat of valid) {
      const result = resourceSearchSchema.safeParse({ category: cat });
      expect(result.success).toBe(true);
    }
  });

  it("ignores extra unknown fields", () => {
    const result = resourceSearchSchema.safeParse({
      q: "test",
      unknownField: "value",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe("test");
      expect("unknownField" in result.data).toBe(false);
    }
  });
});
