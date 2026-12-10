import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("junta classes condicionais e resolve conflitos do Tailwind", () => {
    const ativo = true;
    expect(cn("px-2 py-1", ativo && "bg-primary", "px-4")).toBe("py-1 bg-primary px-4");
  });
});
